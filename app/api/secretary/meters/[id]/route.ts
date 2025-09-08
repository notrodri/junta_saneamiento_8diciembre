import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole, InvoiceStatus } from '@prisma/client';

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
    const meterId = parseInt(params.id);

    // Verificar si el medidor existe y si tiene facturas pendientes
    const meter = await prisma.meter.findUnique({
      where: { id: meterId },
      include: {
        user: {
          select: {
            id: true,
            ci: true,
            firstName: true,
            lastName: true,
          }
        },
        invoices: {
          where: {
            status: InvoiceStatus.PENDING
          }
        }
      }
    });

    if (!meter) {
      return NextResponse.json(
        { error: 'Medidor no encontrado' },
        { status: 404 }
      );
    }

    const hasPendingInvoices = meter.invoices.length > 0;

    // Si hay facturas pendientes, solo permitir actualizar la ubicación
    if (hasPendingInvoices) {
      const location = formData.get('location') as string;

      if (!location) {
        return NextResponse.json(
          { error: 'La ubicación es requerida' },
          { status: 400 }
        );
      }

      const updatedMeter = await prisma.meter.update({
        where: { id: meterId },
        data: { location }
      });

      return NextResponse.json(updatedMeter);
    }

    // Si no hay facturas pendientes, permitir actualizar todos los campos
    const number = formData.get('number') as string;
    const categoryId = formData.get('categoryId');
    const status = formData.get('status');
    const location = formData.get('location') as string;

    if (!location) {
      return NextResponse.json(
        { error: 'La ubicación es requerida' },
        { status: 400 }
      );
    }

    const newUserId = formData.get('newUserId')?.toString();

    // Preparar los datos para la actualización
    const updateData: any = {
      number: number || null,
      categoryId: categoryId ? parseInt(categoryId.toString()) : undefined,
      status: status?.toString() || undefined,
      location
    };

    // Si se especificó un nuevo usuario, añadirlo a los datos de actualización
    if (newUserId) {
      // Verificar que el nuevo usuario existe y es un cliente
      const newUser = await prisma.user.findUnique({
        where: { 
          id: parseInt(newUserId),
          role: UserRole.CLIENT
        }
      });

      if (!newUser) {
        return NextResponse.json(
          { error: 'Usuario no válido para traspaso' },
          { status: 400 }
        );
      }

      updateData.userId = parseInt(newUserId);
    }

    const updatedMeter = await prisma.meter.update({
      where: { id: meterId },
      data: updateData
    });

    return NextResponse.json(updatedMeter);
  } catch (error) {
    console.error('Error al actualizar medidor:', error);
    return NextResponse.json(
      { error: 'Error al actualizar el medidor' },
      { status: 500 }
    );
  }
}