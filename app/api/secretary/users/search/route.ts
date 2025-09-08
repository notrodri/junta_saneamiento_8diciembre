import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole } from '@prisma/client';

export async function GET(request: Request) {
  try {
    const session = await auth();

    // Verificar que el usuario sea secretario
    if (!session?.user || session.user.role !== UserRole.SECRETARY) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    // Obtener el CI de la query
    const { searchParams } = new URL(request.url);
    const ci = searchParams.get('ci');

    if (!ci) {
      return NextResponse.json(
        { error: 'CI es requerido' },
        { status: 400 }
      );
    }

    // Buscar usuarios que coincidan con el CI y sean clientes
    const users = await prisma.user.findMany({
      where: {
        deletedAt: null,
        ci: {
          contains: ci,
          mode: 'insensitive'
          
        },
        role: UserRole.CLIENT
      },
      select: {
        id: true,
        ci: true,
        firstName: true,
        lastName: true,
      },
      take: 5 // Limitar a 5 resultados
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error('Error en búsqueda de usuarios:', error);
    return NextResponse.json(
      { error: 'Error en la búsqueda de usuarios' },
      { status: 500 }
    );
  }
}