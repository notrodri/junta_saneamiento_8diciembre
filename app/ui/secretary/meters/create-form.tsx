"use client";

import { XMarkIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { Button } from "@/app/ui/button";
import { MeterStatus } from "@prisma/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Category {
  id: number;
  name: string;
}

interface User {
  id: number;
  ci: string;
  firstName: string;
  lastName: string;
}

interface CreateMeterFormProps {
  categories: Category[];
  preselectedUser?: User | null;
}

export default function CreateMeterForm({
  categories,
  preselectedUser = null,
}: CreateMeterFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchCi, setSearchCi] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(
    preselectedUser
  );
  const [isSearching, setIsSearching] = useState(false);

  // Si hay un preselectedUser, seleccionar como usuario inicial
  useState(() => {
    if (preselectedUser) {
      setSelectedUser(preselectedUser);
    }
  });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const number = formData.get("number");
    const categoryId = formData.get("categoryId");
    const status = formData.get("status");
    const location = formData.get("location");

    // Validación de todos los campos requeridos
    if (!selectedUser) {
      setError("Debe seleccionar un usuario usando el buscador de CI");
      setLoading(false);
      return;
    }

    if (!number?.toString().trim()) {
      setError("El número de medidor es requerido");
      setLoading(false);
      return;
    }

    if (!categoryId || categoryId === "") {
      setError("Debe seleccionar una categoría");
      setLoading(false);
      return;
    }

    if (!status) {
      setError("Debe seleccionar un estado");
      setLoading(false);
      return;
    }

    if (!location?.toString().trim()) {
      setError("La ubicación es requerida");
      setLoading(false);
      return;
    }
    formData.append("userId", selectedUser.id.toString());

    try {
      const response = await fetch("/api/secretary/meters/create", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Error al crear el medidor");
      }

      router.push("/secretary/meters");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al crear el medidor"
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
        {/* Búsqueda de usuario */}
        <div className="bg-gray-50 p-4 rounded-md mb-6">
          <h3 className="text-lg font-medium mb-4">
            Buscar Usuario <span className="text-red-500">*</span>
          </h3>

          {!selectedUser && !preselectedUser && (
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
                    const response = await fetch(
                      `/api/secretary/users/search?ci=${searchCi}`
                    );
                    if (!response.ok) throw new Error("Error en la búsqueda");
                    const data = await response.json();
                    if (data.users.length === 0) {
                      setError(
                        "No se encontró ningún usuario con esa cédula de identidad"
                      );
                    } else {
                      setSearchResults(data.users);
                    }
                  } catch (err) {
                    setError("Error al buscar usuario");
                  } finally {
                    setIsSearching(false);
                  }
                }}
                disabled={!searchCi.trim() || isSearching}
              >
                {isSearching ? "Buscando..." : "Buscar"}
              </Button>
            </div>
          )}

          {/* Usuario seleccionado o preseleccionado */}
          {(selectedUser || preselectedUser) && (
            <div className="p-3 bg-white rounded-md border border-blue-200">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium">
                    {selectedUser?.firstName || preselectedUser?.firstName}{" "}
                    {selectedUser?.lastName || preselectedUser?.lastName}
                  </p>
                  <p className="text-sm text-gray-600">
                    CI: {selectedUser?.ci || preselectedUser?.ci}
                  </p>
                </div>
                {!preselectedUser && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUser(null);
                      setSearchResults([]);
                      setSearchCi("");
                    }}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Resultados de búsqueda */}
          {searchResults.length > 0 && !selectedUser && (
            <div className="mt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                Resultados
              </h4>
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Campo medidor */}
          <div>
            <label
              htmlFor="number"
              className="block text-sm font-medium text-gray-700"
            >
              Número de Medidor <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="number"
              name="number"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
            />
          </div>
          {/* Campo categoría */}
          <div>
            <label
              htmlFor="categoryId"
              className="block text-sm font-medium text-gray-700"
            >
              Categoría <span className="text-red-500">*</span>
            </label>
            <select
              id="categoryId"
              name="categoryId"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
            >
              <option value="">Seleccione una categoría</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          {/* Campo estado */}
          <div>
            <label
              htmlFor="status"
              className="block text-sm font-medium text-gray-700"
            >
              Estado <span className="text-red-500">*</span>
            </label>
            <select
              id="status"
              name="status"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
            >
              {Object.values(MeterStatus).map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>
        {/* Campo ubicación */}
        <div>
          <label
            htmlFor="location"
            className="block text-sm font-medium text-gray-700"
          >
            Ubicación <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="location"
            name="location"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
          />
        </div>
      </div>
      {/* Mensaje de errores */}
      {error && (
        <div className="mt-4 p-3 rounded-md bg-red-50 border border-red-200">
          <p className="text-sm text-red-600 flex items-center">
            <XMarkIcon className="h-5 w-5 mr-2" />
            {error}
          </p>
        </div>
      )}
      {/* Acciones formulario */}
      <div className="mt-6 flex justify-end gap-4">
        <Link
          href="/secretary/meters"
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
        >
          Cancelar
        </Link>
        <Button type="submit" disabled={loading}>
          {loading ? "Creando..." : "Crear Medidor"}
        </Button>
      </div>
    </form>
  );
}
