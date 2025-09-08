'use client';

import { Button } from '@/app/ui/button';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface ClaimType {
  id: number;
  name: string;
  description: string | null;
}

export default function CreateClaimForm({ claimTypes }: { claimTypes: ClaimType[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);

    try {
      // Validar que se haya seleccionado un tipo de reclamo
      const typeId = formData.get('typeId');
      if (!typeId || typeId === 'default') {
        throw new Error('Por favor seleccione un tipo de reclamo');
      }

      const response = await fetch('/api/client/claims/create', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Error al crear el reclamo');
      }

      router.push('/client/claims');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear el reclamo');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      <div className="rounded-md bg-gray-50 p-4 md:p-6">
        {/* Selección de tipo de reclamo */}
        <div className="mb-4">
          <label htmlFor="typeId" className="mb-2 block text-sm font-medium">
            Tipo de Reclamo
          </label>
          <div className="relative">
            <select
              id="typeId"
              name="typeId"
              className="block w-full rounded-md border border-gray-200 py-2 px-3 text-sm outline-2 placeholder:text-gray-500"
              defaultValue="default"
              required
            >
              <option value="default" disabled>
                Seleccione un tipo de reclamo
              </option>
              {claimTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Campo descripción de reclamo */}
        <div className="mb-4">
          <label htmlFor="description" className="mb-2 block text-sm font-medium">
            Descripción del reclamo
          </label>
          <textarea
            id="description"
            name="description"
            required
            rows={4}
            placeholder="Describa su reclamo con el mayor detalle posible..."
            className="block w-full rounded-md border border-gray-200 py-2 px-3 text-sm outline-2 placeholder:text-gray-500"
          />
        </div>
      </div>

      {/* Mensaje error */}
      {error && (
        <div className="text-sm text-red-500">
          {error}
        </div>
      )}

      {/* Acciones de formulario */}
      <div className="mt-6 flex justify-end gap-4">
        <Link
          href="/client/claims"
          className="flex h-10 items-center rounded-lg bg-gray-100 px-4 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-200"
        >
          Cancelar
        </Link>
        <Button type="submit" disabled={loading}>
          {loading ? 'Creando...' : 'Crear Reclamo'}
        </Button>
      </div>
    </form>
  );
}