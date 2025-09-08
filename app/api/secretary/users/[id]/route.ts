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

    // Verificar que el usuario sea secretario
    if (!session?.user || session.user.role !== UserRole.SECRETARY) {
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

    // Validar campos requeridos
    if (!ci || !firstName || !lastName || !email) {
      return NextResponse.json(
        { error: 'Todos los campos requeridos deben ser completados' },
        { status: 400 }
      );
    }

    // Verificar que el usuario existe y sea del tipo correcto
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true }
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    if (existingUser.role !== UserRole.CLIENT && existingUser.role !== UserRole.PLUMBER) {
      return NextResponse.json(
        { error: 'No se puede modificar este tipo de usuario' },
        { status: 403 }
      );
    }

    // Verifica si el CI ya existe
    const existingCI = await prisma.user.findFirst({
      where: {
        ci,
        id: { not: userId }
      }
    });

    if (existingCI) {
      return NextResponse.json(
        { error: 'El número de CI ya está registrado' },
        { status: 400 }
      );
    }

    // Verifica si el email ya existe
    const existingEmail = await prisma.user.findFirst({
      where: {
        email,
        id: { not: userId }
      }
    });

    if (existingEmail) {
      return NextResponse.json(
        { error: 'El email ya está registrado' },
        { status: 400 }
      );
    }

    // Actualiza el usuario
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ci,
        firstName,
        lastName,
        email,
        phone: phone || null,
        address: address || null,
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