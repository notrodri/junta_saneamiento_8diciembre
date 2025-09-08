import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole, MeterStatus } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import { formatDateToLocal } from '@/app/lib/utils';
import { Metadata } from 'next';
import { lusitana } from '@/app/ui/fonts';
import { UpdateUserButton, BackToUsers } from '@/app/ui/admin/users/buttons';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Detalles de Usuario',
};

export default async function UserDetailsPage({ params }: { params: { id: string } }) {
  const session = await auth();

  // Verificar que el usuario sea administrador
  if (!session?.user || session.user.role !== UserRole.ADMIN) {
    redirect('/login');
  }

  // Trae los detalles de usuario incluyendo los medidores y su actividad reciente
  const user = await prisma.user.findUnique({
    where: {
      id: parseInt(params.id),
      deletedAt: null,
    },
    include: {
      meters: {
        where: {
          deletedAt: null,
        },
        include: {
          category: true,
          invoices: {
            where: {
              status: 'PENDING'
            },
            take: 5,
            orderBy: {
              issueDate: 'desc'
            }
          }
        }
      },
      userClaims: {
        where: {
          deletedAt: null,
        },
        take: 5,
        orderBy: {
          date: 'desc'
        },
        include: {
          type: true
        }
      }
    }
  });

  if (!user) {
    notFound();
  }

  // Estilos de roles
  const getRoleBadgeStyle = (role: UserRole) => {
    const styles = {
      [UserRole.ADMIN]: "bg-purple-100 text-purple-800",
      [UserRole.SECRETARY]: "bg-blue-100 text-blue-800",
      [UserRole.PLUMBER]: "bg-cyan-100 text-cyan-800",
      [UserRole.CLIENT]: "bg-green-100 text-green-800",
      [UserRole.ACCOUNTANT]: "bg-yellow-100 text-yellow-800",
    };
    return styles[role] || "bg-gray-100 text-gray-800";
  };

  return (
    <main className="w-full">
      <div className="flex w-full items-center justify-between">
        <Breadcrumbs
          breadcrumbs={[
            { label: 'Usuarios', href: '/admin/users' },
            {
              label: 'Detalles de Usuario',
              href: `/admin/users/${params.id}`,
              active: true,
            },
          ]}
        />
        <div className="flex justify-between items-center mb-6 gap-2">
          <UpdateUserButton id={params.id.toString()} />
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
                <label className="block text-sm font-medium text-gray-500">Nombre Completo</label>
                <p className="text-gray-900">{`${user.firstName} ${user.lastName}`}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">CI</label>
                <p className="text-gray-900">{user.ci}</p>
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
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${getRoleBadgeStyle(user.role)}`}>
                  {user.role}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Fecha de Registro</label>
                <p className="text-gray-900">{formatDateToLocal(user.registeredAt.toISOString())}</p>
              </div>
            </div>
          </section>

          {/* Medidores Asociados (solo para clientes) */}
          {user.role === UserRole.CLIENT && (
            <section className="bg-gray-50 p-4 rounded-lg">
              <h2 className="text-lg font-semibold mb-4">Medidores Asociados</h2>
              {user.meters.length > 0 ? (
                <div className="space-y-4">
                  {user.meters.map((meter) => (
                    <div key={meter.id} className="border-b pb-4 last:border-b-0">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-sm font-medium text-gray-500">Número</label>
                          <p className="text-gray-900">{meter.number || 'Sin número'}</p>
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
                        {meter.invoices.length > 0 && (
                          <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-500">
                              Facturas Pendientes
                            </label>
                            <p className="text-red-600">{meter.invoices.length} facturas sin pagar</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 italic">No hay medidores asociados</p>
              )}
            </section>
          )}

          {/* Reclamos Recientes (solo para clientes) */}
          {user.role === UserRole.CLIENT && user.userClaims.length > 0 && (
            <section className="bg-gray-50 p-4 rounded-lg md:col-span-2">
              <h2 className="text-lg font-semibold mb-4">Reclamos Recientes</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fecha
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tipo
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Estado
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Descripción
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {user.userClaims.map((claim) => (
                      <tr key={claim.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDateToLocal(claim.date.toISOString())}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {claim.type.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            claim.status === 'OPEN'
                              ? 'bg-yellow-100 text-yellow-800'
                              : claim.status === 'IN_PROCESS'
                              ? 'bg-blue-100 text-blue-800'
                              : claim.status === 'RESOLVED'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {claim.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {claim.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}