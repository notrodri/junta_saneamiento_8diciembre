import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole, InvoiceStatus } from '@prisma/client';
import { redirect } from 'next/navigation';
import { Metadata } from 'next';
import { lusitana } from '@/app/ui/fonts';
import FinancialDashboard from '@/app/ui/accountant/financial/financial-dashboard';
import YearSelector from '@/app/ui/accountant/financial/year-selector';


export const metadata: Metadata = {
  title: 'Resumen Financiero',
};

async function getAvailableYears() {
  // Obtener años únicos de los pagos registrados
  const payments = await prisma.invoiceDetail.findMany({
    select: {
      paymentDate: true,
    },
    distinct: ['paymentDate'],
    orderBy: {
      paymentDate: 'asc',
    },
  });

  const years = payments.map(payment => payment.paymentDate.getFullYear());
  return [...new Set(years)].sort();
}

async function getFinancialData(year: number) {
  try {
    // Obtener todos los pagos realizados
    const paymentsData = await prisma.invoiceDetail.findMany({
      where: {
        paymentDate: {
          gte: new Date(year, 0, 1),
          lt: new Date(year + 1, 0, 1),
        },
      },
      include: {
        invoice: {
          include: {
            meter: {
              include: {
                category: true
              }
            }
          }
        }
      }
    });

    // Obtener todas las facturas pendientes
    const pendingInvoices = await prisma.invoice.findMany({
      where: {
        status: InvoiceStatus.PENDING,
        issueDate: {
          gte: new Date(year, 0, 1),
          lt: new Date(year + 1, 0, 1),
        }
      },
      include: {
        meter: {
          include: {
            category: true
          }
        }
      }
    });

    // Calcular ingresos totales
    const totalIncome = paymentsData.reduce((sum, payment) => sum + payment.paidAmount, 0);

    // Calcular monto total pendiente
    const totalPending = pendingInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);

    // Calcular tasa de morosidad
    const totalInvoices = await prisma.invoice.count();
    const overdueInvoices = await prisma.invoice.count({
      where: {
        status: InvoiceStatus.PENDING,
        dueDate: {
          lt: new Date()
        }
      }
    });
    const delinquencyRate = (overdueInvoices / totalInvoices) * 100;

    // Preparar datos mensuales
    const monthlyIncomes = await prisma.invoiceDetail.groupBy({
      by: ['paymentDate'],
      where: {
        paymentDate: {
          gte: new Date(year, 0, 1),
          lt: new Date(year + 1, 0, 1),
        }
      },
      _sum: {
        paidAmount: true
      }
    });
    
    // Inicializar array con 12 meses en 0
    const monthlyData = Array.from({ length: 12 }, (_, i) => ({
      month: new Date(year, i, 1).toLocaleString('es-PY', { month: 'short' }),
      income: 0
    }));
    
    // Llenar con los datos reales
    monthlyIncomes.forEach((record) => {
      const month = record.paymentDate.getMonth();
      monthlyData[month].income = record._sum.paidAmount || 0;
    });

    // Preparar datos por categoría
    const categories = await prisma.meterCategory.findMany();
    const categoryData = await Promise.all(
      categories.map(async (category) => {
        // Obtener monto pagado para el año seleccionado
        const paidAmount = await prisma.invoiceDetail.aggregate({
          where: {
            paymentDate: {
              gte: new Date(year, 0, 1),
              lt: new Date(year + 1, 0, 1)
            },
            invoice: {
              meter: {
                categoryId: category.id
              }
            }
          },
          _sum: {
            paidAmount: true
          }
        });
    
        // Obtener monto pendiente para el año seleccionado
        const pendingAmount = await prisma.invoice.aggregate({
          where: {
            status: InvoiceStatus.PENDING,
            issueDate: {
              gte: new Date(year, 0, 1),
              lt: new Date(year + 1, 0, 1)
            },
            meter: {
              categoryId: category.id
            }
          },
          _sum: {
            totalAmount: true
          }
        });
    
        return {
          name: category.name,
          amount: paidAmount._sum.paidAmount || 0,
          pending: pendingAmount._sum.totalAmount || 0
        };
      })
    );

    return {
      summaryData: {
        totalIncome,
        totalPending,
        delinquencyRate
      },
      monthlyData,
      categoryData
    };
  } catch (error) {
    console.error('Error al obtener datos financieros:', error);
    throw error;
  }
}

export default async function FinancialPage({
  searchParams,
}: {
  searchParams?: {
    year?: string;
  };
}) {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.ACCOUNTANT) {
    redirect('/login');
  }

  const availableYears = await getAvailableYears();
  const selectedYear = searchParams?.year 
    ? parseInt(searchParams.year) 
    : Math.max(...availableYears);

  const financialData = await getFinancialData(selectedYear);

  return (
    <main className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className={`${lusitana.className} text-2xl`}>
          Resumen Financiero
        </h1>
        <YearSelector 
          selectedYear={selectedYear} 
          availableYears={availableYears}
        />
      </div>
      <FinancialDashboard {...financialData} />
    </main>
  );
}