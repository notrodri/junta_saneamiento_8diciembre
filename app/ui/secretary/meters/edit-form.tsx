'use client';
import {
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useState } from 'react';
import { Button } from '@/app/ui/button';
import { MeterStatus } from '@prisma/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Category {
  id: number;
  name: string;
}

interface Meter {
  id: number;
  number: string | null;
  location: string;
  status: MeterStatus;
  categoryId: number;
  user: {
    firstName: string;
    lastName: string;
    ci: string;
  };
}

interface User {
  id: number;
  ci: string;
  firstName: string;
  lastName: string;
}

interface EditMeterFormProps {
  meter: Meter;
  categories: Category[];
  hasPendingInvoices: boolean;
}

export default function EditMeterForm({
  meter,
  categories,
  hasPendingInvoices,
}: EditMeterFormProps) {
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

    const formData = new FormData(e.currentTarget);

    try {
      const response = await fetch(`/api/secretary/meters/${meter.id}`, {
        method: 'PUT',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Error al actualizar el medidor');
      }

      router.push('/secretary/meters');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar el medidor');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 mt-6">
      {hasPendingInvoices && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-yellow-700">
            Este medidor tiene facturas pendientes. Solo se puede modificar la ubicación y las observaciones.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {/* Información y búsqueda de usuario */}
        <div className="bg-gray-50 p-4 rounded-md mb-6">
          <h3 className="text-lg font-medium mb-4">Información del Usuario</h3>
          
          {/* Usuario actual */}
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Usuario Actual</h4>
            <div className="p-3 bg-white rounded-md border border-gray-200">
              <p className="font-medium">
                {meter.user.firstName} {meter.user.lastName}
              </p>
              <p className="text-sm text-gray-600">CI: {meter.user.ci}</p>
            </div>
          </div>

          {/* Búsqueda de nuevo usuario */}
          <div className="mt-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Buscar Nuevo Usuario</h4>
            <div className="flex gap-2">
              <input
                type="text"
                value={searchCi}
                onChange={(e) => setSearchCi(e.target.value)}
                placeholder="Buscar por CI"
                className={`w-48 rounded-md border border-gray-300 py-2 px-3 text-sm ${
                  hasPendingInvoices ? 'bg-gray-100 cursor-not-allowed' : ''
                }`}
                disabled={hasPendingInvoices || isSearching}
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
                      setError('No se encontró ningún usuario con esa cédula de identidad');
                    } else {
                      setSearchResults(data.users);
                    }
                  } catch (err) {
                    setError('Error al buscar usuario');
                  } finally {
                    setIsSearching(false);
                  }
                }}
                disabled={hasPendingInvoices || !searchCi.trim() || isSearching}
                className={hasPendingInvoices ? 'cursor-not-allowed' : ''}
              >
                {isSearching ? 'Buscando...' : 'Buscar'}
              </Button>
              {selectedUser && (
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
              )}
            </div>

            {/* Mensaje de error */}
            {error && (
              <p className="mt-2 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Resultados de búsqueda */}
            {searchResults.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Resultados</h4>
                <div className="space-y-2">
                  {searchResults.map((user) => (
                    <div
                      key={user.id}
                      className={`p-3 rounded-md border ${
                        selectedUser?.id === user.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:bg-gray-50'
                      } cursor-pointer`}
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

            {/* Usuario seleccionado */}
            {selectedUser && (
                      <input
                        type="hidden"
                        name="newUserId"
                        value={selectedUser.id}
                      />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Campo Número de Medidor */}
          <div>
            <label htmlFor="number" className="block text-sm font-medium text-gray-700">
              Número de Medidor
            </label>
            <input
              type="text"
              id="number"
              name="number"
              defaultValue={meter.number || ''}
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              disabled={hasPendingInvoices}
            />
          </div>

          {/* Campo Categoría */}
          <div>
            <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700">
              Categoría
            </label>
            <select
              id="categoryId"
              name="categoryId"
              defaultValue={meter.categoryId}
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              disabled={hasPendingInvoices}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Campo Estado */}
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700">
              Estado
            </label>
            <select
              id="status"
              name="status"
              defaultValue={meter.status}
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              disabled={hasPendingInvoices}
            >
              {Object.values(MeterStatus).map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Campo Ubicación */}
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-gray-700">
            Ubicación
          </label>
          <input
            type="text"
            id="location"
            name="location"
            defaultValue={meter.location}
            className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
          />
        </div>
      </div>

      {error && (
        <div className="mt-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="mt-6 flex justify-end gap-4">
        <Link
          href="/secretary/meters"
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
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