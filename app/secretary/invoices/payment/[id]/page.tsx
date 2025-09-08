import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole, InvoiceStatus } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import PaymentForm from '@/app/ui/secretary/invoices/payment-form';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Registrar Pago',
};

export default async function PaymentPage({ params }: { params: { id: string } }) {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.SECRETARY) {
    redirect('/login');
  }

  // Obtener la factura seleccionada
  const selectedInvoice = await prisma.invoice.findUnique({
    where: {
      id: parseInt(params.id),
      status: InvoiceStatus.PENDING,
    },
    include: {
      meter: {
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              ci: true,
            },
          },
        }
      },
    },
  });

  if (!selectedInvoice) {
    notFound();
  }

  // Obtener todas las facturas pendientes anteriores a la seleccionada
  const previousInvoices = await prisma.invoice.findMany({
    where: {
      meterId: selectedInvoice.meterId,
      status: InvoiceStatus.PENDING,
      issueDate: {
        lt: selectedInvoice.issueDate,
      },
    },
    orderBy: {
      issueDate: 'asc',
    },
  });

  return (
    <main>
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Facturas', href: '/secretary/invoices' },
          {
            label: 'Registrar Pago',
            href: `/secretary/invoices/payment/${params.id}`,
            active: true,
          },
        ]}
      />
      <PaymentForm 
        invoice={selectedInvoice}
        previousInvoices={previousInvoices}
      />
    </main>
  );
}