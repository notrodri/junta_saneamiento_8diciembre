import { CurrencyDollarIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

export function PayInvoice({ id }: { id: string }) {
    return (
      <Link
        href={`/secretary/invoices/payment/${id}`}
        className="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
      >
        <CurrencyDollarIcon className="w-4 h-4 mr-2" />
        Pagar
      </Link>
    );
  }