'use client';

import { Button } from '@/app/ui/button';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { formatDateToLocal } from '@/app/lib/utils';

interface ReadingFormProps {
  reading: {
    id: number;
    previousReading: number;
    currentReading: number;
    consumption: number | null;
    readingDate: Date;
    meter: {
      number: string | null;
      user: {
        firstName: string;
        lastName: string;
        ci: string;
      };
    };
    recordedBy: {
      firstName: string;
      lastName: string;
    };
  };
}

export default function EditReadingForm({ reading }: ReadingFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentReading, setCurrentReading] = useState(reading.currentReading.toString());

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Convertir a número entero
    const currentReadingNumber = Math.round(parseFloat(currentReading));
    
    // Validar que la lectura actual sea mayor que la anterior
    if (currentReadingNumber <= reading.previousReading) {
      setError('La lectura actual debe ser mayor que la lectura anterior');
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('currentReading', currentReadingNumber.toString());

      const response = await fetch(`/api/secretary/readings/${reading.id}`, {
        method: 'PUT',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Error al actualizar la lectura');
      }

      router.push('/secretary/readings');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar la lectura');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 mt-6">
      {/* Información del Cliente y Medidor */}
      <div className="mb-6 bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-medium mb-4">Información de la Lectura</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Cliente</p>
            <p className="font-medium">
              {reading.meter.user.firstName} {reading.meter.user.lastName}
            </p>
            <p className="text-sm text-gray-500">CI: {reading.meter.user.ci}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Medidor</p>
            <p className="font-medium">{reading.meter.number || 'Sin número'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Registrado por</p>
            <p className="font-medium">
              {reading.recordedBy.firstName} {reading.recordedBy.lastName}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Fecha de lectura</p>
            <p className="font-medium">
              {formatDateToLocal(reading.readingDate.toISOString())}
            </p>
          </div>
        </div>
      </div>

      {/* Lecturas */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Lectura Anterior (m³)
          </label>
          <input
            type="text"
            value={reading.previousReading}
            className="mt-1 block w-full rounded-md border border-gray-300 bg-gray-50 py-2 px-3 text-sm"
            disabled
          />
        </div>

        <div>
          <label htmlFor="currentReading" className="block text-sm font-medium text-gray-700">
            Lectura Actual (m³) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="currentReading"
            name="currentReading"
            value={currentReading}
            onChange={(e) => {
              // Solo permitir números enteros
              const value = e.target.value.replace(/[^\d]/g, '');
              setCurrentReading(value);
            }}
            className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
            required
          />
          <p className="mt-1 text-sm text-gray-500">
            Ingrese solo números enteros sin decimales
          </p>
          {parseInt(currentReading) <= reading.previousReading && currentReading !== '' && (
            <p className="mt-1 text-sm text-red-600">
              La lectura actual debe ser mayor que la lectura anterior
            </p>
          )}
        </div>

        {/* Mostrar el consumo calculado */}
        {currentReading !== '' && parseInt(currentReading) > reading.previousReading && (
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Consumo Calculado (m³)
            </label>
            <p className="mt-1 text-lg font-medium">
              {parseInt(currentReading) - reading.previousReading}
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-2 text-sm text-red-600 bg-red-50 rounded-md">
          {error}
        </div>
      )}

      <div className="mt-6 flex justify-end gap-4">
        <Link
          href="/secretary/readings"
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
        >
          Cancelar
        </Link>
        <Button type="submit" disabled={loading}>
          {loading ? 'Guardando...' : 'Verificar y Guardar'}
        </Button>
      </div>
    </form>
  );
}