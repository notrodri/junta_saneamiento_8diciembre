import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole } from '@prisma/client';

export async function GET(request: Request) {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== UserRole.ADMIN) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const ci = searchParams.get('ci');

    if (!ci) {
      return NextResponse.json(
        { error: 'CI es requerido' },
        { status: 400 }
      );
    }

    // Buscar usuario eliminado
    const user = await prisma.user.findFirst({
      where: {
        ci: ci,
        deletedAt: {
          not: null
        }
      },
      select: {
        id: true,
        ci: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        deletedAt: true,
      }
    });

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Error searching deleted user:', error);
    return NextResponse.json(
      { error: 'Error al buscar usuario' },
      { status: 500 }
    );
  }
}