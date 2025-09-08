import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole, CycleStatus } from '@prisma/client';
import { redirect } from 'next/navigation';
import { Metadata } from 'next';
import { lusitana } from '@/app/ui/fonts';
import { formatDateToLocal } from '@/app/lib/utils';
import Link from 'next/link';
import { PencilIcon, PrinterIcon } from '@heroicons/react/24/outline';
import CreateYearCycles from '@/app/ui/admin/cycles/create-year-cycles';
import YearSelector from '@/app/ui/admin/cycles/year-selector';

export const metadata: Metadata = {
  title: 'Gestión de Ciclos',
};

const monthNames = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

async function getCyclesByYear(year: number) {
  const cycles = await prisma.cycle.findMany({
    where: {
      year: year,
    },
    orderBy: {
      month: 'asc',
    },
  });
  return cycles;
}

async function getAvailableYears() {
  // Obtener años únicos de los ciclos existentes
  const cycles = await prisma.cycle.findMany({
    select: {
      year: true,
    },
    distinct: ['year'],
    orderBy: {
      year: 'asc',
    },
  });

  const existingYears = cycles.map(cycle => cycle.year);
  
  // Obtener el año actual
  const currentYear = new Date().getFullYear();
  
  // Agregar dos años adicionales al máximo existente
  const maxYear = Math.max(...existingYears, currentYear);
  const additionalYears = [maxYear + 1, maxYear + 2];
  
  // Combinar y ordenar todos los años
  return [...new Set([...existingYears, ...additionalYears])].sort();
}

export default async function CyclesPage({
  searchParams,
}: {
  searchParams?: {
    year?: string;
  };
}) {
  const session = await auth();

  // Verificar que el usuario sea administrador
  if (!session?.user || session.user.role !== UserRole.ADMIN) {
    redirect('/login');
  }

  const availableYears = await getAvailableYears();
  const selectedYear = searchParams?.year 
    ? parseInt(searchParams.year) 
    : Math.max(...availableYears);
  const cycles = await getCyclesByYear(selectedYear);   
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <h1 className={`${lusitana.className} text-2xl`}>Gestión de Ciclos</h1>
          <YearSelector 
            selectedYear={selectedYear} 
            availableYears={availableYears}
          />
        </div>
        <CreateYearCycles year={selectedYear} />
      </div>

      <div className="mt-6 flow-root">
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full align-middle">
            <div className="rounded-lg bg-gray-50 p-2 md:pt-0">
              <table className="min-w-full text-gray-900">
                <thead className="rounded-lg text-left text-sm font-normal">
                  <tr>
                    <th scope="col" className="px-4 py-5 font-medium sm:pl-6">
                      Mes
                    </th>
                    <th scope="col" className="px-3 py-5 font-medium">
                      Fecha Inicio
                    </th>
                    <th scope="col" className="px-3 py-5 font-medium">
                      Fecha Fin
                    </th>
                    <th scope="col" className="px-3 py-5 font-medium">
                      Estado
                    </th>
                    <th scope="col" className="px-3 py-5 font-medium">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {cycles.map((cycle) => (
                    <tr key={cycle.id} className="w-full border-b py-3 text-sm last-of-type:border-none hover:bg-gray-50">
                      <td className="whitespace-nowrap px-3 py-3">
                        {monthNames[cycle.month - 1]}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        {cycle.startDate ? formatDateToLocal(cycle.startDate.toISOString()) : 'No definido'}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        {cycle.endDate ? formatDateToLocal(cycle.endDate.toISOString()) : 'No definido'}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                          cycle.status === CycleStatus.ACTIVE
                            ? 'bg-green-100 text-green-700'
                            : cycle.status === CycleStatus.PENDING
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {cycle.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap py-3 pl-3 pr-3">
                        <div className="flex">
                        <Link
                          href={`/admin/cycles/${cycle.id}/edit`}
                          className="rounded-md border p-2 hover:bg-gray-100"
                        >
                          <PencilIcon className="w-5" />
                        </Link>
                        {cycle.status === CycleStatus.BILLED && (
                            <Link
                              href={`/admin/invoices/print/${cycle.id}`}
                              className="rounded-md border p-2 hover:bg-gray-100"
                            >
                              <PrinterIcon className="w-5" />
                            </Link>
                          )}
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