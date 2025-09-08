import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole, ReadingStatus } from '@prisma/client';

export async function POST(request: Request) {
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
    const currentReading = formData.get('currentReading');
    const previousReading = formData.get('previousReading');
    const meterId = formData.get('meterId');
    const cycleId = formData.get('cycleId');
    const observations = formData.get('observations');
    const consumption = formData.get('consumption');

    if (!currentReading || !meterId || !cycleId || !previousReading || !consumption) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos' },
        { status: 400 }
      );
    }

    // Crear la nueva lectura
    const reading = await prisma.reading.create({
      data: {
        meterId: parseInt(meterId.toString()),
        cycleId: parseInt(cycleId.toString()),
        userId: parseInt(session.user.id),
        readingDate: new Date(),
        previousReading: parseFloat(previousReading.toString()),
        currentReading: parseFloat(currentReading.toString()),
        consumption: parseFloat(consumption.toString()),
        status: ReadingStatus.DRAFT,
        observations: observations?.toString() || null,
        inputType: 'manual',
        createdAt: new Date(),
      },
    });

    // Actualizar la última lectura en el medidor
    await prisma.meter.update({
      where: {
        id: parseInt(meterId.toString()),
      },
      data: {
        lastReading: parseFloat(currentReading.toString()),
        lastReadingDate: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Lectura registrada exitosamente',
      reading,
    });
  } catch (error) {
    console.error('Error al registrar la lectura:', error);
    return NextResponse.json(
      { error: 'Error al registrar la lectura' },
      { status: 500 }
    );
  }
}