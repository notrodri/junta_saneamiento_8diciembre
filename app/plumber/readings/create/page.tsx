import { Metadata } from "next";
import { auth } from "@/auth";
import { UserRole, ReadingStatus } from "@prisma/client";
import { redirect } from "next/navigation";
import { prisma } from "@/app/lib/prisma";
import { formatDateToLocal } from "@/app/lib/utils";
import ReadingCreateForm from "@/app/ui/plumber/readings/create-form";
import Breadcrumbs from "@/app/ui/components/breadcrumbs";

export const metadata: Metadata = {
  title: "Cargar Lectura",
};

interface PageProps {
  searchParams: {
    meterId?: string;
    cycleId?: string;
  };
}

async function fetchMeterDetails(meterId: string) {
  const meter = await prisma.meter.findUnique({
    where: { id: parseInt(meterId) },
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
          ci: true,
        },
      },
      readings: {
        orderBy: [{ readingDate: 'desc' }],
        take: 1,
      },
    },
  });

  if (!meter) throw new Error('Medidor no encontrado');
  return meter;
}

async function fetchCycleDetails(cycleId: string) {
  const cycle = await prisma.cycle.findUnique({
    where: { id: parseInt(cycleId) },
  });

  if (!cycle) throw new Error('Ciclo no encontrado');
  return cycle;
}

export default async function CreateReadingPage({ searchParams }: PageProps) {
  const session = await auth();

  // Verificar que el usuario sea plomero
  if (!session?.user || session.user.role !== UserRole.PLUMBER) {
    redirect("/login");
  }

  // Verificar que se proporcionaron los parámetros necesarios
  if (!searchParams.meterId || !searchParams.cycleId) {
    redirect("/plumber/readings");
  }

  try {
    // Obtener los detalles del medidor y del ciclo
    const [meter, cycle] = await Promise.all([
      fetchMeterDetails(searchParams.meterId),
      fetchCycleDetails(searchParams.cycleId),
    ]);

    // Obtener la última lectura registrada
    const previousReading = meter.readings[0]?.currentReading || 0;

    return (
      <main className="flex min-h-screen flex-col p-6">
        <Breadcrumbs
          breadcrumbs={[
            { label: 'Lecturas', href: '/plumber/readings' },
            {
              label: 'Cargar Lectura',
              href: `/plumber/readings/create?meterId=${searchParams.meterId}&cycleId=${searchParams.cycleId}`,
              active: true,
            },
          ]}
        />
        <div className="flex h-full flex-col gap-4 md:gap-8">
          {/* Información del Medidor y Cliente */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <h1 className="text-xl font-bold mb-4">Nueva Lectura de Medidor</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h2 className="font-semibold mb-2">Información del Cliente</h2>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Cliente:</span> {meter.user.lastName}, {meter.user.firstName}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">CI:</span> {meter.user.ci}
                </p>
              </div>
              <div>
                <h2 className="font-semibold mb-2">Información del Medidor</h2>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Número:</span> {meter.number || 'Sin número'}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Ubicación:</span> {meter.location}
                </p>
              </div>
            </div>
          </div>

          {/* Formulario de Lectura */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <ReadingCreateForm
              meterId={meter.id}
              cycleId={cycle.id}
              plumberId={parseInt(session.user.id)}
              previousReading={Number(previousReading)}
            />
          </div>
        </div>
      </main>
    );
  } catch (error) {
    console.error('Error loading meter or cycle details:', error);
    redirect('/plumber/readings?error=loading');
  }
}