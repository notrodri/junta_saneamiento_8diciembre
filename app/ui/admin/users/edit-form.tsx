'use client';

import { useState } from 'react';
import { Button } from '@/app/ui/button';
import { UserRole } from '@prisma/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface User {
  id: number;
  ci: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  role: UserRole;
}

export default function EditUserForm({ user }: { user: User }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PUT',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Error al actualizar el usuario');
      }

      router.push('/admin/users');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar el usuario');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 mt-6">
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Campo de CI */}
          <div>
            <label htmlFor="ci" className="block text-sm font-medium text-gray-700">
              CI
            </label>
            <input
              type="text"
              id="ci"
              name="ci"
              defaultValue={user.ci}
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              required
            />
          </div>

          {/* Campo de email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              defaultValue={user.email}
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              required
            />
          </div>

          {/* Campo de Nombre */}
          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
              Nombre
            </label>
            <input
              type="text"
              id="firstName"
              name="firstName"
              defaultValue={user.firstName}
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              required
            />
          </div>

          {/* Campo de Apellido */}
          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
              Apellido
            </label>
            <input
              type="text"
              id="lastName"
              name="lastName"
              defaultValue={user.lastName}
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              required
            />
          </div>

          {/* Campo de teléfono */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
              Teléfono
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              defaultValue={user.phone || ''}
              pattern="[0-9]*"
              maxLength={15}
              placeholder="Ej: 0981123456"
              title="Por favor ingrese solo números"
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              onChange={(e) => {
                e.target.value = e.target.value.replace(/\D/g, '');
              }}
            />
          </div>

          {/* Campo de roles */}
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700">
              Rol
            </label>
            <select
              id="role"
              name="role"
              defaultValue={user.role}
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              required
            >
              <option value={UserRole.ADMIN}>Administrador</option>
              <option value={UserRole.SECRETARY}>Secretario</option>
              <option value={UserRole.PLUMBER}>Plomero</option>
              <option value={UserRole.CLIENT}>Cliente</option>
              <option value={UserRole.ACCOUNTANT}>Contador</option>
            </select>
          </div>
        </div>

        {/* Campo Dirección */}
        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700">
            Dirección
          </label>
          <input
            type="text"
            id="address"
            name="address"
            defaultValue={user.address || ''}
            className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
          />
        </div>
      </div>

      {/* Mensaje de error */}
      {error && <div className="mt-4 text-sm text-red-600">{error}</div>}

      {/* Acciones de formulario */}
      <div className="mt-6 flex justify-end gap-4">
        <Link
          href="/admin/users"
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