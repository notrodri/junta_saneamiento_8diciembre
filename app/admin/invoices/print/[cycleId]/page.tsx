import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import { UserRole, CycleStatus, MeterStatus } from "@prisma/client";
import { notFound, redirect } from "next/navigation";
import { formatCurrency, numberToWordsGuarani } from "@/app/lib/utils";
import { Metadata } from "next";
import { lusitana } from "@/app/ui/fonts";
import PrintButton from "@/app/ui/admin/invoices/print-all-button";

export const metadata: Metadata = {
  title: "Imprimir Comprobantes del Ciclo",
};

const monthNames = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

async function getCycleInvoices(cycleId: string) {
  const invoices = await prisma.invoice.findMany({
    where: {
      readings: {
        some: {
          cycleId: parseInt(cycleId),
        },
      },
      meter: {
        status: MeterStatus.ACTIVE,
      },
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
          paymentDate: "desc",
        },
        take: 1,
      },
    },
    orderBy: [
      {
        meter: {
          user: {
            lastName: "asc",
          },
        },
      },
      {
        meter: {
          user: {
            firstName: "asc",
          },
        },
      },
    ],
  });

  return invoices;
}

export default async function PrintAllInvoicesPage({
  params,
}: {
  params: { cycleId: string };
}) {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.ADMIN) {
    redirect("/login");
  }

  const cycle = await prisma.cycle.findUnique({
    where: {
      id: parseInt(params.cycleId),
      status: CycleStatus.BILLED,
    },
  });

  if (!cycle) {
    notFound();
  }

  const invoices = await getCycleInvoices(params.cycleId);

  return (
    <div className="p-4">
      <div className="print:hidden flex justify-between items-center mb-4">
        <h1 className={`${lusitana.className} text-xl md:text-2xl`}>
          Comprobantes del Ciclo: {monthNames[cycle.month - 1]} {cycle.year}
        </h1>
        <PrintButton />
      </div>

      {invoices.map((invoice, index) => (
        <div
          key={invoice.id}
          className={`bg-white p-8 mb-8 print:mb-0 ${
            index !== invoices.length - 1 ? "print:break-after-page" : ""
          }`}
        >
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
              <p>
                <strong>Fecha de Emisión:</strong>{" "}
                {new Date(invoice.issueDate).toLocaleDateString()}
              </p>
              <p>
                <strong>Cliente:</strong> {invoice.meter.user.firstName}{" "}
                {invoice.meter.user.lastName}
              </p>
              <p>
                <strong>CI:</strong> {invoice.meter.user.ci}
              </p>
              <p>
                <strong>Dirección:</strong> {invoice.meter.location}
              </p>
              <p>
                <strong>Medidor Nº:</strong>{" "}
                {invoice.meter.number || "Sin número"}
              </p>
            </div>
            <div>
              <p>
                <strong>Periodo:</strong> {monthNames[cycle.month - 1]}{" "}
                {cycle.year}
              </p>
              <p>
                <strong>Vencimiento:</strong>{" "}
                {new Date(invoice.dueDate).toLocaleDateString()}
              </p>
              <p>
                <strong>Último Pago:</strong>{" "}
                {invoice.invoiceDetails[0]
                  ? `${formatCurrency(
                      invoice.invoiceDetails[0].paidAmount
                    )} (${new Date(
                      invoice.invoiceDetails[0].paymentDate
                    ).toLocaleDateString()})`
                  : "Sin pagos registrados"}
              </p>
              <p>
                <strong>Categoría:</strong> {invoice.meter.category.name}
              </p>
            </div>
          </div>

          {/* Información de Consumo */}
          <div className="mb-6">
            <h3 className="font-bold mb-2 border-b">Información de Consumo</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p>
                  <strong>Lectura Anterior:</strong>{" "}
                  {invoice.readings[0]?.previousReading} m³
                </p>
                <p>
                  <strong>Lectura Actual:</strong>{" "}
                  {invoice.readings[0]?.currentReading} m³
                </p>
              </div>
              <div>
                <p>
                  <strong>Consumo:</strong> {invoice.readings[0]?.consumption}{" "}
                  m³
                </p>
                <p>
                  <strong>Estado:</strong> {invoice.status}
                </p>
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
              {/* Agregar el estado de advertencia */}
              <div className="flex justify-between">
                <span>Estado de Cuenta</span>
                <span>
                  {invoice.warningStatus === "NORMAL"
                    ? "Normal"
                    : invoice.warningStatus === "LAST_WARNING"
                    ? "Último Aviso"
                    : invoice.warningStatus === "DISCONNECTION"
                    ? "Desconexión"
                    : invoice.warningStatus}
                </span>
              </div>
              <div className="flex justify-between font-bold border-t pt-2">
                <span>TOTAL A PAGAR</span>
                <span>{formatCurrency(invoice.totalAmount+invoice.previousDebt)}</span>
              </div>
            </div>
          </div>

          {/* Monto en Letras */}
          <div className="mt-6 text-sm">
            <p>
              <strong>Son Guaraníes:</strong>{" "}
              {numberToWordsGuarani(invoice.totalAmount+invoice.previousDebt)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
