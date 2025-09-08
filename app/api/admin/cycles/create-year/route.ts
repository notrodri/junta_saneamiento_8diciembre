import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole, CycleStatus } from '@prisma/client';

export async function POST(request: Request) {
  try {
    const session = await auth();

    // Verificar que el usuario sea administrador
    if (!session?.user || session.user.role !== UserRole.ADMIN) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const { year } = await request.json();

    // Verificar que el año sea válido
    const currentYear = new Date().getFullYear();
    if (year < currentYear || year > currentYear + 2) {
      return NextResponse.json(
        { error: 'Año inválido' },
        { status: 400 }
      );
    }

    // Obtener los ciclos existentes para ese año
    const existingCycles = await prisma.cycle.findMany({
      where: { year },
      select: { month: true }
    });

    // Crear un Set con los meses existentes para búsqueda rápida
    const existingMonths = new Set(existingCycles.map(cycle => cycle.month));

    // Crear los ciclos faltantes
    const creationPromises = [];
    for (let month = 1; month <= 12; month++) {
      if (!existingMonths.has(month)) {
        const startDate = new Date(year, month-1, 1);
        const endDate = new Date(year, month, 0);

        creationPromises.push(
          prisma.cycle.create({
            data: {
              year,
              month,
              startDate,
              endDate,
              status: CycleStatus.PENDING,
            },
          })
        );
      }
    }

    // Si no hay ciclos para crear
    if (creationPromises.length === 0) {
      return NextResponse.json(
        { message: 'Los ciclos para este año ya están completos' },
        { status: 200 }
      );
    }

    // Crear los ciclos faltantes
    const createdCycles = await Promise.all(creationPromises);

    return NextResponse.json({
      message: `Se crearon ${createdCycles.length} ciclos faltantes`,
      cycles: createdCycles,
    });

  } catch (error) {
    console.error('Error creating cycles:', error);
    return NextResponse.json(
      { error: 'Error al crear los ciclos' },
      { status: 500 }
    );
  }
}