import type { NextAuthConfig } from 'next-auth';
import { UserRole } from '@prisma/client';

export const authConfig = {
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnLoginPage = nextUrl.pathname.startsWith('/login');

      // Rutas protegidas
      const protectedRoutes = [
        '/admin',
        '/client',
        '/plumber',
        '/secretary',
        '/accountant',
        '/profile'
      ];

      // Verificar si está en una ruta protegida
      const isOnProtectedRoute = protectedRoutes.some(route => 
        nextUrl.pathname.startsWith(route)
      );

      // Redirigir usuarios autenticados desde login a profile
      if (isOnLoginPage && isLoggedIn && auth?.user?.role) {
        let redirectPath = '/profile'; // Ruta por defecto        
        return Response.redirect(new URL(redirectPath, nextUrl));
      }

      // Requerir autenticación para rutas protegidas
      if (isOnProtectedRoute && !isLoggedIn) {
        return false;
      }

      return true;
    },
  },
  providers: [], // configured in auth.ts
} satisfies NextAuthConfig;

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: UserRole;
    }
  }
  interface User {
    role: UserRole;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role?: UserRole;
  }
}