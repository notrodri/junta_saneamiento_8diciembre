import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import { UserRole, InvoiceStatus } from "@prisma/client";
import { redirect } from "next/navigation";
import { formatCurrency, formatDateToLocal } from "@/app/lib/utils";
import { Metadata } from "next";
import { lusitana } from "@/app/ui/fonts";
import DownloadCSVButton from "@/app/ui/client/payments/download-button";

export const metadata: Metadata = {
  title: "Historial de Pagos",
};

const monthNames = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

async function getPaymentHistory(userId: string) {
    // Calcular la fecha de hace 12 meses
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
  
    return await prisma.invoice.findMany({
      where: {
        meter: {
          userId: parseInt(userId),
        },
        status: InvoiceStatus.PAID,
        issueDate: {
          gte: twelveMonthsAgo
        }
      },
      include: {
        meter: {
          select: {
            number: true,
            category: {
              select: {
                name: true,
              },
            },
          },
        },
        invoiceDetails: {
          orderBy: {
            paymentDate: 'desc',
          },
        },
        readings: {
          include: {
            cycle: true,
          },
        },
      },
      orderBy: {
        issueDate: 'desc',
      },
    });
  }

export default async function PaymentsPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.CLIENT) {
    redirect("/login");
  }

  const invoices = await getPaymentHistory(session.user.id);

  // Preparar datos para el CSV
  const paymentsForCSV = invoices.flatMap(invoice => 
    invoice.invoiceDetails.map(detail => ({
      period: invoice.readings[0]?.cycle 
        ? `${monthNames[invoice.readings[0].cycle.month - 1]} ${invoice.readings[0].cycle.year}`
        : 'N/A',
      meterNumber: invoice.meter.number || 'Sin número',
      category: invoice.meter.category.name,
      paymentDate: formatDateToLocal(detail.paymentDate),
      receiptNumber: detail.receiptNumber || 'N/A',
      method: detail.paymentMethod || 'No especificado',
      amount: detail.paidAmount
    }))
  );

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className={`${lusitana.className} text-2xl font-bold`}>
          Historial de Pagos
        </h1>
        <DownloadCSVButton payments={paymentsForCSV} />
      </div>

      <p className="text-sm text-gray-500 mb-4">
        Mostrando los últimos 12 meses de pagos
      </p>
      {/* Vista móvil */}
      <div className="md:hidden space-y-4">
        {invoices.map((invoice) => (
          <div
            key={invoice.id}
            className="bg-white rounded-lg border border-gray-200 shadow-sm p-4"
          >
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium">
                    {invoice.readings[0]?.cycle && 
                      `${monthNames[invoice.readings[0].cycle.month - 1]} ${invoice.readings[0].cycle.year}`}
                  </p>
                  <p className="text-sm text-gray-500">
                    Medidor: {invoice.meter.number || 'Sin número'}
                  </p>
                </div>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                  Pagado
                </span>
              </div>
              
              {invoice.invoiceDetails.map((detail, index) => (
                <div key={detail.id} className="border-t pt-2">
                  <p className="text-sm text-gray-600">
                    Recibo: {detail.receiptNumber || 'N/A'}
                  </p>
                  <p className="font-medium">
                    {formatCurrency(detail.paidAmount)}
                  </p>
                  <p className="text-sm text-gray-500">
                    {formatDateToLocal(detail.paymentDate)}
                  </p>
                  <p className="text-sm text-gray-500">
                    Método: {detail.paymentMethod || 'No especificado'}
                  </p>
                  {detail.note && (
                    <p className="text-sm text-gray-500 mt-1">
                      Nota: {detail.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        
        {invoices.length === 0 && (
          <p className="text-center text-gray-500 py-8">
            No hay pagos registrados
          </p>
        )}
      </div>

      {/* Vista de escritorio */}
      <div className="hidden md:block">
        <div className="rounded-lg bg-white shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Periodo
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Medidor
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha de Pago
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Recibo
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Método
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Monto
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {invoices.map((invoice) => (
                invoice.invoiceDetails.map((detail, detailIndex) => (
                  <tr key={`${invoice.id}-${detail.id}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {invoice.readings[0]?.cycle && 
                        `${monthNames[invoice.readings[0].cycle.month - 1]} ${invoice.readings[0].cycle.year}`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <p>{invoice.meter.number || 'Sin número'}</p>
                        <p className="text-sm text-gray-500">{invoice.meter.category.name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {formatDateToLocal(detail.paymentDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {detail.receiptNumber || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {detail.paymentMethod || 'No especificado'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                      {formatCurrency(detail.paidAmount)}
                    </td>
                  </tr>
                ))
              ))}
              
              {invoices.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                    No hay pagos registrados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}