
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import {
  CycleStatus,
  InvoiceStatus,
  MeterStatus,
  ReadingStatus,
  UserRole,
  WarningStatus,
} from "@prisma/client";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== UserRole.ADMIN) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const cycleId = parseInt(params.id);

    const cycle = await prisma.cycle.findUnique({
      where: {
        id: cycleId,
        status: CycleStatus.ACTIVE,
      },
      include: {
        readings: true,
      },
    });

    if (!cycle) {
      return NextResponse.json(
        { error: "Ciclo no encontrado o no activo" },
        { status: 404 }
      );
    }

    const [erssanConfig, ivaConfig, penaltyConfig] = await Promise.all([
      prisma.systemConfig.findUnique({
        where: { key: "ERSSAN_FEE_PERCENTAGE" },
      }),
      prisma.systemConfig.findUnique({
        where: { key: "IVA_PERCENTAGE" },
      }),
      prisma.systemConfig.findUnique({
        where: { key: "LATE_PAYMENT_PERCENTAGE" },
      }),
    ]);

    if (!erssanConfig || !ivaConfig || !penaltyConfig) {
      return NextResponse.json(
        { error: "Configuración del sistema no encontrada" },
        { status: 500 }
      );
    }

    await prisma.$transaction(
      async (tx) => {
        // Trae las lecturas verificadas con sus categorias y facturas pendientes
        const verifiedReadings = await tx.reading.findMany({
          where: {
            cycleId: parseInt(params.id),
            status: ReadingStatus.VERIFIED,
            invoiceId: null,
          },
          include: {
            meter: {
              include: {
                category: true,
                invoices: {
                  where: {
                    status: InvoiceStatus.PENDING,
                  },
                  select: {
                    totalAmount: true,
                  },
                  orderBy: {
                    issueDate: 'asc',
                  },
                },
              },
            },
          },
        });

        // Crea facturas para cada lectura
        await Promise.all(
          verifiedReadings.map(async (reading) => {
            if (!reading.consumption) return;

            // Calcula la deuda anterior y determina el warning status
            const pendingInvoices = reading.meter.invoices;
            const previousDebt = pendingInvoices.reduce(
              (sum, invoice) => sum + invoice.totalAmount,
              0
            );
            
            let warningStatus: WarningStatus = WarningStatus.NORMAL;
            let penaltyAmount = 0;

            // Calcular el monto de mora y coloca el warning status dependiendo de las facturas pendientes
            if (pendingInvoices.length >= 1) {
              if (previousDebt > 0) {
                penaltyAmount = Math.round((previousDebt * Number(penaltyConfig.value)) / 100);
              }

              if (pendingInvoices.length === 1) {
                warningStatus = WarningStatus.LAST_WARNING;
              } else if (pendingInvoices.length >= 2) {
                warningStatus = WarningStatus.DISCONNECTION;
              }
            }

            // Calcula el monto base
            let amount;
            if (reading.consumption <= reading.meter.category.minimumConsumption) {
              amount = reading.meter.category.minimumRate;
            } else {
              const additionalConsumption = 
                reading.consumption - reading.meter.category.minimumConsumption;
              amount = reading.meter.category.minimumRate +
                (additionalConsumption * reading.meter.category.additionalRate);
            }

            // Calcula el iva y el monto erssan
            const erssanFee = Math.round((amount * Number(erssanConfig.value)) / 100);
            const ivaAmount = Math.round((amount * Number(ivaConfig.value)) / 100);
            // Calcula el monto total incluyendo la mora si corresponde
            let totalAmount = amount + erssanFee + ivaAmount;
            if (penaltyAmount > 0) {
              totalAmount += penaltyAmount;
            }

            // Crea la factura
            const invoice = await tx.invoice.create({
              data: {
                meterId: reading.meterId,
                status: InvoiceStatus.PENDING,
                issueDate: new Date(),
                dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
                amount: amount,
                erssanFee: erssanFee,
                ivaAmount: ivaAmount,
                totalAmount: totalAmount,
                previousDebt: previousDebt,
                penaltyAmount: penaltyAmount,
                warningStatus: warningStatus,
              },
            });

            // Actualia la lectura
            await tx.reading.update({
              where: { id: reading.id },
              data: {
                invoiceId: invoice.id,
                status: ReadingStatus.BILLED,
              },
            });
          })
        );

        // Verifica si todos los medidores activos tienen facturas, y modifica el ciclo a BILLED
        const activeMetersCount = await tx.meter.count({
          where: {
            status: MeterStatus.ACTIVE,
          },
        });

        const billedReadingsCount = await tx.reading.count({
          where: {
            cycleId: parseInt(params.id),
            status: ReadingStatus.BILLED,
          },
        });

        if (activeMetersCount === billedReadingsCount) {
          await tx.cycle.update({
            where: { id: parseInt(params.id) },
            data: { status: CycleStatus.BILLED },
          });
        }
      },
      {
        timeout: 30000,
        maxWait: 35000,
      }
    );

    return NextResponse.json({
      success: true,
      message: "Facturas generadas correctamente",
    });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Error al generar las facturas" },
      { status: 500 }
    );
  }
}