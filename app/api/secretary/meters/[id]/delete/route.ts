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

    const meterId = parseInt(params.id);

    // Verificar facturas pendientes
    const pendingInvoices = await prisma.invoice.count({
      where: {
        meterId: meterId,
        status: 'PENDING'
      }
    });

    if (pendingInvoices > 0) {
      return NextResponse.json(
        { error: 'No se puede eliminar un medidor con facturas pendientes' },
        { status: 400 }
      );
    }

    // Realizar soft delete
    const meter = await prisma.meter.update({
      where: { id: meterId },
      data: {
        deletedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, meter });
  } catch (error) {
    console.error('Error deleting meter:', error);
    return NextResponse.json(
      { error: 'Error al eliminar el medidor' },
      { status: 500 }
    );
  }
}