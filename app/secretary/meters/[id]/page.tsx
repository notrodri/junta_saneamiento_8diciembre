import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole, InvoiceStatus } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import { formatDateToLocal } from '@/app/lib/utils';
import { Metadata } from 'next';
import { UpdateMeterButton, BackToMeters } from '@/app/ui/secretary/meters/buttons';

export const metadata: Metadata = {
  title: 'Detalles de Medidor',
};

export default async function MeterDetailsPage({ params }: { params: { id: string } }) {
  const session = await auth();


  if (!session?.user || session.user.role !== UserRole.SECRETARY) {
    redirect('/login');
  }

  // Trae los detalles del medidores, incluyendo la información del usuario, categoría y facturas pendientes.
  const meter = await prisma.meter.findUnique({
    where: {
      id: parseInt(params.id),
    },
    include: {
      user: {
        select: {
          id: true,
          ci: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          address: true,
        }
      },
      category: true,
      invoices: {
        where: {
          status: InvoiceStatus.PENDING
        },
        orderBy: {
          issueDate: 'desc'
        },
        take: 5
      }
    }
  });

  if (!meter) {
    notFound();
  }

  return (
    <main className="w-full">
      <div className="flex w-full items-center justify-between">
        <Breadcrumbs
          breadcrumbs={[
            { label: 'Medidores', href: '/secretary/meters' },
            {
              label: 'Detalles de Medidor',
              href: `/secretary/meters/${params.id}`,
              active: true,
            },
          ]}
        />
        <div className="flex justify-between items-center mb-6 gap-2">
          <UpdateMeterButton id={params.id.toString()}/>
          <BackToMeters />
        </div>
      </div>

      <div className="mt-6 bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Información del Medidor */}
          <section className="bg-gray-50 p-4 rounded-lg">
            <h2 className="text-lg font-semibold mb-4">Información del Medidor</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-500">Número</label>
                <p className="text-gray-900">{meter.number || 'Sin número asignado'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Categoría</label>
                <p className="text-gray-900">{meter.category.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Estado</label>
                <p className="text-gray-900">
                  <span className={`px-2 py-1 rounded-full text-sm font-medium ${
                    meter.status === 'ACTIVE'
                      ? 'bg-green-100 text-green-800'
                      : meter.status === 'MAINTENANCE'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {meter.status}
                  </span>
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Ubicación</label>
                <p className="text-gray-900">{meter.location}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Fecha de Instalación</label>
                <p className="text-gray-900">{formatDateToLocal(meter.installationDate.toISOString())}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Última Lectura</label>
                <p className="text-gray-900">
                  {meter.lastReading ? `${meter.lastReading} m³` : 'Sin lecturas'}
                  {meter.lastReadingDate && ` (${formatDateToLocal(meter.lastReadingDate.toISOString())})`}
                </p>
              </div>
            </div>
          </section>

          {/* Información del Usuario */}
          <section className="bg-gray-50 p-4 rounded-lg">
            <h2 className="text-lg font-semibold mb-4">Información del Usuario</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-500">Nombre Completo</label>
                <p className="text-gray-900">{`${meter.user.firstName} ${meter.user.lastName}`}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">CI</label>
                <p className="text-gray-900">{meter.user.ci}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Email</label>
                <p className="text-gray-900">{meter.user.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Teléfono</label>
                <p className="text-gray-900">{meter.user.phone || 'No especificado'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Dirección</label>
                <p className="text-gray-900">{meter.user.address || 'No especificada'}</p>
              </div>
            </div>
          </section>

          {/* Facturas Pendientes */}
          <section className="bg-gray-50 p-4 rounded-lg md:col-span-2">
            <h2 className="text-lg font-semibold mb-4">Facturas Pendientes</h2>
            {meter.invoices.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fecha de Emisión
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fecha de Vencimiento
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Monto Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {meter.invoices.map((invoice) => (
                      <tr key={invoice.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {formatDateToLocal(invoice.issueDate.toISOString())}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {formatDateToLocal(invoice.dueDate.toISOString())}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {`Gs. ${invoice.totalAmount.toLocaleString()}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 italic">No hay facturas pendientes</p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}