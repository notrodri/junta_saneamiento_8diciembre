// app/api/client/claims/[id]/delete/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';

export async function PATCH(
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

    const claimId = parseInt(params.id);

    // Verificar que el reclamo pertenece al usuario
    const existingClaim = await prisma.claim.findUnique({
      where: { id: claimId },
      select: { userId: true }
    });

    if (!existingClaim || existingClaim.userId !== parseInt(session.user.id)) {
      return NextResponse.json(
        { error: 'No autorizado para eliminar este reclamo' },
        { status: 403 }
      );
    }

    // Realizar soft delete
    const claim = await prisma.claim.update({
      where: { id: claimId },
      data: {
        deletedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, claim });
  } catch (error) {
    console.error('Error deleting claim:', error);
    return NextResponse.json(
      { error: 'Error al eliminar el reclamo' },
      { status: 500 }
    );
  }
}