'use client';

import { Button } from '@/app/ui/button';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Claim, ClaimStatus } from '@prisma/client';

interface ExtendedClaim extends Claim {
  type: {
    name: string;
  };
  user: {
    firstName: string;
    lastName: string;
    email: string;
    address: string;
  };
}

export default function EditClaimForm({ claim }: { claim: ExtendedClaim }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    try {
      const response = await fetch(`/api/plumber/claims/${claim.id}`, {
        method: 'PUT',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Error al actualizar el reclamo');
      }

      router.push('/plumber/claims');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar el reclamo');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 mt-6">
      <div className="space-y-6">
        {/* Información del Reclamo */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-medium mb-4">Información del Reclamo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Cliente</p>
              <p className="font-medium">{claim.user.firstName} {claim.user.lastName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Tipo de Reclamo</p>
              <p className="font-medium">{claim.type.name}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-gray-500">Ubicación</p>
              <p className="font-medium">{claim.user.address}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-gray-500">Descripción</p>
              <p className="font-medium">{claim.description}</p>
            </div>
          </div>
        </div>

        {/* Estado del Reclamo */}
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
            Estado del Reclamo
          </label>
          <select
            id="status"
            name="status"
            defaultValue={claim.status}
            className="block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
            required
          >
            <option value={ClaimStatus.IN_PROCESS}>En Proceso</option>
            <option value={ClaimStatus.RESOLVED}>Completado</option>
          </select>
        </div>

        {/* Notas */}
        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
            Notas de Trabajo
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={4}
            defaultValue={claim.notes || ''}
            placeholder="Ingrese notas sobre el trabajo realizado..."
            className="block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
          />
        </div>

        {/* Mensaje de error */}
        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
            {error}
          </div>
        )}

        {/* Acciones del formulario */}
        <div className="flex justify-end space-x-4">
          <Link
            href="/plumber/claims"
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
          >
            Cancelar
          </Link>
          <Button type="submit" disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar Cambios'}
          </Button>
        </div>
      </div>
    </form>
  );
}