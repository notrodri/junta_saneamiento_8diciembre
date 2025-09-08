import { prisma } from "@/app/lib/prisma";
import { formatDateToLocal } from "@/app/lib/utils";
import { ClaimStatus } from "@prisma/client";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Breadcrumbs from "@/app/ui/components/breadcrumbs";
import Link from "next/link";
import { PencilIcon, EyeIcon } from "@heroicons/react/24/outline";

export default async function PlumberClaimsPage() {
  const session = await auth();

  // Verificar que el usuario es plomero
  if (!session?.user || session.user.role !== "PLUMBER") {
    redirect("/login");
  }

  // Trae reclamos asignados a este plomero
  const claims = await prisma.claim.findMany({
    where: {
      plumberId: parseInt(session.user.id),
    },
    include: {
      type: true,
      user: {
        select: {
          firstName: true,
          lastName: true,
          phone: true,
          address: true,
        },
      },
    },
    orderBy: {
      date: "desc",
    },
  });

  return (
    <div className="w-full">
      <Breadcrumbs
        breadcrumbs={[
          { label: "Reclamos", href: "/plumber/claims", active: true },
        ]}
      />

      <div className="mt-6 flow-root">
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full align-middle">
            <div className="overflow-hidden rounded-lg bg-gray-50 p-2 md:pt-0">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fecha
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tipo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ubicación
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {claims.map((claim) => (
                    <tr key={claim.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {formatDateToLocal(claim.date.toISOString())}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {claim.user.firstName} {claim.user.lastName}
                          </span>
                          <span className="text-sm text-gray-500">
                            {claim.user.phone || "Sin teléfono"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {claim.type.name}
                      </td>
                      <td className="px-6 py-4">
                        <div className="max-w-xs">
                          {claim.user.address || "Sin dirección"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                          ${
                            claim.status === ClaimStatus.OPEN
                              ? "bg-yellow-100 text-yellow-800"
                              : claim.status === ClaimStatus.IN_PROCESS
                              ? "bg-blue-100 text-blue-800"
                              : claim.status === ClaimStatus.RESOLVED
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {claim.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex justify-center space-x-3">
                          <Link
                            href={`/plumber/claims/${claim.id}`}
                            className="rounded-md border p-2 hover:bg-gray-100"
                          >
                            <EyeIcon className="w-5" />
                          </Link>
                          <Link
                            href={`/plumber/claims/${claim.id}/edit`}
                            className="rounded-md border p-2 hover:bg-gray-100"
                          >
                            <PencilIcon className="w-5" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {claims.length === 0 && (
                <div className="text-center py-10">
                  <p className="text-gray-500">
                    No hay reclamos asignados en este momento.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}   