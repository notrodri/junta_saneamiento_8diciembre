'use client';

import { useState } from 'react';
import { Button } from '@/app/ui/button';
import { useRouter } from 'next/navigation';
import { PlusIcon } from '@heroicons/react/24/outline';

export default function CreateYearCycles({ year }: { year: number }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  async function handleCreateCycles() {
    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/admin/cycles/create-year', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ year }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Error al crear los ciclos');
      }

      setMessage({
        type: 'success',
        text: 'Ciclos creados exitosamente'
      });
      
      // Refrescar la página después de un breve delay
      setTimeout(() => {
        router.refresh();
      }, 1500);

    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error al crear los ciclos'
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-4">
      {message && (
        <div className={`px-4 py-2 rounded-md ${
          message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {message.text}
        </div>
      )}
      <Button
        onClick={handleCreateCycles}
        disabled={loading}
        className="flex items-center gap-2"
      >
        <PlusIcon className="h-5 w-5" />
        <span>{loading ? 'Creando...' : `Crear Ciclos ${year}`}</span>
      </Button>
    </div>
  );
}