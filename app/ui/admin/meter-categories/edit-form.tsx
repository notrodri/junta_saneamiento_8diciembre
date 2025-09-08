'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MeterCategory } from '@prisma/client';

export default function EditMeterCategoryForm({ category }: { category: MeterCategory }) {
  const [minimumConsuption, setMinimumConsuption] = useState(category.minimumConsumption);
  const [minimumRate, setMinimumRate] = useState(category.minimumRate);
  const [additionalRate, setAdditionalRate] = useState(category.additionalRate);
  const [updatedAt] = useState(new Date().toISOString()); // se actualizará automáticamente

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch(`/api/admin/config/meter-categories/${category.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ minimumConsuption, minimumRate, additionalRate, updatedAt }),
    });

    if (res.ok) {
      router.push('/admin/config/meter-categories');
      router.refresh();
    } else {
      alert('Error al actualizar la categoría');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 bg-white p-6 rounded-lg shadow-md space-y-4 max-w-lg">
      <div>
        <label className="block text-sm font-medium text-gray-700">Nombre</label>
        <p className="mt-1 text-gray-900">{category.name}</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Descripción</label>
        <p className="mt-1 text-gray-900">{category.description || '—'}</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Consumo Mínimo</label>
        <input
          type="number"
          value={minimumConsuption}
          onChange={(e) => setMinimumConsuption(Number(e.target.value))}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Tarifa Mínima</label>
        <input
          type="number"
          value={minimumRate}
          onChange={(e) => setMinimumRate(Number(e.target.value))}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Tarifa Adicional</label>
        <input
          type="number"
          value={additionalRate}
          onChange={(e) => setAdditionalRate(Number(e.target.value))}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      <div className="flex justify-end gap-4 mt-6">
        <button
          type="button"
          onClick={() => router.push('/admin/config/meter-categories')}
          className="px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded-md bg-blue-600 text-white shadow hover:bg-blue-700"
        >
          Editar Categoría
        </button>
      </div>
    </form>
  );
}
