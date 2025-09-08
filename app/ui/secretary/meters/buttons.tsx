'use client';
import {
  PencilIcon,
  PlusIcon,
  TrashIcon,
  EyeIcon,
  ArrowUturnLeftIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function CreateMeter() {
  return (
    <Link
      href="/secretary/meters/create"
      className="flex h-10 items-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      <span className="hidden md:block">Crear medidor</span>{" "}
      <PlusIcon className="h-5 md:ml-4" />
    </Link>
  );
}

export function UpdateMeterButton({ id }: { id: string }) {
  return (
    <Link
      href={`/secretary/meters/${id}/edit`}
      className="flex items-center gap-2 text-white bg-blue-500 px-4 py-2 rounded-lg hover:bg-blue-600"
    >
      <span className="hidden md:block">Editar</span>{" "}
      <PencilIcon className="w-5 h-5 md:ml-4" />
    </Link>
  );
}

export function BackToMeters() {
  return (
    <Link
      href="/secretary/meters"
      className="hidden md:flex items-center gap-2 bg-gray-100 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-200"
    >
      <span>Atras</span>
      <ArrowUturnLeftIcon className="w-5 h-5 ml-4" />
    </Link>
  );
}

export function UpdateMeter({ id }: { id: string }) {
  return (
    <Link
      href={`/secretary/meters/${id}/edit`}
      className="rounded-md border p-2 hover:bg-gray-100"
    >
      <PencilIcon className="w-5" />
    </Link>
  );
}

export function ReadMeter({ id }: { id: string }) {
  return (
    <Link
      href={`/secretary/meters/${id}`}
      className="rounded-md border p-2 hover:bg-gray-100"
    >
      <EyeIcon className="w-5" />
    </Link>
  );
}


export function DeleteMeter({ id }: { id: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm('¿Está seguro que desea eliminar este medidor? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      setIsDeleting(true);
      const response = await fetch(`/api/secretary/meters/${id}/delete`, {
        method: 'PATCH',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Error al eliminar el medidor');
      }

      router.refresh();
    } catch (error) {
      console.error('Error:', error);
      alert(error instanceof Error ? error.message : 'Error al eliminar el medidor');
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