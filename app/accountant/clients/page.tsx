import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole, MeterStatus } from '@prisma/client';
import { redirect } from 'next/navigation';
import { Metadata } from 'next';
import { lusitana } from '@/app/ui/fonts';
import ClientsDashboard from '@/app/ui/accountant/clients/clients-dashboard';

export const metadata: Metadata = {
  title: 'Resumen de Clientes',
};

type YearlyConsumptionData = {
  year: number;
  totalConsumption: number;
  averageConsumption: number;
}

type ClientsData = {
  totalClients: number;
  activeMeters: number;
  inactiveMeters: number;
  yearlyConsumption: YearlyConsumptionData[];
  monthlyConsumption: {
    month: number;
    averageConsumption: number;
  }[];
}

async function getClientsData(): Promise<ClientsData> {
  try {
    // Obtener años únicos de los ciclos
    const uniqueYears = await prisma.cycle.findMany({
      select: {
        year: true,
      },
      distinct: ['year'],
      orderBy: {
        year: 'asc',
      },
    });

    // Obtener estadísticas de clientes y medidores
    const [clientCount, activeMeterCount, inactiveMeterCount] = await Promise.all([
      prisma.user.count({
        where: {
          role: UserRole.CLIENT,
          deletedAt: null,
        },
      }),
      prisma.meter.count({
        where: {
          status: MeterStatus.ACTIVE,
          deletedAt: null,
        },
      }),
      prisma.meter.count({
        where: {
          status: MeterStatus.INACTIVE,
          deletedAt: null,
        },
      }),
    ]);

    // Obtener consumo por año
    const yearlyConsumption = await Promise.all(
      uniqueYears.map(async ({ year }) => {
        const readings = await prisma.reading.findMany({
          where: {
            cycle: {
              year: year,
            },
            deletedAt: null,
          },
          select: {
            consumption: true,
          },
        });

        const totalConsumption = readings.reduce(
          (sum, reading) => sum + (reading.consumption || 0),
          0
        );

        

        return {
          year,
          totalConsumption,
          averageConsumption: readings.length > 0 
            ? totalConsumption / readings.length 
            : 0,
        };
      })
    );

    // Modificar la obtención de datos anuales para incluir lecturas mensuales
    const readings = await prisma.reading.findMany({
        where: {
          deletedAt: null,
        },
        select: {
          consumption: true,
          readingDate: true,
          cycle: {
            select: {
              month: true,
              year: true
            }
          }
        },
      });
  
      // Procesar lecturas por mes
      const monthlyData = Array.from({ length: 12 }, (_, monthIndex) => {
        const monthReadings = readings.filter(reading => {
          return reading.cycle.month === (monthIndex + 1);
        });
  
        const totalConsumption = monthReadings.reduce(
          (sum, reading) => sum + (reading.consumption || 0),
          0
        );
  
        return {
          month: monthIndex + 1,
          averageConsumption: monthReadings.length > 0 
            ? totalConsumption / monthReadings.length 
            : 0
        };
      });

    return {
      totalClients: clientCount,
      activeMeters: activeMeterCount,
      inactiveMeters: inactiveMeterCount,
      yearlyConsumption,
      monthlyConsumption: monthlyData
    };
  } catch (error) {
    console.error('Error fetching clients data:', error);
    throw error;
  }
}

export default async function ClientsPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.ACCOUNTANT) {
    redirect('/login');
  }

  const clientsData = await getClientsData();

  return (
    <main className="p-6">
      <h1 className={`${lusitana.className} text-2xl mb-8`}>
        Resumen de Clientes
      </h1>
      <ClientsDashboard data={clientsData} />
    </main>
  );
}