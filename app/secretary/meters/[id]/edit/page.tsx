import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole, InvoiceStatus } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import EditMeterForm from '@/app/ui/secretary/meters/edit-form';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Editar Medidor',
};

const fetchMeterWithPendingInvoices = async (id: string) => {
  return await prisma.meter.findUnique({
    where: {
      id: parseInt(id),
    },
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
          ci: true,
        }
      },
      category: true,
      invoices: {
        where: {
          status: InvoiceStatus.PENDING
        }
      }
    }
  });
};

export default async function EditMeterPage({ params }: { params: { id: string } }) {
  const session = await auth();

  // Verificar que el usuario sea secretario
  if (!session?.user || session.user.role !== UserRole.SECRETARY) {
    redirect('/login');
  }

  // Obtener el medidor y sus facturas pendientes
  const meter = await fetchMeterWithPendingInvoices(params.id);

  if (!meter) {
    notFound();
  }

  // Obtener todas las categorías de medidor disponibles
  const categories = await prisma.meterCategory.findMany({
    orderBy: {
      name: 'asc'
    }
  });

  const hasPendingInvoices = meter.invoices.length > 0;

  return (
    <main className="w-full">
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Medidores', href: '/secretary/meters' },
          {
            label: 'Editar Medidor',
            href: `/secretary/meters/${params.id}/edit`,
            active: true,
          },
        ]}
      />

      <EditMeterForm 
        meter={meter}
        categories={categories}
        hasPendingInvoices={hasPendingInvoices}
      />
    </main>
  );
}