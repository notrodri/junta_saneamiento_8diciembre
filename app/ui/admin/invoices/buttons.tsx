'use client';

import { Button } from "@/app/ui/button";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { DocumentIcon, PrinterIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

export function GenerateInvoiceButton({
  cycleId,
  disabled = false,
}: {
  cycleId: number;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateInvoices = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(
        `/api/admin/cycles/${cycleId}/generate-invoices`,
        {
          method: "POST",
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Error al generar las facturas");
      }

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al generar las facturas"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <Button
        onClick={handleGenerateInvoices}
        disabled={disabled || isLoading}
        className="flex items-center gap-2"
      >
        <DocumentIcon className="h-5 w-5" />
        {isLoading
          ? "Generando facturas..."
          : "Generar Facturas del Ciclo Actual"}
      </Button>
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  );
}

export function PrintCycleInvoices({ cycleId }: { cycleId: number }) {
  return (
    <Link
      href={`/admin/invoices/print/${cycleId}`}
      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      <PrinterIcon className="h-4 w-4" />
      <span>Imprimir Comprobantes</span>
    </Link>
  );
}