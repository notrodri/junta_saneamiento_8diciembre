import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole, MeterStatus, ClaimStatus } from '@prisma/client';

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== UserRole.SECRETARY) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const userId = parseInt(params.id);

    // Verificar si el usuario tiene medidores activos
    const activeMeter = await prisma.meter.findFirst({
      where: {
        userId: userId,
        status: MeterStatus.ACTIVE,
        deletedAt: null,
      },
    });

    if (activeMeter) {
      return NextResponse.json(
        { error: 'No se puede eliminar un usuario con medidores activos' },
        { status: 400 }
      );
    }

    // Verificar si el usuario tiene reclamos en proceso
    const activeClaimCount = await prisma.claim.count({
      where: {
        userId: userId,
        status: ClaimStatus.IN_PROCESS,
        deletedAt: null,
      },
    });

    if (activeClaimCount > 0) {
      return NextResponse.json(
        { error: 'No se puede eliminar un usuario con reclamos en proceso' },
        { status: 400 }
      );
    }

    // Obtener el usuario actual
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    const deleteDate = new Date();
    const modifiedEmail = `${user.email}.deleted.${deleteDate.getTime()}`;

    // Realizar soft delete y modificar el email
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        deletedAt: deleteDate,
        email: modifiedEmail, // Modificar el email para liberar el original
      },
    });

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { error: 'Error al eliminar el usuario' },
      { status: 500 }
    );
  }
}