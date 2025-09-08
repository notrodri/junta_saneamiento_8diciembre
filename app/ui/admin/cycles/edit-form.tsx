"use client";

import { useState } from "react";
import { Button } from "@/app/ui/button";
import { useRouter } from "next/navigation";
import { Cycle, CycleStatus } from "@prisma/client";
import { formatDateToLocal } from "@/app/lib/utils";
import Link from "next/link";

interface EditCycleFormProps {
  cycle: Cycle;
  activeCycle: Cycle | null;
}

export default function EditCycleForm({
  cycle,
  activeCycle,
}: EditCycleFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Convertir las fechas a formato YYYY-MM-DD para el input type="date"
  const startDate = cycle.startDate
    ? new Date(cycle.startDate).toISOString().split("T")[0]
    : "";
  const endDate = cycle.endDate
    ? new Date(cycle.endDate).toISOString().split("T")[0]
    : "";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData(e.currentTarget);
      const newStatus = formData.get("status") as CycleStatus;

      // Validar que las fechas sean válidas
      const newStartDate = new Date(formData.get("startDate") as string);
      const newEndDate = new Date(formData.get("endDate") as string);

      if (newEndDate <= newStartDate) {
        throw new Error(
          "La fecha de fin debe ser posterior a la fecha de inicio"
        );
      }

      // Validar cambio a estado activo
      if (
        newStatus === CycleStatus.ACTIVE &&
        activeCycle &&
        activeCycle.id !== cycle.id
      ) {
        // Primero actualizar el ciclo activo actual a PENDING
        await fetch(`/api/admin/cycles/${activeCycle.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            startDate: activeCycle.startDate,
            endDate: activeCycle.endDate,
            status: CycleStatus.PENDING,
          }),
        });
      }

      // Actualizar el ciclo actual
      const response = await fetch(`/api/admin/cycles/${cycle.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          startDate: newStartDate,
          endDate: newEndDate,
          status: newStatus,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Error al actualizar el ciclo");
      }

      router.push("/admin/cycles");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al actualizar el ciclo"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 bg-white rounded-lg p-6 mt-6"
    >
      <div className="space-y-4">
        {/* Información del ciclo (no editable) */}
        <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-md">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Año
            </label>
            <div className="mt-1 p-2 bg-white border rounded-md">
              {cycle.year}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Mes
            </label>
            <div className="mt-1 p-2 bg-white border rounded-md">
              {cycle.month}
            </div>
          </div>
        </div>

        {/* Campos editables */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="startDate"
              className="block text-sm font-medium text-gray-700"
            >
              Fecha de Inicio
            </label>
            <input
              type="date"
              id="startDate"
              name="startDate"
              defaultValue={startDate}
              required
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="endDate"
              className="block text-sm font-medium text-gray-700"
            >
              Fecha de Fin
            </label>
            <input
              type="date"
              id="endDate"
              name="endDate"
              defaultValue={endDate}
              required
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="status"
            className="block text-sm font-medium text-gray-700"
          >
            Estado
          </label>
          <select
            id="status"
            name="status"
            defaultValue={cycle.status}
            className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 text-sm"
            required
          >
            <option value={CycleStatus.PENDING}>Pendiente</option>
            <option value={CycleStatus.ACTIVE}>Activo</option>
            <option value={CycleStatus.BILLED}>Facturado</option>
          </select>
          {activeCycle && cycle.id !== activeCycle.id && (
            <p className="mt-1 text-sm text-gray-500">
              Nota: Al cambiar el estado a activo, el ciclo actual activo
              cambiará a pendiente.
            </p>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <div className="flex justify-end gap-4">
        <Link
          href="/admin/cycles"
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
        >
          Cancelar
        </Link>

        <Button type="submit" disabled={loading}>
          {loading ? "Guardando..." : "Guardar Cambios"}
        </Button>
      </div>
    </form>
  );
}
