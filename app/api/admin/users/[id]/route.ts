import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole } from '@prisma/client';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    // Verificar que el usuario sea administrador
    if (!session?.user || session.user.role !== UserRole.ADMIN) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const userId = parseInt(params.id);

    // Obtener los datos del formulario
    const ci = formData.get('ci') as string;
    const firstName = formData.get('firstName') as string;
    const lastName = formData.get('lastName') as string;
    const email = formData.get('email') as string;
    const phone = formData.get('phone') as string;
    const address = formData.get('address') as string;
    const role = formData.get('role') as UserRole;

    // Validar campos requeridos
    if (!ci || !firstName || !lastName || !email || !role) {
      return NextResponse.json(
        { error: 'Todos los campos requeridos deben ser completados' },
        { status: 400 }
      );
    }

    // Verificar que el usuario existe
    const existingUser = await prisma.user.findUnique({
      where: { 
        id: userId,
        deletedAt: null
      },
      select: { id: true }
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    // Verificar si el CI ya existe
    const existingCI = await prisma.user.findFirst({
      where: {
        ci,
        id: { not: userId },
        deletedAt: null
      }
    });

    if (existingCI) {
      return NextResponse.json(
        { error: 'El número de CI ya está registrado' },
        { status: 400 }
      );
    }

    // Verificar si el email ya existe
    const existingEmail = await prisma.user.findFirst({
      where: {
        email,
        id: { not: userId },
        deletedAt: null
      }
    });

    if (existingEmail) {
      return NextResponse.json(
        { error: 'El email ya está registrado' },
        { status: 400 }
      );
    }

    // Verificar que el rol sea válido
    const validRoles = Object.values(UserRole);
    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { error: 'Rol de usuario no válido' },
        { status: 400 }
      );
    }

    // Actualizar el usuario
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ci,
        firstName,
        lastName,
        email,
        phone: phone || null,
        address: address || null,
        role,
      },
    });

    return NextResponse.json({
      message: 'Usuario actualizado exitosamente',
      user: {
        id: updatedUser.id,
        ci: updatedUser.ci,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        phone: updatedUser.phone,
        address: updatedUser.address,
        role: updatedUser.role,
      }
    });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    return NextResponse.json(
      { error: 'Error al actualizar el usuario' },
      { status: 500 }
    );
  }
}