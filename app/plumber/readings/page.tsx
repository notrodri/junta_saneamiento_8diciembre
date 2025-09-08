import { Metadata } from "next";
import { auth } from "@/auth";
import { UserRole, CycleStatus } from "@prisma/client";
import { redirect } from "next/navigation";
import { prisma } from "@/app/lib/prisma";
import { PlusIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { formatDateToLocal } from "@/app/lib/utils";
import Search from "@/app/ui/search";

export const metadata: Metadata = {
  title: "Registro de Lecturas",
};

const monthNames = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

async function fetchActiveCycle() {
  try {
    return await prisma.cycle.findFirst({
      where: {
        status: CycleStatus.ACTIVE,
      },
      orderBy: [
        {
          year: 'desc',
        },
        {
          month: 'desc',
        }
      ],
    });
  } catch (error) {
    console.error('Error fetching active cycle:', error);
    return null;
  }
}

async function fetchUnreadMeters(query: string = '') {
  try {
    const activeCycle = await fetchActiveCycle();
    if (!activeCycle) return [];

    return await prisma.meter.findMany({
      where: {
        status: 'ACTIVE',
        OR: [
          {
            user: {
              OR: [
                { firstName: { contains: query, mode: 'insensitive' } },
                { lastName: { contains: query, mode: 'insensitive' } },
                { ci: { contains: query, mode: 'insensitive' } },
              ],
            },
          },
          { number: { contains: query, mode: 'insensitive' } },
        ],
        NOT: {
          readings: {
            some: {
              cycleId: activeCycle.id,
            },
          },
        },
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            ci: true,
          },
        },
      },
      orderBy: [
        {
          user: {
            lastName: 'asc',
          },
        },
      ],
    });
  } catch (error) {
    console.error('Error fetching unread meters:', error);
    return [];
  }
}

export default async function PlumberReadingsPage({
  searchParams,
}: {
  searchParams?: {
    query?: string;
  };
}) {
  const session = await auth();

  // Verificar que el usuario sea plomero
  if (!session?.user || session.user.role !== UserRole.PLUMBER) {
    redirect("/login");
  }

  const query = searchParams?.query || '';
  const [activeCycle, meters] = await Promise.all([
    fetchActiveCycle(),
    fetchUnreadMeters(query)
  ]);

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

  return (
    <div className="w-full">
      <div className="flex flex-col gap-4">
        {/* Encabezado con información del ciclo */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-2">Ciclo de Lectura Actual</h2>
          <p className="text-gray-600">
            {monthNames[activeCycle.month - 1]} {activeCycle.year}
          </p>
          <p className="text-sm text-gray-500">
            Período: {formatDateToLocal(activeCycle.startDate?.toISOString() || '')} - {formatDateToLocal(activeCycle.endDate?.toISOString() || '')}
          </p>
        </div>

        {/* Barra de búsqueda */}
        <div className="flex items-center justify-between gap-2">
          <Search placeholder="Buscar por cliente, CI o medidor..." />
        </div>

        {/* Vista móvil */}
        <div className="md:hidden">
          {meters.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              No hay medidores pendientes de lectura
              {query && " para la búsqueda realizada"}
            </div>
          ) : (
            meters.map((meter) => (
              <div
                key={meter.id}
                className="mb-2 w-full rounded-lg border border-gray-300 bg-white p-4 shadow hover:shadow-md transition-shadow duration-200"
              >
                <div className="flex items-center justify-between border-b pb-4">
                  <div>
                    <div className="mb-2">
                      <p className="font-medium">
                        {meter.user.lastName}, {meter.user.firstName}
                      </p>
                      <p className="text-sm text-gray-500">
                        CI: {meter.user.ci}
                      </p>
                    </div>
                    <div className="text-sm text-gray-800">
                      <p><span className="font-medium">Medidor:</span> {meter.number || 'Sin número'}</p>
                      <p><span className="font-medium">Ubicación:</span> {meter.location}</p>
                      {meter.lastReading && (
                        <p className="mt-1">
                          <span className="font-medium">Última lectura:</span> {meter.lastReading.toString()} m³
                          {meter.lastReadingDate && (
                            <span className="block text-xs text-gray-500">
                              {formatDateToLocal(meter.lastReadingDate.toISOString())}
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex w-full items-center justify-end pt-4">
                  <Link
                    href={`/plumber/readings/create?meterId=${meter.id}&cycleId=${activeCycle.id}`}
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    <PlusIcon className="h-4 w-4 mr-1" />
                    Cargar Lectura
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Vista de escritorio */}
        <div className="hidden md:block bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cliente
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Medidor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ubicación
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Última Lectura
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {meters.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                      No hay medidores pendientes de lectura
                      {query && " para la búsqueda realizada"}
                    </td>
                  </tr>
                ) : (
                  meters.map((meter) => (
                    <tr key={meter.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="font-medium">
                            {meter.user.lastName}, {meter.user.firstName}
                          </div>
                          <div className="text-sm text-gray-500">
                            CI: {meter.user.ci}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {meter.number || 'Sin número'}
                      </td>
                      <td className="px-6 py-4">
                        {meter.location}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {meter.lastReading ? (
                          <div>
                            <div>{meter.lastReading.toString()} m³</div>
                            <div className="text-xs text-gray-400">
                              {meter.lastReadingDate ? formatDateToLocal(meter.lastReadingDate.toISOString()) : 'Sin fecha'}
                            </div>
                          </div>
                        ) : (
                          'Sin lecturas previas'
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                        <Link
                          href={`/plumber/readings/create?meterId=${meter.id}&cycleId=${activeCycle.id}`}
                          className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                          <PlusIcon className="h-4 w-4 mr-1" />
                          Cargar Lectura
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}