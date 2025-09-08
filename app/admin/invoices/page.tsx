import { Metadata } from "next";
import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import { redirect } from "next/navigation";
import { CycleStatus, MeterStatus, ReadingStatus } from "@prisma/client";
import Breadcrumbs from "@/app/ui/components/breadcrumbs";
import { GenerateInvoiceButton } from "@/app/ui/admin/invoices/buttons";
import { lusitana } from "@/app/ui/fonts";

export const metadata: Metadata = {
  title: "Generación de Facturas",
};

async function getCycleWithReadingsAndMeters() {
    const activeCycle = await prisma.cycle.findFirst({
      where: {
        status: CycleStatus.ACTIVE,
      },
      include: {
        readings: {
          select: {
            status: true,
            meter: {
              select: {
                status: true,
              },
            },
          },
        },
      },
      orderBy: [
        { year: 'desc' },
        { month: 'desc' }
      ],
    });
  
    if (!activeCycle) return null;
  
    // Obtener total de medidores activos
    const activeMeters = await prisma.meter.count({
      where: {
        status: MeterStatus.ACTIVE,
      },
    });
  
    const readings = activeCycle.readings;
    
    return {
      cycle: activeCycle,
      stats: {
        totalActiveMeters: activeMeters,
        totalReadings: readings.length,
        pendingReadings: activeMeters - readings.length,
        draftReadings: readings.filter(r => r.status === ReadingStatus.DRAFT).length,
        verifiedReadings: readings.filter(r => r.status === ReadingStatus.VERIFIED).length,
        billedReadings: readings.filter(r => r.status === ReadingStatus.BILLED).length,
      }
    };
  }

export default async function InvoicesGenerationPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  const cycleData = await getCycleWithReadingsAndMeters();

  return (
    <div className="w-full">
      <Breadcrumbs
        breadcrumbs={[
          { label: "Facturas", href: "/admin/invoices", active: true },
        ]}
      />

      <div className="mt-8">
        <h1 className={`${lusitana.className} text-2xl`}>
          Generación de Facturas
        </h1>

        {!cycleData ? (
        <div className="mt-4 rounded-lg bg-yellow-50 p-4">
          <p className="text-yellow-700">
            No hay un ciclo activo actualmente.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold mb-4">
              Ciclo Actual: {cycleData.cycle.month}/{cycleData.cycle.year}
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Medidores Activos</p>
                  <p className="text-2xl font-bold">{cycleData.stats.totalActiveMeters}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Lecturas por Cargar</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {cycleData.stats.pendingReadings}
                  </p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Lecturas en Borrador</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {cycleData.stats.draftReadings}
                  </p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Lecturas Verificadas</p>
                  <p className="text-2xl font-bold text-green-600">
                    {cycleData.stats.verifiedReadings}
                  </p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Lecturas Facturadas</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {cycleData.stats.billedReadings}
                  </p>
                </div>
              </div>

              <div className="flex flex-col space-y-2">
                <GenerateInvoiceButton
                  cycleId={cycleData.cycle.id}
                  disabled={cycleData.stats.verifiedReadings === 0}
                />
                <p className="text-sm text-gray-500">
                  {cycleData.stats.verifiedReadings === 0 
                    ? 'No hay lecturas verificadas para facturar.'
                    : `Se pueden generar facturas para ${cycleData.stats.verifiedReadings} lectura(s) verificada(s).`}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div> </div>
  );
}