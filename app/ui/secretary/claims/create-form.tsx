'use client';

import { Button } from '@/app/ui/button';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface ClaimType {
  id: number;
  name: string;
  description: string | null;
}

interface Plumber {
  id: number;
  firstName: string;
  lastName: string;
}

interface User {
  id: number;
  ci: string;
  firstName: string;
  lastName: string;
}

interface CreateClaimFormProps {
  claimTypes: ClaimType[];
  plumbers: Plumber[];
}

export default function CreateClaimForm({ 
  claimTypes, 
  plumbers,
}: CreateClaimFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchCi, setSearchCi] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!selectedUser) {
      setError('Debe seleccionar un cliente');
      setLoading(false);
      return;
    }

    const formData = new FormData(e.currentTarget);
    formData.append('userId', selectedUser.id.toString());

    try {
      const typeId = formData.get('typeId');
      if (!typeId || typeId === 'default') {
        throw new Error('Por favor seleccione un tipo de reclamo');
      }

      const response = await fetch('/api/secretary/claims/create', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Error al crear el reclamo');
      }

      router.push('/secretary/claims');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear el reclamo');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-md bg-gray-50 p-4 md:p-6">
        {/* Sección de búsqueda de cliente */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Buscar Cliente <span className="text-red-500">*</span>
          </label>
          
          {!selectedUser && (
            <div className="flex gap-2">
              <input
                type="text"
                value={searchCi}
                onChange={(e) => setSearchCi(e.target.value)}
                placeholder="Buscar por CI"
                className="w-48 rounded-md border border-gray-300 py-2 px-3 text-sm"
                disabled={isSearching}
              />
              <Button
                type="button"
                onClick={async () => {
                  if (!searchCi.trim()) return;
                  setIsSearching(true);
                  setSearchResults([]);
                  setError(null);
                  try {
                    const response = await fetch(`/api/secretary/users/search?ci=${searchCi}`);
                    if (!response.ok) throw new Error('Error en la búsqueda');
                    const data = await response.json();
                    if (data.users.length === 0) {
                      setError('No se encontró ningún cliente con esa cédula de identidad');
                    } else {
                      setSearchResults(data.users);
                    }
                  } catch (err) {
                    setError('Error al buscar cliente');
                  } finally {
                    setIsSearching(false);
                  }
                }}
                disabled={!searchCi.trim() || isSearching}
              >
                {isSearching ? 'Buscando...' : 'Buscar'}
              </Button>
            </div>
          )}

          {/* Mostrar usuario seleccionado */}
          {selectedUser && (
            <div className="p-3 bg-white rounded-md border border-blue-200">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </p>
                  <p className="text-sm text-gray-600">
                    CI: {selectedUser.ci}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedUser(null);
                    setSearchResults([]);
                    setSearchCi('');
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}

          {/* Resultado de búsqueda */}
          {searchResults.length > 0 && !selectedUser && (
            <div className="mt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Resultados</h4>
              <div className="space-y-2">
                {searchResults.map((user) => (
                  <div
                    key={user.id}
                    className="p-3 rounded-md border border-gray-200 hover:bg-gray-50 cursor-pointer"
                    onClick={() => setSelectedUser(user)}
                  >
                    <p className="font-medium">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-sm text-gray-600">CI: {user.ci}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Selección de tipo de reclamo */}
        <div className="mb-4">
          <label htmlFor="typeId" className="mb-2 block text-sm font-medium">
            Tipo de Reclamo <span className="text-red-500">*</span>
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

        {/* Asignación de plomero */}
        <div className="mb-4">
          <label htmlFor="plumberId" className="mb-2 block text-sm font-medium">
            Asignar Plomero
          </label>
          <div className="relative">
            <select
              id="plumberId"
              name="plumberId"
              className="block w-full rounded-md border border-gray-200 py-2 px-3 text-sm outline-2 placeholder:text-gray-500"
              defaultValue="default"
            >
              <option value="default">Seleccione un plomero (opcional)</option>
              {plumbers.map((plumber) => (
                <option key={plumber.id} value={plumber.id}>
                  {`${plumber.firstName} ${plumber.lastName}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Campo descripción */}
        <div className="mb-4">
          <label htmlFor="description" className="mb-2 block text-sm font-medium">
            Descripción del reclamo <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            required
            rows={4}
            placeholder="Describa el reclamo con el mayor detalle posible..."
            className="block w-full rounded-md border border-gray-200 py-2 px-3 text-sm outline-2 placeholder:text-gray-500"
          />
        </div>
      </div>

      {/* Mensaje de errores */}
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
          {loading ? 'Creando...' : 'Crear Reclamo'}
        </Button>
      </div>
    </form>
  );
}