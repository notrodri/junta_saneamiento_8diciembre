import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole } from '@prisma/client';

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

    const claimId = parseInt(params.id);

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