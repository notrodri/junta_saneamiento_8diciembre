import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { UserRole, InvoiceStatus, WarningStatus } from '@prisma/client';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== UserRole.SECRETARY) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const formData = await request.formData();
    const paymentMethod = formData.get('paymentMethod') as string;
    const receiptNumber = formData.get('receiptNumber') as string;
    const note = formData.get('note') as string;

    // Obtener la factura seleccionada
    const selectedInvoice = await prisma.invoice.findUnique({
      where: { id: parseInt(params.id) },
      select: {
        id: true,
        meterId: true,
        issueDate: true,
        totalAmount: true,
        status: true,
      },
    });

    if (!selectedInvoice) {
      return NextResponse.json(
        { error: 'Factura no encontrada' },
        { status: 404 }
      );
    }

    if (selectedInvoice.status !== InvoiceStatus.PENDING) {
      return NextResponse.json(
        { error: 'La factura ya no está pendiente de pago' },
        { status: 400 }
      );
    }

    // Iniciar transacción
    await prisma.$transaction(async (tx) => {
      // Obtener todas las facturas pendientes hasta la seleccionada (inclusive)
      const invoicesToPay = await tx.invoice.findMany({
        where: {
          meterId: selectedInvoice.meterId,
          status: InvoiceStatus.PENDING,
          issueDate: {
            lte: selectedInvoice.issueDate,
          },
        },
        orderBy: {
          issueDate: 'asc',
        },
      });

      // Actualizar todas las facturas a pagar a estado PAID
      await tx.invoice.updateMany({
        where: {
          id: {
            in: invoicesToPay.map(inv => inv.id),
          },
        },
        data: {
          status: InvoiceStatus.PAID,
        },
      });

      // Crear registro de pago para cada factura
      for (const invoice of invoicesToPay) {
        await tx.invoiceDetail.create({
          data: {
            invoiceId: invoice.id,
            paidAmount: invoice.totalAmount,
            paymentDate: new Date(),
            paymentMethod,
            receiptNumber,
            note: note || undefined,
          },
        });
      }

      // Obtener facturas más recientes que siguen pendientes
      const newerPendingInvoices = await tx.invoice.findMany({
        where: {
          meterId: selectedInvoice.meterId,
          status: InvoiceStatus.PENDING,
          issueDate: {
            gt: selectedInvoice.issueDate,
          },
        },
        orderBy: {
          issueDate: 'asc',
        },
      });

      // 5. Actualizar las facturas más recientes
      if (newerPendingInvoices.length > 0) {
        for (let i = 0; i < newerPendingInvoices.length; i++) {
          // Obtener todas las facturas pendientes anteriores a esta factura
          const pendingPreviousInvoices = await tx.invoice.findMany({
            where: {
              meterId: selectedInvoice.meterId,
              status: InvoiceStatus.PENDING,
              issueDate: {
                lt: newerPendingInvoices[i].issueDate,
              },
            },
            select: {
              totalAmount: true,
            },
          });

          // Calcular la nueva deuda anterior
          const newPreviousDebt = pendingPreviousInvoices.reduce(
            (sum, inv) => sum + inv.totalAmount,
            0
          );

          // Determinar el warning status basado en la cantidad de facturas pendientes anteriores
          const warningStatus = pendingPreviousInvoices.length === 0 ? WarningStatus.NORMAL :
                              pendingPreviousInvoices.length === 1 ? WarningStatus.LAST_WARNING :
                              WarningStatus.DISCONNECTION;

          // Actualizar la factura con el nuevo estado y deuda anterior
          await tx.invoice.update({
            where: { id: newerPendingInvoices[i].id },
            data: {
              previousDebt: newPreviousDebt,
              warningStatus,
            },
          });
        }
      }
    });

    return NextResponse.json({
      message: 'Pago registrado correctamente',
    });
  } catch (error) {
    console.error('Error al procesar el pago:', error);
    return NextResponse.json(
      { error: 'Error al procesar el pago' },
      { status: 500 }
    );
  }
}