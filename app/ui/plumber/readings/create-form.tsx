'use client';

import { useState } from 'react';
import { Button } from '@/app/ui/button';
import { useRouter } from 'next/navigation';
import { ReadingStatus } from '@prisma/client';
import Link from 'next/link';

interface CreateReadingFormProps {
  meterId: number;
  cycleId: number;
  plumberId: number;
  previousReading: number;
}

export default function ReadingCreateForm({
  meterId,
  cycleId,
  plumberId,
  previousReading,
}: CreateReadingFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentReading, setCurrentReading] = useState<string>('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Validar y convertir a entero
      const currentReadingNumber = parseInt(currentReading);
      if (isNaN(currentReadingNumber)) {
        throw new Error('La lectura actual debe ser un número entero válido');
      }

      // Validar si la lectura actual es mayor que la anterior
      if (currentReadingNumber <= previousReading) {
        throw new Error('La lectura actual debe ser mayor que la lectura anterior');
      }

      const consumption = currentReadingNumber - previousReading;

      const formData = new FormData(e.currentTarget);
      formData.append('meterId', meterId.toString());
      formData.append('cycleId', cycleId.toString());
      formData.append('plumberId', plumberId.toString());
      formData.append('previousReading', previousReading.toString());
      formData.append('consumption', consumption.toString());
      formData.append('currentReading', currentReadingNumber.toString());
      formData.append('status', ReadingStatus.DRAFT);

      const response = await fetch('/api/plumber/readings/create', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Error al guardar la lectura');
      }

      router.push('/plumber/readings');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar la lectura');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Lectura Anterior */}
      <div className="bg-gray-50 p-4 rounded-md mb-4">
        <h3 className="font-medium mb-2">Lectura Anterior</h3>
        <p className="text-2xl font-bold">{previousReading} m³</p>
      </div>

      {/* Nueva Lectura */}
      <div>
        <label htmlFor="currentReading" className="block text-sm font-medium text-gray-700">
          Lectura Actual <span className="text-red-500">*</span>
        </label>
        <div className="mt-1 relative rounded-md shadow-sm">
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            id="currentReading"
            name="currentReading"
            required
            value={currentReading}
            onChange={(e) => {
              // Solo permitir números enteros
              const value = e.target.value.replace(/\D/g, '');
              setCurrentReading(value);
            }}
            className="block w-full rounded-md border-gray-300 pl-3 pr-12 focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="Ingrese la lectura actual"
          />
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            <span className="text-gray-500 sm:text-sm">m³</span>
          </div>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Ingrese solo números enteros sin decimales
        </p>
        {currentReading && parseInt(currentReading) <= previousReading && (
          <p className="mt-1 text-sm text-red-600">
            La lectura actual debe ser mayor que la lectura anterior
          </p>
        )}
      </div>

      {/* Mostrar el consumo calculado si hay una lectura válida */}
      {currentReading && parseInt(currentReading) > previousReading && (
        <div className="bg-blue-50 p-4 rounded-md">
          <h4 className="text-sm font-medium text-blue-700">Consumo Calculado</h4>
          <p className="text-2xl font-bold text-blue-900">
            {parseInt(currentReading) - previousReading} m³
          </p>
        </div>
      )}

      {/* Observaciones */}
      <div>
        <label htmlFor="observations" className="block text-sm font-medium text-gray-700">
          Observaciones
        </label>
        <textarea
          id="observations"
          name="observations"
          rows={3}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          placeholder="Ingrese cualquier observación relevante..."
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-end gap-4 pt-4 border-t">
        <Link
          href="/plumber/readings"
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
        >
          Cancelar
        </Link>
        
        <Button type="submit" disabled={loading}>
          {loading ? 'Guardando...' : 'Guardar Lectura'}
        </Button>
      </div>
    </form>
  );
}