import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole, ClaimStatus } from '@prisma/client';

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
    const description = formData.get('description');
    const typeId = formData.get('typeId');
    const status = formData.get('status') as ClaimStatus;
    const plumberId = formData.get('plumberId');
    const claimId = parseInt(params.id);

    // Validar campos requeridos
    if (!description || !typeId || !status) {
      return NextResponse.json(
        { error: 'Todos los campos obligatorios deben ser completados' },
        { status: 400 }
      );
    }

    // Obtener el reclamo actual para comparar cambios
    const existingClaim = await prisma.claim.findUnique({
      where: { id: claimId },
      include: {
        plumber: true
      }
    });

    if (!existingClaim) {
      return NextResponse.json(
        { error: 'Reclamo no encontrado' },
        { status: 404 }
      );
    }

    // Preparar datos de actualización
    const updateData: any = {
      typeId: parseInt(typeId.toString()),
      description: description.toString(),
      status,
    };

    // Manejar asignación de plomero
    if (plumberId && plumberId !== 'default') {
      const plumberIdNum = parseInt(plumberId.toString());
      
      // Si es una nueva asignación o cambio de plomero
      if (!existingClaim.plumberId || existingClaim.plumberId !== plumberIdNum) {
        updateData.plumberId = plumberIdNum;
        updateData.assignedAt = new Date();
      }
    } else {
      // Si se está removiendo la asignación
      updateData.plumberId = null;
      updateData.assignedAt = null;
    }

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
      include: {
        type: true,
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          }
        },
        plumber: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          }
        }
      }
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