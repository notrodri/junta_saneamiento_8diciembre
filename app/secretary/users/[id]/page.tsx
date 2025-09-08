import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import { Button } from '@/app/ui/button';
import Link from 'next/link';
import { PencilIcon } from '@heroicons/react/24/outline';
import { formatDateToLocal } from '@/app/lib/utils';
import { Metadata } from 'next';
import { UpdateUserButton, BackToUsers } from '@/app/ui/secretary/users/buttons';

export const metadata: Metadata = {
  title: 'Detalles de Usuario',
};

export default async function UserDetailsPage({ params }: { params: { id: string } }) {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.SECRETARY) {
    redirect('/login');
  }

  // Trae detalle de usuarios incluyendo sus medidores
  const user = await prisma.user.findUnique({
    where: {
      id: parseInt(params.id),
    },
    include: {
      meters: {
        include: {
          category: true,
        },
      },
    },
  });

  if (!user || (user.role !== UserRole.CLIENT && user.role !== UserRole.PLUMBER)) {
    notFound();
}

  return (
    <main className="w-full">
      <div className="flex w-full items-center justify-between">
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Usuarios', href: '/secretary/users' },
          {
            label: 'Detalles de Usuario',
            href: `/secretary/users/${params.id}`,
            active: true,
          },
        ]}
      />
      <div className="flex justify-between items-center mb-6 gap-2">
      <UpdateUserButton id={params.id.toString()}/>
      <BackToUsers />
      </div>

      </div>
      <div className="mt-6 bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Información Personal */}
          <section className="bg-gray-50 p-4 rounded-lg">
            <h2 className="text-lg font-semibold mb-4">Información Personal</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-500">Cédula</label>
                <p className="text-gray-900">{user.ci}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Nombre Completo</label>
                <p className="text-gray-900">{`${user.firstName} ${user.lastName}`}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Email</label>
                <p className="text-gray-900">{user.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Teléfono</label>
                <p className="text-gray-900">{user.phone || 'No especificado'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Dirección</label>
                <p className="text-gray-900">{user.address || 'No especificada'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Rol</label>
                <p className="text-gray-900">
                  <span className={`px-2 py-1 rounded-full text-sm font-medium ${
                    user.role === UserRole.CLIENT
                      ? 'bg-green-100 text-green-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {user.role === UserRole.CLIENT ? 'Cliente' : 'Plomero'}
                  </span>
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Fecha de Registro</label>
                <p className="text-gray-900">{formatDateToLocal(user.registeredAt.toISOString())}</p>
              </div>
            </div>
          </section>

          {/* Medidores */}
          <section className="bg-gray-50 p-4 rounded-lg">
            <h2 className="text-lg font-semibold mb-4">Medidores Asignados</h2>
            {user.meters.length > 0 ? (
              <div className="space-y-4">
                {user.meters.map((meter) => (
                  <div key={meter.id} className="border-b pb-4 last:border-b-0">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Número</label>
                        <p className="text-gray-900">{meter.number}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Estado</label>
                        <p className="text-gray-900">{meter.status}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Categoría</label>
                        <p className="text-gray-900">{meter.category.name}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Ubicación</label>
                        <p className="text-gray-900">{meter.location}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 italic">No hay medidores asignados</p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}