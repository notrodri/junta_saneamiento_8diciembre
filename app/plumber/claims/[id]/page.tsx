import { prisma } from "@/app/lib/prisma";
import { formatDateToLocal } from "@/app/lib/utils";
import { ClaimStatus } from "@prisma/client";
import { auth } from "@/auth";
import { notFound, redirect } from "next/navigation";
import Breadcrumbs from "@/app/ui/components/breadcrumbs";
import Link from "next/link";
import { 
  MapPinIcon, 
  PhoneIcon, 
  CalendarIcon,
  ClockIcon,
  ChatBubbleLeftIcon,
} from "@heroicons/react/24/outline";

export default async function ClaimDetailsPage({ 
  params 
}: { 
  params: { id: string } 
}) {
  const session = await auth();

  // Verificar que el usuario es plomero
  if (!session?.user || session.user.role !== "PLUMBER") {
    redirect("/login");
  }

  // Trae reclamo con toda su información
  const claim = await prisma.claim.findUnique({
    where: {
      id: parseInt(params.id),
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
          email: true,
        },
      },
    },
  });

  if (!claim) {
    notFound();
  }

  // Estilos
  const getStatusStyle = (status: ClaimStatus) => {
    const styles = {
      OPEN: "bg-yellow-100 text-yellow-800",
      IN_PROCESS: "bg-blue-100 text-blue-800",
      RESOLVED: "bg-green-100 text-green-800",
      CLOSED: "bg-gray-100 text-gray-800",
      CANCELED: "bg-red-100 text-red-800",
    };
    return styles[status] || styles.OPEN;
  };

  return (
    <div className="w-full">
      <Breadcrumbs
        breadcrumbs={[
          { label: "Reclamos", href: "/plumber/claims" },
          { 
            label: "Detalles del Reclamo", 
            href: `/plumber/claims/${params.id}`, 
            active: true 
          },
        ]}
      />

      <div className="mt-6 bg-white rounded-lg shadow-md">
        {/* Sección títulos */}
        <div className="border-b border-gray-200 px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-semibold">Reclamo #{claim.id}</h1>
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusStyle(
                claim.status
              )}`}
            >
              {claim.status.replace("_", " ")}
            </span>
          </div>
          <p className="text-gray-500 mt-1">Tipo: {claim.type.name}</p>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Información del cliente */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h2 className="font-semibold text-lg mb-4">Información del Cliente</h2>
            <div className="space-y-3">
              <p className="text-lg font-medium">
                {claim.user.firstName} {claim.user.lastName}
              </p>
              <div className="flex items-center text-gray-600">
                <PhoneIcon className="w-5 h-5 mr-2" />
                {claim.user.phone || "Sin teléfono"}
              </div>
              <div className="flex items-start text-gray-600">
                <MapPinIcon className="w-5 h-5 mr-2 mt-1 flex-shrink-0" />
                <span>{claim.user.address || "Sin dirección"}</span>
              </div>
              <div className="text-gray-600">
                <span className="block text-sm">Email:</span>
                {claim.user.email}
              </div>
            </div>
          </div>

          {/* Detalles del reclamo */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h2 className="font-semibold text-lg mb-4">Detalles del Reclamo</h2>
            <div className="space-y-3">
              <div className="flex items-center text-gray-600">
                <CalendarIcon className="w-5 h-5 mr-2" />
                <span>Fecha de creación: {formatDateToLocal(claim.date.toISOString())}</span>
              </div>
              {claim.assignedAt && (
                <div className="flex items-center text-gray-600">
                  <ClockIcon className="w-5 h-5 mr-2" />
                  <span>Asignado el: {formatDateToLocal(claim.assignedAt.toISOString())}</span>
                </div>
              )}
              {claim.startedAt && (
                <div className="flex items-center text-gray-600">
                  <ClockIcon className="w-5 h-5 mr-2" />
                  <span>Iniciado el: {formatDateToLocal(claim.startedAt.toISOString())}</span>
                </div>
              )}
              {claim.completedAt && (
                <div className="flex items-center text-gray-600">
                  <ClockIcon className="w-5 h-5 mr-2" />
                  <span>Completado el: {formatDateToLocal(claim.completedAt.toISOString())}</span>
                </div>
              )}
            </div>
          </div>

          {/* Campo Descripción */}
          <div className="bg-gray-50 p-4 rounded-lg md:col-span-2">
            <h2 className="font-semibold text-lg mb-4">Descripción del Problema</h2>
            <div className="flex items-start space-x-2">
              <ChatBubbleLeftIcon className="w-5 h-5 text-gray-500 mt-1" />
              <p className="text-gray-700">{claim.description}</p>
            </div>
          </div>

          {/* Sección de notas */}
          {claim.notes && (
            <div className="bg-gray-50 p-4 rounded-lg md:col-span-2">
              <h2 className="font-semibold text-lg mb-4">Notas Adicionales</h2>
              <p className="text-gray-700">{claim.notes}</p>
            </div>
          )}
        </div>

        {/* Botones de acción */}
        <div className="border-t border-gray-200 px-6 py-4 flex justify-end space-x-4">
          <Link
            href="/plumber/claims"
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
          >
            Volver a la Lista
          </Link>
          <Link
            href={`/plumber/claims/${claim.id}/edit`}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-md hover:bg-blue-600"
          >
            Editar Reclamo
          </Link>
        </div>
      </div>
    </div>
  );
}