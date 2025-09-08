import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole, MeterStatus } from '@prisma/client';

export async function POST(request: Request) {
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
    
    // Obtener datos del formulario
    const userId = formData.get('userId') as string;
    const categoryId = formData.get('categoryId') as string;
    const status = formData.get('status') as MeterStatus;
    const number = formData.get('number') as string;
    const location = formData.get('location') as string;

    // Validar campos requeridos
    if (!userId || !categoryId || !status || !location) {
      return NextResponse.json(
        { error: 'Todos los campos requeridos deben ser completados' },
        { status: 400 }
      );
    }

    // Verificar que el usuario existe y es un cliente
    const user = await prisma.user.findUnique({
      where: { 
        id: parseInt(userId),
        role: UserRole.CLIENT
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Usuario no válido' },
        { status: 400 }
      );
    }

    // Verificar si el número de medidor ya existe
    if (number) {
      const existingMeter = await prisma.meter.findFirst({
        where: { number }
      });

      if (existingMeter) {
        return NextResponse.json(
          { error: 'El número de medidor ya está registrado' },
          { status: 400 }
        );
      }
    }

    // Crear el medidor
    const meter = await prisma.meter.create({
      data: {
        userId: parseInt(userId),
        categoryId: parseInt(categoryId),
        status,
        number: number || null,
        location,
        installationDate: new Date(),
        lastReading: 0,
        lastReadingDate: new Date(),
      },
    });

    return NextResponse.json({
      message: 'Medidor creado exitosamente',
      meter: {
        id: meter.id,
        number: meter.number,
        location: meter.location,
        status: meter.status,
      }
    });
  } catch (error) {
    console.error('Error al crear medidor:', error);
    return NextResponse.json(
      { error: 'Error al crear el medidor' },
      { status: 500 }
    );
  }
}