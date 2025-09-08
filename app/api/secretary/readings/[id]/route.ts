import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { auth } from "@/auth";
import { ReadingStatus, UserRole } from "@prisma/client";

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    // Verificar que el usuario sea secretario
    if (!session?.user || session.user.role !== UserRole.SECRETARY) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const formData = await request.formData();
    const currentReading = formData.get("currentReading");
    const readingId = parseInt(params.id);

    if (!currentReading) {
      return NextResponse.json(
        { error: "La lectura actual es requerida" },
        { status: 400 }
      );
    }

    // Obtener la lectura actual
    const existingReading = await prisma.reading.findUnique({
      where: {
        id: readingId,
        status: ReadingStatus.DRAFT,
      },
    });

    if (!existingReading) {
      return NextResponse.json(
        { error: "Lectura no encontrada o no está en estado borrador" },
        { status: 404 }
      );
    }

    const newCurrentReading = parseFloat(currentReading.toString());
    const previousReading = Number(existingReading.previousReading);

    // Validar que la lectura actual sea mayor que la anterior
    if (newCurrentReading <= previousReading) {
      return NextResponse.json(
        { error: "La lectura actual debe ser mayor que la lectura anterior" },
        { status: 400 }
      );
    }

    // Calcular el nuevo consumo
    const consumption = newCurrentReading - previousReading;

    // Actualizar la lectura
    const updatedReading = await prisma.reading.update({
      where: { id: readingId },
      data: {
        currentReading: newCurrentReading,
        consumption: consumption,
        status: ReadingStatus.VERIFIED,
        verifiedAt: new Date(),
        verifiedBy: parseInt(session.user.id),
      },
    });

    return NextResponse.json({
      success: true,
      reading: updatedReading,
    });
  } catch (error) {
    console.error("Error updating reading:", error);
    return NextResponse.json(
      { error: "Error al actualizar la lectura" },
      { status: 500 }
    );
  }
}
