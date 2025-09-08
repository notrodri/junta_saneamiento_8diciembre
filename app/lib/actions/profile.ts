'use server';


import { prisma } from '@/app/lib/prisma';
import { revalidatePath } from 'next/cache';
import * as crypto from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

// Función auxiliar para hashear contraseñas
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

// Función auxiliar para verificar contraseñas
function verifyPassword(storedPassword: string, suppliedPassword: string): boolean {
  const [salt, hash] = storedPassword.split(':');
  const suppliedHash = crypto.pbkdf2Sync(suppliedPassword, salt, 1000, 64, 'sha512').toString('hex');
  return hash === suppliedHash;
}

export async function updateProfile(id: string, phone: string | null, address: string | null) {
  try {
    await prisma.user.update({
      where: {
        id: parseInt(id)
      },
      data: {
        phone: phone || null,
        address: address || null,
      },
    });

    revalidatePath('/profile');
    return { success: true };
  } catch (error) {
    return { error: 'Error al actualizar el perfil' };
  }
}

export async function updatePassword(
    userId: string, 
    currentPassword: string, 
    newPassword: string
  ) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: parseInt(userId) },
        select: { password: true },
      });
  
      if (!user) {
        return { error: 'Usuario no encontrado' };
      }
  
      const passwordsMatch = verifyPassword(user.password, currentPassword);
      if (!passwordsMatch) {
        return { error: 'Contraseña actual incorrecta' };
      }
  
      const hashedPassword = hashPassword(newPassword);
      await prisma.user.update({
        where: { id: parseInt(userId) },
        data: { password: hashedPassword },
      });
  
      // Limpiar todas las cookies de sesión
      const cookieStore = await cookies();
      cookieStore.getAll().forEach(cookie => {
        cookieStore.delete(cookie.name);
      });
  
      return { success: true };
    } catch (error) {
      return { error: 'Error al actualizar la contraseña' };
    }
  }