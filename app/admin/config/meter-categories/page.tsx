import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole } from '@prisma/client';
import { redirect } from 'next/navigation';
import { Metadata } from 'next';
import { lusitana } from '@/app/ui/fonts';
import Link from 'next/link';
import { PencilIcon, PlusIcon } from '@heroicons/react/24/outline';

export const metadata: Metadata = {
  title: 'Categorías de Medidores',
};

export default async function MeterCategoriesPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.ADMIN) {
    redirect('/login');
  }

  const categories = await prisma.meterCategory.findMany({
    orderBy: {
      id: 'asc',
    },
  });

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className={`${lusitana.className} text-2xl`}>
          Categorías de Medidores
        </h1>        
      </div>

      <div className="mt-6 flow-root">
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full align-middle">
            <div className="rounded-lg bg-gray-50 p-2 md:pt-0">
              <table className="min-w-full text-gray-900">
                <thead className="rounded-lg text-left text-sm font-normal">
                  <tr>
                    <th scope="col" className="px-4 py-5 font-medium sm:pl-6">
                      ID
                    </th>
                    <th scope="col" className="px-3 py-5 font-medium">
                      Nombre
                    </th>
                    <th scope="col" className="px-3 py-5 font-medium">
                      Descripción
                    </th>
                    <th scope="col" className="px-3 py-5 font-medium">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {categories.map((category) => (
                    <tr
                      key={category.id}
                      className="w-full border-b py-3 text-sm last-of-type:border-none hover:bg-gray-50"
                    >
                      <td className="whitespace-nowrap px-3 py-3">
                        {category.id}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        {category.name}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        {category.description || '—'}
                      </td>
                      <td className="whitespace-nowrap py-3 pl-3 pr-3">
                      <div className="flex">
                        <Link
                          href={`/admin/config/meter-categories/${category.id}/edit`}
                          className="rounded-md border p-2 hover:bg-gray-100"
                        >
                          <PencilIcon className="w-5" />
                        </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {categories.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center text-gray-500 py-6 italic"
                      >
                        No hay categorías registradas
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
