import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { ClaimStatus } from '@prisma/client';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const description = formData.get('description');
    const typeId = formData.get('typeId');
    const status = formData.get('status') as ClaimStatus;
    const claimId = parseInt(params.id);

    if (!description || !typeId) {
      return NextResponse.json(
        { error: 'La descripción y el tipo son requeridos' },
        { status: 400 }
      );
    }

    // Verificar que el reclamo pertenece al usuario
    const existingClaim = await prisma.claim.findUnique({
      where: { id: claimId },
      select: { userId: true, status: true }
    });

    if (!existingClaim || existingClaim.userId !== parseInt(session.user.id)) {
      return NextResponse.json(
        { error: 'No autorizado para modificar este reclamo' },
        { status: 403 }
      );
    }

    // Solo permitir cambios de estado entre OPEN y CLOSED
    let updateStatus = existingClaim.status;
    if (status && (status === ClaimStatus.OPEN || status === ClaimStatus.CLOSED)) {
      if (existingClaim.status === ClaimStatus.OPEN || existingClaim.status === ClaimStatus.CLOSED) {
        updateStatus = status;
      }
    }

    const claim = await prisma.claim.update({
      where: { id: claimId },
      data: {
        typeId: parseInt(typeId.toString()),
        description: description.toString(),
        status: updateStatus,
      },
    });

    return NextResponse.json({ success: true, claim });
  } catch (error) {
    console.error('Error al actualizar el reclamo:', error);
    return NextResponse.json(
      { error: 'Error al actualizar el reclamo' },
      { status: 500 }
    );
  }
}