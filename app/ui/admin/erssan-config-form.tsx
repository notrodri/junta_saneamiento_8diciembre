'use client';

import { useState } from 'react';
import { Button } from '@/app/ui/button';
import { ExclamationCircleIcon } from '@heroicons/react/24/outline';

export default function ErssanConfigForm({ initialValue }: { initialValue: number }) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch('/api/admin/config/erssan', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ value }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Error al actualizar el porcentaje');
      }

      setSuccess('Porcentaje actualizado correctamente');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar el porcentaje');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-md bg-gray-50 p-4 md:p-6">
        {/* Campo de ingreso de porcentaje en números */}
        <div className="mb-4">
          <label htmlFor="erssan-fee" className="block text-sm font-medium mb-2">
            Porcentaje de ERSSAN
          </label>
          <div className="relative mt-2 rounded-md">
            <div className="relative">
              <input
                id="erssan-fee"
                name="erssan-fee"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={value}
                onChange={(e) => setValue(Number(e.target.value))}
                className="peer block w-full rounded-md border border-gray-200 py-2 pl-10 text-sm outline-2 placeholder:text-gray-500"
                required
              />
              <span className="absolute inset-y-0 right-0 flex items-center pr-3">%</span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Este porcentaje se aplicará al monto de cada factura para calcular la contribución a ERSSAN
            </p>
          </div>
        </div>
      </div>

      {/* Mensaje de errores */}
      {error && (
        <div className="flex items-center gap-2 text-red-500">
          <ExclamationCircleIcon className="h-5 w-5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Mensaje de confirmación */}
      {success && (
        <div className="text-sm text-green-500">
          {success}
        </div>
      )}

      {/* Acciones del formulario */}
      <div className="mt-6 flex justify-end gap-4">
        <Button type="submit" disabled={loading}>
          {loading ? 'Actualizando...' : 'Actualizar porcentaje'}
        </Button>
      </div>
    </form>
  );
}