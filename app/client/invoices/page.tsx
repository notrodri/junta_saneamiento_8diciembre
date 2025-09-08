import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import { UserRole, InvoiceStatus, WarningStatus } from "@prisma/client";
import { redirect } from "next/navigation";
import { formatCurrency, formatDateToLocal } from "@/app/lib/utils";
import { Metadata } from "next";
import { lusitana } from "@/app/ui/fonts";
import Link from "next/link";
import { EyeIcon } from "@heroicons/react/24/outline";

export const metadata: Metadata = {
  title: "Mis Facturas",
};

const monthNames = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

async function getClientInvoices(userId: string) {
  return await prisma.invoice.findMany({
    where: {
      meter: {
        userId: parseInt(userId),
      },
    },
    include: {
      meter: {
        select: {
          id: true,
          number: true,
          location: true,
          category: {
            select: {
              name: true,
            },
          },
        },
      },
      readings: {
        select: {
          cycle: {
            select: {
              month: true,
              year: true,
            },
          },
        },
      },
    },
    orderBy: {
      issueDate: "desc",
    },
  });
}

async function getLatestInvoicesPerMeter(userId: string) {
  // Trae los medidores del usuario
  const meters = await prisma.meter.findMany({
    where: {
      userId: parseInt(userId),
    },
    include: {
      category: true,
    },
  });

  // A cada medidor, se trae la última factura pendiente
  const latestInvoices = await Promise.all(
    meters.map(async (meter) => {
      const invoice = await prisma.invoice.findFirst({
        where: {
          meterId: meter.id,
          status: InvoiceStatus.PENDING,
        },
        include: {
          readings: {
            select: {
              cycle: {
                select: {
                  month: true,
                  year: true,
                },
              },
            },
          },
        },
        orderBy: {
          issueDate: "desc",
        },
      });

      return {
        meter,
        latestInvoice: invoice,
      };
    })
  );

  return latestInvoices.filter(item => item.latestInvoice !== null);
}

export default async function InvoicesPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.CLIENT) {
    redirect("/login");
  }

  const [invoices, latestInvoicesPerMeter] = await Promise.all([
    getClientInvoices(session.user.id),
    getLatestInvoicesPerMeter(session.user.id),
  ]);

  return (
    <div className="w-full">
      <h1 className="text-2xl font-bold">
        Mis Facturas
      </h1>

      {/* Resumen de últimas facturas por medidor */}
      <div className="md:hidden">
        {latestInvoicesPerMeter.map(({ meter, latestInvoice }) => (
          latestInvoice && (
            <div
              key={meter.id}
              className="mb-2 w-full rounded-lg border border-gray-200 bg-white p-4 shadow hover:shadow-md transition-shadow duration-200"
            >
              <div className="flex items-center justify-between border-b pb-4">
                <div>
                  <div className="mb-2">
                    <p className="font-medium">Medidor: {meter.number || 'Sin número'}</p>
                    <p className="text-sm text-gray-500">
                      {meter.category.name} - {meter.location}
                    </p>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-lg font-semibold">
                      {formatCurrency(latestInvoice.totalAmount)}
                    </span>
                    <span className="text-sm text-gray-500">
                      Vence: {formatDateToLocal(latestInvoice.dueDate)}
                    </span>
                  </div>
                </div>
                <WarningStatusBadge status={latestInvoice.warningStatus} />
              </div>
            </div>
          )
        ))}
      </div>

      {/* Vista de escritorio para últimas facturas */}
      <div className="mb-8 hidden md:grid gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
  {latestInvoicesPerMeter.map(({ meter, latestInvoice }) => (
    latestInvoice && (
      <div key={meter.id} className="rounded-xl bg-gray-50 p-4 shadow-sm">
        <div className="space-y-2">
          <div>
            <h3 className="font-medium">Medidor: {meter.number || 'Sin número'}</h3>
            <p className="text-sm text-gray-500">{meter.category.name}</p>
            <p className="text-sm text-gray-500">{meter.location}</p>
          </div>
          <p className="text-2xl font-semibold">
            {formatCurrency(latestInvoice.totalAmount)}
          </p>
          <div className="text-sm text-gray-500">
            {latestInvoice.readings[0]?.cycle && 
              `${monthNames[latestInvoice.readings[0].cycle.month - 1]} ${latestInvoice.readings[0].cycle.year}`
            }
          </div>
          <p className="text-sm text-gray-500">
            Vence el {formatDateToLocal(latestInvoice.dueDate)}
          </p>
          <div className="pt-1">
            <WarningStatusBadge status={latestInvoice.warningStatus} />
          </div>
        </div>
      </div>
    )
  ))}
</div>

      {/* Tabla de Facturas */}
      <div className="mt-6 bg-white rounded-lg shadow">
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full align-middle">
            <div className="overflow-hidden">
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
                      Ubicación
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Monto
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Advertencia
                    </th>
                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {invoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-gray-100">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {invoice.readings[0]?.cycle && (
                          <span className="font-medium">
                            {`${monthNames[invoice.readings[0].cycle.month - 1]} ${invoice.readings[0].cycle.year}`}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {invoice.meter.number || "Sin número"}
                        <span className="block text-xs text-gray-500">
                          {invoice.meter.category.name}
                        </span>
                      </td>
                      <td className="px-6 py-4">{invoice.meter.location}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {formatCurrency(invoice.totalAmount+invoice.previousDebt)}
                        {invoice.previousDebt > 0 && (
                          <span className="block text-xs text-red-500">
                            Incluye deuda: {formatCurrency(invoice.previousDebt)}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs ${
                            invoice.status === InvoiceStatus.PENDING
                              ? "bg-yellow-100 text-yellow-700"
                              : invoice.status === InvoiceStatus.PAID
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {invoice.status === InvoiceStatus.PENDING
                            ? "Pendiente"
                            : invoice.status === InvoiceStatus.PAID
                            ? "Pagada"
                            : invoice.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <WarningStatusBadge status={invoice.warningStatus} />
                      </td>
                      <td className=" py-3 pl-3 pr-3">
                      <div className="flex justify-center gap-3">
                        <Link
                          href={`/client/invoices/${invoice.id}`}
                          className="rounded-md border p-2 hover:bg-gray-100"
                        >
                          <EyeIcon className="w-5" />
                        </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {invoices.length === 0 && (
                <div className="text-center py-10">
                  <p className="text-gray-500">No hay facturas registradas</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WarningStatusBadge({ status }: { status: WarningStatus }) {
  const styles = {
    [WarningStatus.NORMAL]: "bg-green-100 text-green-800",
    [WarningStatus.LAST_WARNING]: "bg-yellow-100 text-yellow-800",
    [WarningStatus.DISCONNECTION]: "bg-red-100 text-red-800",
  };

  const labels = {
    [WarningStatus.NORMAL]: "Normal",
    [WarningStatus.LAST_WARNING]: "Último Aviso",
    [WarningStatus.DISCONNECTION]: "Desconexión",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}