'use client';

import { ArrowDownTrayIcon } from "@heroicons/react/24/outline";
import { Button } from "@/app/ui/button";

interface Payment {
  period: string;
  meterNumber: string;
  category: string;
  paymentDate: string;
  receiptNumber: string;
  method: string;
  amount: number;
}

export default function DownloadCSVButton({ payments }: { payments: Payment[] }) {
  const downloadCSV = () => {
    // Encabezados del CSV
    const headers = [
      'Periodo',
      'Medidor',
      'Categoría',
      'Fecha de Pago',
      'Número de Recibo',
      'Método de Pago',
      'Monto'
    ];

    // Convertir los datos a filas de CSV
    const rows = payments.map(payment => [
      payment.period,
      payment.meterNumber,
      payment.category,
      payment.paymentDate,
      payment.receiptNumber,
      payment.method,
      payment.amount.toString()
    ]);

    // Combinar encabezados y filas
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    // Crear el blob y descargar
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `historial_pagos_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Button
      onClick={downloadCSV}
      className="flex items-center gap-2"
    >
      <ArrowDownTrayIcon className="h-4 w-4" />
      Descargar CSV
    </Button>
  );
}