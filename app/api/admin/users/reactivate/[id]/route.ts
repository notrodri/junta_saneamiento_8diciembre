import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole } from '@prisma/client';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== UserRole.ADMIN) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const { email } = await request.json();
    const userId = parseInt(params.id);

    // Verificar que el email no esté en uso
    const existingUser = await prisma.user.findFirst({
      where: {
        email: email,
        id: {
          not: userId
        },
        deletedAt: null
      }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'El email ya está en uso por otro usuario' },
        { status: 400 }
      );
    }

    // Reactivar usuario
    const reactivatedUser = await prisma.user.update({
      where: {
        id: userId
      },
      data: {
        email: email,
        deletedAt: null
      }
    });

    return NextResponse.json({
      message: 'Usuario reactivado exitosamente',
      user: reactivatedUser
    });
  } catch (error) {
    console.error('Error reactivating user:', error);
    return NextResponse.json(
      { error: 'Error al reactivar usuario' },
      { status: 500 }
    );
  }
}