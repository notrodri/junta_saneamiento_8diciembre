// app/secretary/meters/page.tsx
import { prisma } from "@/app/lib/prisma";
import { formatDateToLocal } from "@/app/lib/utils";
import { MeterStatus } from "@prisma/client";
import Link from "next/link";
import { Metadata } from "next";
import Breadcrumbs from "@/app/ui/components/breadcrumbs";
import { PlusIcon } from "@heroicons/react/24/outline";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import {
  CreateMeter,
  UpdateMeter,
  ReadMeter,
  DeleteMeter,
} from "@/app/ui/secretary/meters/buttons";

export const metadata: Metadata = {
  title: "Gestión de Medidores",
};

export default async function MetersPage() {
  const session = await auth();

  // Verificar que el usuario sea secretary
  if (!session?.user || session.user.role !== "SECRETARY") {
    redirect("/login");
  }

  // Trae medidores
  const meters = await prisma.meter.findMany({
    where: {
      deletedAt: null, // Solo traer medidores no eliminados
    },
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
          ci: true,
        },
      },
      category: {
        select: {
          name: true,
          type: true,
        },
      },
    },
    orderBy: {
      installationDate: "desc",
    },
  });

  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-between">
        <Breadcrumbs
          breadcrumbs={[
            { label: "Medidores", href: "/secretary/meters", active: true },
          ]}
        />
        <CreateMeter/>
      </div>

      <div className="mt-6 flow-root">
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full align-middle">
            <div className="overflow-hidden rounded-lg bg-gray-50 p-2 md:pt-0">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Número
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Categoría
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ubicación
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Instalación
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {meters.map((meter) => (
                    <tr key={meter.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {meter.number}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-gray-900">
                            {`${meter.user.firstName} ${meter.user.lastName}`}
                          </span>
                          <span className="text-sm text-gray-500">
                            CI: {meter.user.ci}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {meter.category.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            meter.status === MeterStatus.ACTIVE
                              ? "bg-green-100 text-green-800"
                              : meter.status === MeterStatus.INACTIVE
                              ? "bg-red-100 text-red-800"
                              : meter.status === MeterStatus.MAINTENANCE
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {meter.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {meter.location}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {formatDateToLocal(meter.installationDate.toISOString())}
                      </td>
                      <td className="whitespace-nowrap py-3 pl-3 pr-3">
                        <div className="flex justify-center gap-3">
                          <ReadMeter id={meter.id.toString()} />
                          <UpdateMeter id={meter.id.toString()} />
                          <DeleteMeter id={meter.id.toString()} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}