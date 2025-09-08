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

    // Verificar que el usuario sea administrador
    if (!session?.user || session.user.role !== UserRole.ADMIN) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const userId = parseInt(params.id);

    // Verificar si el usuario existe
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    // No permitir eliminar otros administradores
    if (user.role === UserRole.ADMIN) {
      return NextResponse.json(
        { error: 'No se pueden eliminar usuarios administradores' },
        { status: 403 }
      );
    }

    // Verificar si el usuario tiene medidores activos
    const activeMeterCount = await prisma.meter.count({
      where: {
        userId: userId,
        status: MeterStatus.ACTIVE,
        deletedAt: null,
      },
    });

    if (activeMeterCount > 0) {
      return NextResponse.json(
        { error: 'No se puede eliminar un usuario con medidores activos' },
        { status: 400 }
      );
    }

    // Verificar si el usuario tiene reclamos en proceso
    const activeClaimCount = await prisma.claim.count({
      where: {
        OR: [
          {
            userId: userId,
            status: ClaimStatus.IN_PROCESS,
            deletedAt: null,
          },
          {
            plumberId: userId,
            status: ClaimStatus.IN_PROCESS,
            deletedAt: null,
          }
        ]
      },
    });

    if (activeClaimCount > 0) {
      return NextResponse.json(
        { error: 'No se puede eliminar un usuario con reclamos en proceso' },
        { status: 400 }
      );
    }

    const deleteDate = new Date();
    const modifiedEmail = `${user.email}.deleted.${deleteDate.getTime()}`;

    // Realizar soft delete en una transacción
    await prisma.$transaction(async (tx) => {
      // Soft delete del usuario
      await tx.user.update({
        where: { id: userId },
        data: {
          deletedAt: deleteDate,
          email: modifiedEmail, // Modificar el email para liberar el original
        },
      });

      // Soft delete de medidores asociados
      await tx.meter.updateMany({
        where: {
          userId: userId,
          deletedAt: null,
        },
        data: {
          deletedAt: deleteDate,
        },
      });

      // Soft delete de reclamos asociados
      await tx.claim.updateMany({
        where: {
          OR: [
            { userId: userId, deletedAt: null },
            { plumberId: userId, deletedAt: null }
          ],
        },
        data: {
          deletedAt: deleteDate,
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: 'Usuario eliminado correctamente'
    });

  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    return NextResponse.json(
      { error: 'Error al eliminar el usuario' },
      { status: 500 }
    );
  }
}