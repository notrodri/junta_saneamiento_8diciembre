import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole } from '@prisma/client';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== UserRole.ADMIN) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const erssanConfig = await prisma.systemConfig.findUnique({
      where: { key: 'ERSSAN_FEE_PERCENTAGE' },
    });

    return NextResponse.json(erssanConfig);
  } catch (error) {
    console.error('Error al obtener el porcentaje de ERSSAN:', error);
    return NextResponse.json(
      { error: 'Error al obtener el porcentaje de ERSSAN' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== UserRole.ADMIN) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const { value } = await request.json();
    
    // Validar que el valor sea un número entre 0 y 100
    const percentage = Number(value);
    if (isNaN(percentage) || percentage < 0 || percentage > 100) {
      return NextResponse.json(
        { error: 'El porcentaje debe ser un número entre 0 y 100' },
        { status: 400 }
      );
    }

    const updatedConfig = await prisma.systemConfig.update({
      where: { key: 'ERSSAN_FEE_PERCENTAGE' },
      data: { 
        value: percentage,
        updatedAt: new Date()
      },
    });

    return NextResponse.json(updatedConfig);
  } catch (error) {
    console.error('Error updating ERSSAN fee:', error);
    return NextResponse.json(
      { error: 'Error al actualizar el porcentaje de ERSSAN' },
      { status: 500 }
    );
  }
}