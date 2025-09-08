import { fetchAllClaims } from "@/app/lib/data";
import { formatDateToLocal } from "@/app/lib/utils";
import { ClaimStatus } from "@prisma/client";
import {
  CreateClaim,
  UpdateClaim,
  DeleteClaim,
} from "@/app/ui/secretary/claims/buttons";

export default async function ClaimsPage() {
  const claims = await fetchAllClaims();

  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-between">
        <h1 className="text-2xl font-bold">Gestión de Reclamos</h1>
        <CreateClaim />
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 md:mt-8"></div>

      {/* Vista móvil */}
      <div className="md:hidden">
        {claims.map((claim) => (
          <div
            key={claim.id}
            className="mb-2 w-full rounded-lg border border-gray-200 bg-white p-4 shadow hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <div className="mb-2">
                  <p className="font-medium">{claim.type.name}</p>
                  <p className="text-sm text-gray-500">
                    {formatDateToLocal(claim.date.toISOString())}
                  </p>
                </div>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {claim.description}
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Cliente: {claim.user.firstName} {claim.user.lastName}
                </p>
                <p className="text-sm text-gray-600">
                  Plomero:{" "}
                  {claim.plumber
                    ? `${claim.plumber.firstName} ${claim.plumber.lastName}`
                    : "No asignado"}
                </p>
              </div>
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
            </div>
            <div className="flex w-full items-center justify-end pt-4">
              <div className="flex gap-2">
                <UpdateClaim id={claim.id.toString()} />
                <DeleteClaim id={claim.id.toString()} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Vista de escritorio */}
      <div className="hidden md:block bg-white rounded-lg shadow">
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full align-middle">
            <div className="overflow-hidden">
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
                      Descripción
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Plomero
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
                    <tr key={claim.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {formatDateToLocal(claim.date.toISOString())}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {`${claim.user.firstName} ${claim.user.lastName}`}
                        <br />
                        <span className="text-sm text-gray-500">
                          CI: {claim.user.ci}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {claim.type.name}
                      </td>
                      <td className="px-6 py-4">
                        <div className="max-w-xs overflow-hidden text-ellipsis">
                          {claim.description}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {claim.plumber ? (
                          <span className="text-gray-900">
                            {`${claim.plumber.firstName} ${claim.plumber.lastName}`}
                            {claim.assignedAt && (
                              <span className="block text-sm text-gray-500">
                                Asignado:{" "}
                                {formatDateToLocal(
                                  claim.assignedAt.toISOString()
                                )}
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="text-gray-500 italic">
                            No asignado
                          </span>
                        )}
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
                      <td className="whitespace-nowrap py-3 pl-3 pr-3">
                        <div className="flex justify-center gap-3">
                          <div className="flex justify-center gap-3">
                            <UpdateClaim id={claim.id.toString()} />
                            <DeleteClaim id={claim.id.toString()} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
