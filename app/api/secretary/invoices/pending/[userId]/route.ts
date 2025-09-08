import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole, InvoiceStatus } from '@prisma/client';

export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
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

    const userId = parseInt(params.userId);

    // Obtener todas las facturas pendientes del usuario
    const invoices = await prisma.invoice.findMany({
      where: {
        meter: {
          userId: userId
        },
        status: InvoiceStatus.PENDING,
      },
      orderBy: {
        issueDate: 'asc',
      },
      include: {
        meter: true,
      },
    });

    return NextResponse.json({ invoices });
  } catch (error) {
    console.error('Error al obtener las facturas pendientes:', error);
    return NextResponse.json(
      { error: 'Error al obtener las facturas pendientes' },
      { status: 500 }
    );
  }
}