'use client';

import { useState } from 'react';
import { Button } from '@/app/ui/button';
import { useRouter } from 'next/navigation';
import { ExclamationTriangleIcon, UserIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { formatDateToLocal } from '@/app/lib/utils';

interface DeletedUser {
  id: number;
  ci: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  deletedAt: string;
}

export default function ReactivateUserForm() {
  const router = useRouter();
  const [ci, setCi] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [foundUser, setFoundUser] = useState<DeletedUser | null>(null);
  const [newEmail, setNewEmail] = useState('');

  const handleSearch = async () => {
    if (!ci.trim()) return;

    setSearchLoading(true);
    setError(null);
    setFoundUser(null);
    setSuccess(null);

    try {
      const response = await fetch(`/api/admin/users/reactivate/search?ci=${ci}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al buscar usuario');
      }

      if (data.user) {
        setFoundUser(data.user);
        // Completa el campo de email con el email original (eliminando el .deleted)
        const originalEmail = data.user.email.split('.deleted.')[0];
        setNewEmail(originalEmail);
      } else {
        setError('No se encontró ningún usuario eliminado con esa cédula');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al buscar usuario');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleReactivate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!foundUser) return;

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`/api/admin/users/reactivate/${foundUser.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: newEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al reactivar usuario');
      }

      setSuccess('Usuario reactivado exitosamente');
      setFoundUser(null);
      setCi('');
      setNewEmail('');

      // Redirige después de un delay
      setTimeout(() => {
        router.push('/admin/users');
        router.refresh();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al reactivar usuario');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mt-6">
      <div className="max-w-xl">
        <h2 className="text-lg font-semibold mb-6">Reactivar Usuario Eliminado</h2>

        {/* Búsqueda por CI */}
        <div className="mb-6">
          <label htmlFor="ci" className="block text-sm font-medium text-gray-700 mb-2">
            Cédula de Identidad
          </label>
          <div className="flex gap-4">
            <input
              type="text"
              id="ci"
              value={ci}
              onChange={(e) => setCi(e.target.value)}
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
              placeholder="Ingrese el número de CI"
            />
            <Button
              onClick={handleSearch}
              disabled={!ci.trim() || searchLoading}
            >
              {searchLoading ? 'Buscando...' : 'Buscar'}
            </Button>
          </div>
        </div>

        {/* Usuario encontrado */}
        {foundUser && (
          <form onSubmit={handleReactivate} className="space-y-6">
            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="font-medium mb-4">Usuario Encontrado</h3>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm text-gray-500">Nombre</dt>
                  <dd className="text-sm font-medium">
                    {foundUser.firstName} {foundUser.lastName}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">CI</dt>
                  <dd className="text-sm font-medium">{foundUser.ci}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Rol</dt>
                  <dd className="text-sm font-medium">{foundUser.role}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Fecha de eliminación</dt>
                  <dd className="text-sm font-medium">
                  {formatDateToLocal(foundUser.deletedAt.toString())}
                    
                  </dd>
                </div>
              </dl>
            </div>

            {/* Campo de email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email para reactivación
              </label>
              <input
                type="email"
                id="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                required
              />
              <p className="mt-1 text-sm text-gray-500">
                Verifique que el email no esté en uso por otro usuario
              </p>
            </div>

            {/* Mensajes de error/éxito */}
            {error && (
              <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-md">
                <ExclamationTriangleIcon className="h-5 w-5" />
                <p className="text-sm">{error}</p>
              </div>
            )}
            {success && (
              <div className="flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded-md">
                <UserIcon className="h-5 w-5" />
                <p className="text-sm">{success}</p>
              </div>
            )}

            {/* Acciones de formulario */}
            <div className="flex justify-end gap-4">
              <Link
                href="/admin/users"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
              >
                Cancelar
              </Link>
              <Button type="submit" disabled={loading}>
                {loading ? 'Reactivando...' : 'Reactivar Usuario'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}