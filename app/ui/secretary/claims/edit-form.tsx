'use client';

import { Button } from '@/app/ui/button';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Claim, ClaimStatus } from '@prisma/client';

interface ClaimType {
  id: number;
  description: string | null;
  name: string;
}

interface Plumber {
  id: number;
  firstName: string;
  lastName: string;
}

interface User {
  firstName: string;
  lastName: string;
  email: string;
}

interface ExtendedClaim extends Claim {
  type: ClaimType;
  user: User;
  plumber?: {
    id: number;
    firstName: string;
    lastName: string;
  } | null;
}

export default function EditClaimForm({ 
  claim, 
  claimTypes, 
  plumbers 
}: { 
  claim: ExtendedClaim;
  claimTypes: ClaimType[];
  plumbers: Plumber[];
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    try {
      const response = await fetch(`/api/secretary/claims/${claim.id}`, {
        method: 'PUT',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Error al actualizar el reclamo');
      }

      router.push('/secretary/claims');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar el reclamo');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-md bg-gray-50 p-4 md:p-6">
        {/* Información del cliente */}
        <div className="mb-4 p-4 bg-white rounded-md border border-gray-200">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Información del Cliente</h3>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Cliente:</span> {claim.user.firstName} {claim.user.lastName}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Email:</span> {claim.user.email}
          </p>
        </div>

        {/* Campo tipo de reclamo */}
        <div className="mb-4">
          <label htmlFor="typeId" className="mb-2 block text-sm font-medium">
            Tipo de Reclamo <span className="text-red-500">*</span>
          </label>
          <select
            id="typeId"
            name="typeId"
            defaultValue={claim.typeId}
            className="block w-full rounded-md border border-gray-200 py-2 px-3 text-sm outline-2"
            required
          >
            {claimTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </div>

        {/* Asignación de plomero */}
        <div className="mb-4">
          <label htmlFor="plumberId" className="mb-2 block text-sm font-medium">
            Plomero Asignado
          </label>
          <select
            id="plumberId"
            name="plumberId"
            defaultValue={claim.plumberId || 'default'}
            className="block w-full rounded-md border border-gray-200 py-2 px-3 text-sm outline-2"
          >
            <option value="default">Sin asignar</option>
            {plumbers.map((plumber) => (
              <option key={plumber.id} value={plumber.id}>
                {`${plumber.firstName} ${plumber.lastName}`}
              </option>
            ))}
          </select>
        </div>

        {/* Campo selección de estado */}
        <div className="mb-4">
          <label htmlFor="status" className="mb-2 block text-sm font-medium">
            Estado del Reclamo <span className="text-red-500">*</span>
          </label>
          <select
            id="status"
            name="status"
            defaultValue={claim.status}
            className="block w-full rounded-md border border-gray-200 py-2 px-3 text-sm outline-2"
            required
          >
            {Object.values(ClaimStatus).map((status) => (
              <option key={status} value={status}>
                {status.replace('_', ' ')}
              </option>
            ))}
          </select>
          <p className="mt-1 text-sm text-gray-500">
            {claim.status === ClaimStatus.OPEN && 'El reclamo está abierto y pendiente de atención'}
            {claim.status === ClaimStatus.IN_PROCESS && 'El reclamo está siendo atendido'}
            {claim.status === ClaimStatus.RESOLVED && 'El reclamo ha sido resuelto'}
            {claim.status === ClaimStatus.CLOSED && 'El reclamo está cerrado'}
          </p>
        </div>

        {/* Campo Descripción */}
        <div className="mb-4">
          <label htmlFor="description" className="mb-2 block text-sm font-medium">
            Descripción <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            defaultValue={claim.description}
            className="block w-full rounded-md border border-gray-200 py-2 px-3 text-sm outline-2"
            required
          />
        </div>

        {/* Campos fechas */}
        <div className="mt-6 space-y-2 text-sm text-gray-500">
          <p>Fecha de creación: {new Date(claim.date).toLocaleDateString()}</p>
          {claim.assignedAt && (
            <p>Asignado el: {new Date(claim.assignedAt).toLocaleDateString()}</p>
          )}
          {claim.startedAt && (
            <p>Iniciado el: {new Date(claim.startedAt).toLocaleDateString()}</p>
          )}
          {claim.completedAt && (
            <p>Completado el: {new Date(claim.completedAt).toLocaleDateString()}</p>
          )}
        </div>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="text-sm text-red-500">
          {error}
        </div>
      )}

      {/* Acciones de formulario */}
      <div className="mt-6 flex justify-end gap-4">
        <Link
          href="/secretary/claims"
          className="flex h-10 items-center rounded-lg bg-gray-100 px-4 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-200"
        >
          Cancelar
        </Link>
        <Button type="submit" disabled={loading}>
          {loading ? 'Guardando...' : 'Guardar Cambios'}
        </Button>
      </div>
    </form>
  );
}