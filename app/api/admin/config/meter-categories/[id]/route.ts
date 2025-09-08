import { prisma } from '@/app/lib/prisma';
import { NextResponse } from 'next/server';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const data = await req.json();
    const updatedCategory = await prisma.meterCategory.update({
      where: { id: parseInt(params.id) },
      data: {
        minimumConsumption: data.minimumConsumption,
        minimumRate: data.minimumRate,
        additionalRate: data.additionalRate,
        updatedAt: new Date(data.updatedAt),
      },
    });
    return NextResponse.json(updatedCategory);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Error al actualizar la categoría' }, { status: 500 });
  }
}
