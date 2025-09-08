import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { ClaimStatus, UserRole } from '@prisma/client';

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== UserRole.SECRETARY) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const description = formData.get('description');
    const typeId = formData.get('typeId');
    const plumberId = formData.get('plumberId');
    const userId = formData.get('userId');

    // Validar campos requeridos
    if (!description || !typeId || !userId) {
      return NextResponse.json(
        { error: 'Todos los campos obligatorios deben ser completados' },
        { status: 400 }
      );
    }

    // Verificar que el usuario existe y es un cliente
    const user = await prisma.user.findUnique({
      where: {
        id: parseInt(userId.toString()),
        role: UserRole.CLIENT
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Cliente no encontrado' },
        { status: 404 }
      );
    }

    // Preparar los datos del reclamo
    let claimData: any = {
      userId: parseInt(userId.toString()),
      typeId: parseInt(typeId.toString()),
      description: description.toString(),
      status: ClaimStatus.OPEN,
      date: new Date(),
    };

    // Agregar los datos de asignación a plomero si un plomero fue seleccionado
    if (plumberId && plumberId !== 'default') {
      claimData = {
        ...claimData,
        plumberId: parseInt(plumberId.toString()),
        assignedAt: new Date(),
        status: ClaimStatus.IN_PROCESS,
      };
    }

    const claim = await prisma.claim.create({
      data: claimData,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          }
        },
        plumber: {
          select: {
            firstName: true,
            lastName: true,
          }
        }
      }
    });

    return NextResponse.json({ success: true, claim });
  } catch (error) {
    console.error('Error al crear el reclamo:', error);
    return NextResponse.json(
      { error: 'Error al crear el reclamo' },
      { status: 500 }
    );
  }
}