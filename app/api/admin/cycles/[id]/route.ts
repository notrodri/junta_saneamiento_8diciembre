// app/api/admin/cycles/[id]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole, CycleStatus } from '@prisma/client';

export async function PUT(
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

    const { startDate, endDate, status } = await request.json();

    // Validar las fechas
    if (new Date(endDate) <= new Date(startDate)) {
      return NextResponse.json(
        { error: 'La fecha de fin debe ser posterior a la fecha de inicio' },
        { status: 400 }
      );
    }

    // Actualizar el ciclo
    const updatedCycle = await prisma.cycle.update({
      where: { id: parseInt(params.id) },
      data: {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status,
      },
    });

    return NextResponse.json(updatedCycle);
  } catch (error) {
    console.error('Error updating cycle:', error);
    return NextResponse.json(
      { error: 'Error al actualizar el ciclo' },
      { status: 500 }
    );
  }
}