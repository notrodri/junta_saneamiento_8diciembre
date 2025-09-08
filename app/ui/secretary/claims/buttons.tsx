'use client';

import { PencilIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function CreateClaim() {
  return (
    <Link
      href="/secretary/claims/create"
      className="flex h-10 items-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      <span className="hidden md:block">Crear reclamo</span>{' '}
      <PlusIcon className="h-5 md:ml-4" />
    </Link>
  );
}

export function UpdateClaim({ id }: { id: string }) {
  return (  
    <Link
    href={`/secretary/claims/${id}/edit`}
      className="rounded-md border p-2 hover:bg-gray-100"
    >
      <PencilIcon className="w-5" />
    </Link>
  );
}

export function DeleteClaim({ id }: { id: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm('¿Está seguro que desea eliminar este reclamo?')) {
      return;
    }

    try {
      setIsDeleting(true);
      const response = await fetch(`/api/secretary/claims/${id}/delete`, {
        method: 'PATCH',
      });

      if (!response.ok) {
        throw new Error('Error al eliminar el reclamo');
      }

      router.refresh();
    } catch (error) {
      console.error('Error:', error);
      alert('Error al eliminar el reclamo');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      className="rounded-md border p-2 hover:bg-gray-100"
      disabled={isDeleting}
    >
      <TrashIcon className={`w-5 ${isDeleting ? 'text-gray-400' : ''}`} />
    </button>
  );
}