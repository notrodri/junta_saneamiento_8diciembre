import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { authConfig } from './auth.config';
import { z } from 'zod';
import { prisma } from '@/app/lib/prisma';
import { JWT } from 'next-auth/jwt';
import { Session } from 'next-auth';
import { UserRole } from '@prisma/client';
import * as crypto from 'crypto';

const MAX_IDLE_TIME = 24 * 60 * 60 * 1000;//24 horas de uso

// Función auxiliar para verificar contraseñas
function verifyPassword(storedPassword: string, suppliedPassword: string): boolean {
  const [salt, hash] = storedPassword.split(':');
  const suppliedHash = crypto.pbkdf2Sync(suppliedPassword, salt, 1000, 64, 'sha512').toString('hex');
  return hash === suppliedHash;
}

interface ExtendedSession extends Session {
  user: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
  }
}

interface ExtendedToken extends JWT {
  role?: UserRole;
}

async function getUser(email: string) {
  try {
    // Busca el usuario por contraseña
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        password: true,
        firstName: true,
        lastName: true,
        role: true,
      },
    });
    return user;
  } catch (error) {
    console.error('Failed to fetch user:', error);
    throw new Error('Failed to fetch user.');
  }
}

export const { auth, signIn, signOut } = NextAuth({
  ...authConfig,
  session: {
    strategy: "jwt",
    maxAge: MAX_IDLE_TIME, // Tiempo máximo de la sesión
  },
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsedCredentials = z
          .object({
            email: z.string().email(),
            password: z.string().min(6),
          })
          .safeParse(credentials);

        if (!parsedCredentials.success) {
          return null;
        }

        const { email, password } = parsedCredentials.data;
        const user = await getUser(email);
        
        if (!user) {
          console.log('User not found');
          return null;
        }

        const passwordsMatch = verifyPassword(user.password, password);
        if (!passwordsMatch) {
          console.log('Invalid password');
          return null;
        }

        return {
          id: user.id.toString(),
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string;
        session.user.role = token.role as UserRole;
      }
      return session;
    },
  },
});

export type { ExtendedSession as Session, ExtendedToken as Token };