import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { ClaimStatus } from '@prisma/client';

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const description = formData.get('description');
    const typeId = formData.get('typeId');

    if (!description || !typeId) {
      return NextResponse.json(
        { error: 'La descripción y el tipo son requeridos' },
        { status: 400 }
      );
    }

    const claim = await prisma.claim.create({
      data: {
        userId: parseInt(session.user.id),
        typeId: parseInt(typeId.toString()),
        description: description.toString(),
        status: ClaimStatus.OPEN,
        date: new Date(),
      },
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