import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import {
  UserRole,
  ReadingStatus,
  CycleStatus,
  MeterStatus,
} from "@prisma/client";
import { notFound, redirect } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import Search from "@/app/ui/search";
import { formatDateToLocal } from "@/app/lib/utils";
import {
  PencilIcon,
  CheckCircleIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";
import { revalidatePath } from "next/cache";

export const metadata: Metadata = {
  title: "Verificación de Lecturas",
};

interface SearchParams {
  query?: string;
}

async function verifyAllReadings() {
  "use server";

  try {
    // Obtener la sesión del usuario
    const session = await auth();
    if (!session?.user) {
      throw new Error("No autorizado");
    }

    // Obtener el ciclo activo
    const activeCycle = await prisma.cycle.findFirst({
      where: { status: CycleStatus.ACTIVE },
    });

    if (!activeCycle) {
      throw new Error("No hay un ciclo activo");
    }

    // Actualizar todas las lecturas en estado DRAFT a VERIFIED
    // Incluyendo quién verificó y cuándo
    await prisma.reading.updateMany({
      where: {
        cycleId: activeCycle.id,
        status: ReadingStatus.DRAFT,
      },
      data: {
        status: ReadingStatus.VERIFIED,
        verifiedAt: new Date(),
        verifiedBy: parseInt(session.user.id), // Se agrega el ID del secretario que verifica
      },
    });

    revalidatePath("/secretary/readings");
  } catch (error) {
    console.error("Error al verificar las lecturas:", error);
    throw new Error("Error al verificar las lecturas");
  }
}

export default async function ReadingsPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const session = await auth();

  // Verificar que el usuario sea secretario
  if (!session?.user || session.user.role !== UserRole.SECRETARY) {
    redirect("/login");
  }

  // Obtener el ciclo activo
  const activeCycle = await prisma.cycle.findFirst({
    where: { status: CycleStatus.ACTIVE },
    orderBy: [{ year: "desc" }, { month: "desc" }],
  });

  if (!activeCycle) {
    return (
      <div className="w-full">
        <div className="rounded-lg bg-yellow-50 p-4">
          <p className="text-sm text-yellow-700">
            No hay un ciclo de lectura activo en este momento.
          </p>
        </div>
      </div>
    );
  }

  // Obtener el total de medidores activos
  const totalActiveMeters = await prisma.meter.count({
    where: {
      status: MeterStatus.ACTIVE,
    },
  });

  // Obtener el total de medidores con lectura para el ciclo actual
  const metersWithReadings = await prisma.reading.count({
    where: {
      cycleId: activeCycle.id,
    },
  });

  // Calcular medidores pendientes de lectura
  const pendingMeters = totalActiveMeters - metersWithReadings;

  // Obtener las lecturas pendientes de verificación
  const query = searchParams?.query || "";
  const readings = await prisma.reading.findMany({
    where: {
      cycleId: activeCycle.id,
      status: ReadingStatus.DRAFT,
      OR: [
        {
          meter: {
            number: { contains: query, mode: "insensitive" },
          },
        },
        {
          meter: {
            user: {
              OR: [
                { firstName: { contains: query, mode: "insensitive" } },
                { lastName: { contains: query, mode: "insensitive" } },
              ],
            },
          },
        },
      ],
    },
    include: {
      meter: {
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
        },
      },
      recordedBy: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
    },
    orderBy: {
      readingDate: "desc",
    },
  });

  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-between">
        <h1 className="text-2xl font-bold">Verificación de Lecturas</h1>
        {readings.length > 0 && (
          <form action={verifyAllReadings}>
            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-500"
            >
              <CheckCircleIcon className="h-5 w-5" />
              <span>Verificar Todas</span>
            </button>
          </form>
        )}
      </div>

      {/* Información del ciclo activo */}
      <div className="mt-4 rounded-lg bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold">Ciclo Actual</h2>
        <p className="text-sm text-gray-600">
          {`${activeCycle.month}/${activeCycle.year}`}
        </p>
      </div>

      {/* Buscador */}
      <div className="mt-4">
        <Search placeholder="Buscar por cliente o número de medidor..." />
      </div>

      {/* Tabla de lecturas */}
      <div className="mt-6">
        {readings.length === 0 ? (
          <div className="space-y-4">
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-center text-gray-600">
                No hay lecturas pendientes de verificación
                {query && " para la búsqueda realizada"}
              </p>
            </div>
            {pendingMeters > 0 && (
              <div className="rounded-lg bg-blue-50 p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <InformationCircleIcon className="h-5 w-5 text-blue-400" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-blue-700">
                      Hay {pendingMeters} medidor
                      {pendingMeters !== 1 ? "es" : ""} pendiente
                      {pendingMeters !== 1 ? "s" : ""} de lectura para el ciclo
                      actual.
                    </p>
                    <p className="mt-1 text-sm text-blue-600">
                      Total de medidores activos: {totalActiveMeters}
                      <br />
                      Medidores con lectura registrada: {metersWithReadings}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg bg-white shadow">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Fecha
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Medidor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Cliente
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Lectura Anterior
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Lectura Actual
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Consumo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Registrado Por
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {readings.map((reading) => (
                  <tr key={reading.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {formatDateToLocal(reading.readingDate.toISOString())}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {reading.meter.number || "Sin número"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {`${reading.meter.user.firstName} ${reading.meter.user.lastName}`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {reading.previousReading.toString()} m³
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {reading.currentReading.toString()} m³
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {reading.consumption?.toString()} m³
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {`${reading.recordedBy.firstName} ${reading.recordedBy.lastName}`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <Link
                        href={`/secretary/readings/${reading.id}/edit`}
                        className="inline-flex items-center justify-center rounded-md border p-2 hover:bg-gray-100"
                      >
                        <PencilIcon className="w-5 h-5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
