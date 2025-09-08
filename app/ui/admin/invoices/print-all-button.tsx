'use client';

export default function PrintAllButton() {
  return (
    <button
      onClick={() => window.print()}
      className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
    >
      Imprimir Todos los Comprobantes
    </button>
  );
}