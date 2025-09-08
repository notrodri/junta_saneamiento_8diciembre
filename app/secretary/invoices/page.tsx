"use client";

import { useState } from "react";
import { UserRole, InvoiceStatus, WarningStatus } from "@prisma/client";
import { formatCurrency } from "@/app/lib/utils";
import { XMarkIcon, MagnifyingGlassCircleIcon } from "@heroicons/react/24/outline";
import { Button } from "@/app/ui/button";
import { lusitana } from "@/app/ui/fonts";
import { useRouter } from "next/navigation";

interface User {
  id: number;
  ci: string;
  firstName: string;
  lastName: string;
}

interface Invoice {
  id: number;
  issueDate: Date;
  totalAmount: number;
  status: InvoiceStatus;
  previousDebt: number;
  warningStatus: WarningStatus;
  meter: {
    number: string | null;
  };
}

export default function InvoicesPage() {
  const router = useRouter();
  const [searchCi, setSearchCi] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch() {
    if (!searchCi.trim()) return;
    setIsSearching(true);
    setSearchResults([]);
    setError(null);

    try {
      const response = await fetch(`/api/secretary/users/search?ci=${searchCi}`);
      if (!response.ok) throw new Error('Error en la búsqueda');
      const data = await response.json();
      
      if (data.users.length === 0) {
        setError('No se encontró ningún cliente con esa cédula de identidad');
      } else {
        setSearchResults(data.users);
      }
    } catch (err) {
      setError('Error al buscar cliente');
    } finally {
      setIsSearching(false);
    }
  }

  async function handleUserSelect(user: User) {
    setSelectedUser(user);
    setSearchResults([]);
    setSearchCi('');

    try {
      const response = await fetch(`/api/secretary/invoices/pending/${user.id}`);
      if (!response.ok) throw new Error('Error al cargar las facturas');
      const data = await response.json();
      setInvoices(data.invoices);
    } catch (err) {
      setError('Error al cargar las facturas');
    }
  }

  function getStatusStyle(status: WarningStatus) {
    switch (status) {
      case "NORMAL":
        return "bg-green-100 text-green-800";
      case "LAST_WARNING":
        return "bg-yellow-100 text-yellow-800";
      case "DISCONNECTION":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  }

  function getStatusText(status: WarningStatus) {
    switch (status) {
      case "NORMAL":
        return "Normal";
      case "LAST_WARNING":
        return "Último Aviso";
      case "DISCONNECTION":
        return "Desconexión";
      default:
        return status;
    }
  }

  // Función para manejar el pago
  const handlePayment = (invoiceId: number) => {
    router.push(`/secretary/invoices/payment/${invoiceId}`);
  };

  return (
    <div className="w-full">
      <div className="flex flex-col gap-4">
        <h1 className={`${lusitana.className} text-2xl`}>Gestión de Pagos</h1>

        {/* Búsqueda por CI */}
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="relative">
            <div className="flex gap-2">
              <input
                type="text"
                value={searchCi}
                onChange={(e) => setSearchCi(e.target.value)}
                placeholder="Buscar por CI"
                className="w-full max-w-md rounded-md border border-gray-300 py-2 pl-10 text-sm"
                disabled={isSearching}
              />
              <Button
                onClick={handleSearch}
                disabled={!searchCi.trim() || isSearching}
              >
                {isSearching ? 'Buscando...' : 'Buscar'}
              </Button>
            </div>
            <MagnifyingGlassCircleIcon className="absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500" />
          </div>

          {/* Resultados de búsqueda */}
          {searchResults.length > 0 && !selectedUser && (
            <div className="mt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Resultados</h4>
              <div className="space-y-2">
                {searchResults.map((user) => (
                  <div
                    key={user.id}
                    className="p-3 rounded-md border border-gray-200 hover:bg-gray-50 cursor-pointer"
                    onClick={() => handleUserSelect(user)}
                  >
                    <p className="font-medium">{user.firstName} {user.lastName}</p>
                    <p className="text-sm text-gray-600">CI: {user.ci}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Usuario seleccionado y sus facturas */}
        {selectedUser && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-semibold">
                  {selectedUser.firstName} {selectedUser.lastName}
                </h2>
                <p className="text-sm text-gray-600">CI: {selectedUser.ci}</p>
              </div>
              <button
                onClick={() => {
                  setSelectedUser(null);
                  setInvoices([]);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {invoices.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fecha
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Medidor
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Monto
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Deuda Anterior
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total a Pagar
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Estado
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {invoices.map((invoice) => (
                      <tr key={invoice.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          {new Date(invoice.issueDate).toLocaleDateString('es-PY')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {invoice.meter.number || 'Sin número'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {formatCurrency(invoice.totalAmount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {formatCurrency(invoice.previousDebt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap font-medium">
                          {formatCurrency(invoice.totalAmount + invoice.previousDebt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                              invoice.warningStatus
                            )}`}
                          >
                            {getStatusText(invoice.warningStatus)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => handlePayment(invoice.id)}
                            className="text-blue-600 hover:text-blue-900 font-medium"
                          >
                            Registrar Pago
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">
                No hay facturas pendientes
              </p>
            )}
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}