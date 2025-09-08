'use client';

import { useState } from 'react';
import { Button } from '@/app/ui/button';
import { useRouter } from 'next/navigation';
import { formatCurrency } from '@/app/lib/utils';
import Link from 'next/link';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

interface PaymentFormProps {
  invoice: any;
  previousInvoices: any[];
}

export default function PaymentForm({ invoice, previousInvoices }: PaymentFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Calcular el monto total a pagar (incluye todas las facturas pendientes anteriores)
  const totalAmount = previousInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0) + invoice.totalAmount;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    try {
      const response = await fetch(`/api/secretary/invoices/${invoice.id}/payment`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Error al procesar el pago');
      }

      router.push('/secretary/invoices');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al procesar el pago');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 mt-6">
      {/* Información del Cliente */}
      <div className="mb-6 bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-medium mb-4">Información de Pago</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Cliente</p>
            <p className="font-medium">
              {invoice.meter.user.firstName} {invoice.meter.user.lastName}
            </p>
            <p className="text-sm text-gray-500">CI: {invoice.meter.user.ci}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Medidor</p>
            <p className="font-medium">{invoice.meter.number || 'Sin número'}</p>
          </div>
        </div>
      </div>

      {/* Resumen de Facturas */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Facturas a pagar:</h4>
        <div className="bg-gray-50 p-4 rounded-md space-y-2">
          {previousInvoices.map((inv) => (
            <div key={inv.id} className="flex justify-between items-center">
              <span className="text-sm">Factura {new Date(inv.issueDate).toLocaleDateString('es-PY')}</span>
              <span className="font-medium">{formatCurrency(inv.totalAmount)}</span>
            </div>
          ))}
          <div className="flex justify-between items-center">
            <span className="text-sm">Factura actual {new Date(invoice.issueDate).toLocaleDateString('es-PY')}</span>
            <span className="font-medium">{formatCurrency(invoice.totalAmount)}</span>
          </div>
          <div className="border-t border-gray-200 pt-2 mt-2">
            <div className="flex justify-between items-center font-bold">
              <span>Total a Pagar:</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detalles del Pago */}
      <div className="space-y-4">
        <div>
          <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700">
            Método de Pago
          </label>
          <select
            id="paymentMethod"
            name="paymentMethod"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
          >
            <option value="EFECTIVO">Efectivo</option>
            <option value="TRANSFERENCIA">Transferencia</option>
          </select>
        </div>

        <div>
          <label htmlFor="receiptNumber" className="block text-sm font-medium text-gray-700">
            Número de Recibo
          </label>
          <input
            type="text"
            id="receiptNumber"
            name="receiptNumber"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
          />
        </div>

        <div>
          <label htmlFor="note" className="block text-sm font-medium text-gray-700">
            Observaciones
          </label>
          <textarea
            id="note"
            name="note"
            rows={3}
            className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
          />
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 p-3 text-sm text-red-600 bg-red-50 rounded-md">
          <ExclamationTriangleIcon className="h-5 w-5" />
          <p>{error}</p>
        </div>
      )}

      <div className="mt-6 flex justify-end gap-4">
        <Link
          href="/secretary/invoices"
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
        >
          Cancelar
        </Link>
        <Button type="submit" disabled={loading}>
          {loading ? 'Procesando...' : `Pagar ${formatCurrency(totalAmount)}`}
        </Button>
      </div>
    </form>
  );
}