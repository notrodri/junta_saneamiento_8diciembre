import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';

export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const id = formData.get('id');
    const phone = formData.get('phone');
    const address = formData.get('address');

    // Verificar que el usuario solo pueda modificar su propio perfil
    if (parseInt(id as string) !== parseInt(session.user.id)) {
      return NextResponse.json(
        { error: 'No autorizado para modificar este perfil' },
        { status: 403 }
      );
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: parseInt(id as string),
      },
      data: {
        phone: phone as string,
        address: address as string,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error al actualizar el perfil:', error);
    return NextResponse.json(
      { error: 'Error al actualizar el perfil' },
      { status: 500 }
    );
  }
}