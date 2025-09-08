"use client";

import { useState } from "react";
import { UserRole } from "@prisma/client";
import { Button } from "@/app/ui/button";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CreateUserForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    try {
      const response = await fetch("/api/admin/users/create", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Error al crear el usuario");
      }

      const { user } = await response.json();
      router.push(`/admin/users/${user.id}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al crear el usuario"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-lg shadow-md p-6 mt-6"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Campo CI */}
          <div>
            <label
              htmlFor="ci"
              className="block text-sm font-medium text-gray-700"
            >
              CI <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="ci"
              name="ci"
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              required
            />
          </div>

          {/* Campo de roles */}
          <div>
            <label
              htmlFor="role"
              className="block text-sm font-medium text-gray-700"
            >
              Rol <span className="text-red-500">*</span>
            </label>
            <select
              id="role"
              name="role"
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              required
            >
              {Object.values(UserRole).map((role) => (
                <option key={role} value={role}>
                  {role === UserRole.ADMIN && "Administrador"}
                  {role === UserRole.SECRETARY && "Secretario"}
                  {role === UserRole.PLUMBER && "Plomero"}
                  {role === UserRole.CLIENT && "Cliente"}
                  {role === UserRole.ACCOUNTANT && "Contador"}
                </option>
              ))}
            </select>
          </div>

          {/* Campo de Nombre */}
          <div>
            <label
              htmlFor="firstName"
              className="block text-sm font-medium text-gray-700"
            >
              Nombre <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="firstName"
              name="firstName"
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              required
            />
          </div>

          {/* Campo de Apllido */}
          <div>
            <label
              htmlFor="lastName"
              className="block text-sm font-medium text-gray-700"
            >
              Apellido <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="lastName"
              name="lastName"
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              required
            />
          </div>

          {/* Campo de email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              required
            />
          </div>

          {/* Campo Teléfono */}
          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-gray-700"
            >
              Teléfono
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              pattern="[0-9]*"
              maxLength={15}
              placeholder="Ej: 0981123456"
              title="Por favor ingrese solo números"
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              onChange={(e) => {
                // Elimina caracteres que no sean números
                e.target.value = e.target.value.replace(/\D/g, "");
              }}
            />
            <p className="mt-1 text-sm text-gray-500">
              Solo números, sin espacios ni guiones
            </p>
          </div>
        </div>

        {/* Campo de dirección */}
        <div>
          <label
            htmlFor="address"
            className="block text-sm font-medium text-gray-700"
          >
            Dirección
          </label>
          <input
            type="text"
            id="address"
            name="address"
            className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
          />
        </div>

        {/* Campo de contraseñas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              Contraseña <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              id="password"
              name="password"
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              required
              minLength={6}
            />
            <p className="mt-1 text-sm text-gray-500">
              Mínimo 6 caracteres
            </p>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-gray-700"
            >
              Confirmar Contraseña <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
              required
              minLength={6}
            />
          </div>
        </div>
      </div>

      {/* Mensaje de errores */}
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
          {loading ? "Creando..." : "Crear Usuario"}
        </Button>
      </div>
    </form>
  );
}