import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole } from '@prisma/client';
import * as crypto from 'crypto';

// Función auxiliar para hashear contraseñas
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

export async function POST(request: Request) {
  try {
    const session = await auth();

    // Verificar que el usuario es secretario
    if (!session?.user || session.user.role !== UserRole.SECRETARY) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    
    // Trae los datos del form
    const ci = formData.get('ci') as string;
    const firstName = formData.get('firstName') as string;
    const lastName = formData.get('lastName') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;
    const role = formData.get('role') as UserRole;
    const phone = formData.get('phone') as string;
    const address = formData.get('address') as string;

    // Valida los campos requeridos
    if (!ci || !firstName || !lastName || !email || !password || !confirmPassword || !role) {
      return NextResponse.json(
        { error: 'Todos los campos requeridos deben ser completados' },
        { status: 400 }
      );
    }

    // Valida que las contraseñas coincidan
    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: 'Las contraseñas no coinciden' },
        { status: 400 }
      );
    }

    // Valida el rol
    if (role !== UserRole.CLIENT && role !== UserRole.PLUMBER) {
      return NextResponse.json(
        { error: 'Rol de usuario no válido' },
        { status: 400 }
      );
    }

    // Verifica si la CI ya existe
    const existingCI = await prisma.user.findUnique({
      where: { ci }
    });

    if (existingCI) {
      return NextResponse.json(
        { error: 'El número de CI ya está registrado' },
        { status: 400 }
      );
    }

    // Verifica si el email ya existe
    const existingEmail = await prisma.user.findUnique({
      where: { email }
    });

    if (existingEmail) {
      return NextResponse.json(
        { error: 'El email ya está registrado' },
        { status: 400 }
      );
    }

    // Hashea la contraseña usando crypto 
    const hashedPassword = hashPassword(password);

    // Crea usuario
    const user = await prisma.user.create({
      data: {
        ci,
        firstName,
        lastName,
        email,
        password: hashedPassword,
        role,
        phone: phone || null,
        address: address || null,
        registeredAt: new Date(),
      },
    });

    return NextResponse.json({
      message: 'Usuario creado exitosamente',
      user: {
        id: user.id,
        ci: user.ci,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      }
    });
  } catch (error) {
    console.error('Error al crear usuario:', error);
    return NextResponse.json(
      { error: 'Error al crear el usuario' },
      { status: 500 }
    );
  }
}