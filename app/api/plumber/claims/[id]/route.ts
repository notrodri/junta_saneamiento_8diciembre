import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { ClaimStatus, UserRole } from '@prisma/client';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    // Verificar que el usuario sea plomero
    if (!session?.user || session.user.role !== UserRole.PLUMBER) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const status = formData.get('status') as ClaimStatus;
    const notes = formData.get('notes') as string;
    const claimId = parseInt(params.id);

    // Verificar que el reclamo existe y está asignado al plomero
    const existingClaim = await prisma.claim.findUnique({
      where: { 
        id: claimId,
        plumberId: parseInt(session.user.id)
      }
    });

    if (!existingClaim) {
      return NextResponse.json(
        { error: 'Reclamo no encontrado o no autorizado' },
        { status: 404 }
      );
    }

    // Preparar datos de actualización
    const updateData: any = {
      status,
      notes: notes || null
    };

    // Actualizar fechas según el estado
    if (status === ClaimStatus.IN_PROCESS && !existingClaim.startedAt) {
      updateData.startedAt = new Date();
    }
    if (status === ClaimStatus.RESOLVED && !existingClaim.completedAt) {
      updateData.completedAt = new Date();
    }

    // Actualizar el reclamo
    const claim = await prisma.claim.update({
      where: { id: claimId },
      data: updateData,
    });

    return NextResponse.json({ 
      success: true, 
      claim,
      message: 'Reclamo actualizado exitosamente'
    });

  } catch (error) {
    console.error('Error al actualizar el reclamo:', error);
    return NextResponse.json(
      { error: 'Error al actualizar el reclamo' },
      { status: 500 }
    );
  }
}