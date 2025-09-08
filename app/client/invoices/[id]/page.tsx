import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import { UserRole } from "@prisma/client";
import { notFound, redirect } from "next/navigation";
import { formatCurrency, numberToWordsGuarani } from "@/app/lib/utils";
import { Metadata } from "next";
import { lusitana } from "@/app/ui/fonts";
import PrintButton from "@/app/ui/client/invoices/print-button";
import Breadcrumbs from "@/app/ui/components/breadcrumbs";
import Link from "next/link";
import { ArrowUturnLeftIcon } from "@heroicons/react/24/outline";

export const metadata: Metadata = {
  title: "Detalle de Factura",
};

const monthNames = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

//Trae la factura con sus detalles
async function getInvoiceDetails(id: string) {
  const invoice = await prisma.invoice.findUnique({
    where: {
      id: parseInt(id),
    },
    include: {
      meter: {
        include: {
          user: true,
          category: true,
        },
      },
      readings: {
        include: {
          cycle: true,
        },
      },
      invoiceDetails: {
        orderBy: {
          paymentDate: 'desc',
        },
        take: 1,
      },
    },
  });

  return invoice;
}

export default async function InvoiceDetailPage({ params }: { params: { id: string } }) {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.CLIENT) {
    redirect("/login");
  }

  const invoice = await getInvoiceDetails(params.id);

  if (!invoice || invoice.meter.userId !== parseInt(session.user.id)) {
    notFound();
  }

  const reading = invoice.readings[0];
  const lastPayment = invoice.invoiceDetails[0];

  return (

    <div className="w-full">
      {/* Breadcrumbs */}
      <div className="print:hidden">
        <Breadcrumbs
          breadcrumbs={[
            { label: 'Facturas', href: '/client/invoices' },
            {
              label: 'Detalle de Factura',
              href: `/client/invoices/${params.id}`,
              active: true,
            },
          ]}
        />
      </div>

   <div className="min-h-screen bg-white p-8 max-w-4xl mx-auto mt-4">
        <div className="print:shadow-none shadow-md border p-8">
        {/* Encabezado */}
        <div className="text-center mb-6">
          <h1 className={`${lusitana.className} text-2xl font-bold`}>
            JUNTA DE SANEAMIENTO
          </h1>
          <h2 className="text-lg">Barrio 8 de Diciembre</h2>
        </div>

        {/* Información de la Factura */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <p><strong>Fecha de Emisión:</strong> {new Date(invoice.issueDate).toLocaleDateString()}</p>
            <p><strong>Cliente:</strong> {invoice.meter.user.firstName} {invoice.meter.user.lastName}</p>
            <p><strong>CI:</strong> {invoice.meter.user.ci}</p>
            <p><strong>Dirección:</strong> {invoice.meter.location}</p>
            <p><strong>Medidor Nº:</strong> {invoice.meter.number || 'Sin número'}</p>
          </div>
          <div>
            <p><strong>Periodo:</strong> {reading && `${monthNames[reading.cycle.month - 1]} ${reading.cycle.year}`}</p>
            <p><strong>Vencimiento:</strong> {new Date(invoice.dueDate).toLocaleDateString()}</p>
            <p><strong>Último Pago:</strong> {lastPayment ? 
              `${formatCurrency(lastPayment.paidAmount)} (${new Date(lastPayment.paymentDate).toLocaleDateString()})` : 
              'Sin pagos registrados'}</p>
            <p><strong>Categoría:</strong> {invoice.meter.category.name}</p>
          </div>
        </div>

        {/* Información de Consumo */}
        <div className="mb-6">
          <h3 className="font-bold mb-2 border-b">Información de Consumo</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p><strong>Lectura Anterior:</strong> {reading?.previousReading} m³</p>
              <p><strong>Lectura Actual:</strong> {reading?.currentReading} m³</p>
            </div>
            <div>
              <p><strong>Consumo:</strong> {reading?.consumption} m³</p>
              <p><strong>Estado:</strong> {invoice.status}</p>
            </div>
          </div>
        </div>

        {/* Detalles de Facturación */}
        <div className="mb-6">
          <h3 className="font-bold mb-2 border-b">Detalles de Facturación</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Cargo Fijo (consumo mínimo)</span>
              <span>{formatCurrency(invoice.amount)}</span>
            </div>
            <div className="flex justify-between">
              <span>ERSSAN (2%)</span>
              <span>{formatCurrency(invoice.erssanFee)}</span>
            </div>
            <div className="flex justify-between">
              <span>IVA (10%)</span>
              <span>{formatCurrency(invoice.ivaAmount)}</span>
            </div>
            {invoice.previousDebt > 0 && (
              <div className="flex justify-between">
                <span>Saldo Anterior</span>
                <span>{formatCurrency(invoice.previousDebt)}</span>
              </div>
            )}
            {invoice.penaltyAmount != null && invoice.penaltyAmount > 0 && (
              <div className="flex justify-between">
                <span>Mora</span>
                <span>{formatCurrency(invoice.penaltyAmount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold border-t pt-2">
              <span>TOTAL A PAGAR</span>
              <span>{formatCurrency(invoice.totalAmount+invoice.previousDebt)}</span>
            </div>
          </div>
        </div>

        {/* Monto en Letras */}
        <div className="mt-6 text-sm">
          <p><strong>Son Guaraníes:</strong> {numberToWordsGuarani(invoice.totalAmount+invoice.previousDebt)}</p>
        </div>

        {/* Botón de Impresión - Solo visible en pantalla */}
        <div className="mt-8 print:hidden flex justify-between">
            <Link
              href="/client/invoices"
              className="flex items-center gap-2 text-gray-600 bg-gray-100 px-4 py-2 rounded-lg hover:bg-gray-200"
            >
              <ArrowUturnLeftIcon className="w-4 h-4" />
              <span>Volver</span>
            </Link>
            <PrintButton />
          </div>
        </div>
      </div>
    </div>
  );
}