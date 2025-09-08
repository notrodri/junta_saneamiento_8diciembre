import { prisma } from "@/app/lib/prisma";
import { formatDateToLocal } from "@/app/lib/utils";
import { UserRole } from "@prisma/client";
import Link from "next/link";
import { Metadata } from "next";
import Breadcrumbs from "@/app/ui/components/breadcrumbs";
import { PlusIcon } from "@heroicons/react/24/outline";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import {
  CreateUser,
  UpdateUser,
  ReadUser,
  DeleteUser,
} from "@/app/ui/secretary/users/buttons";


export const metadata: Metadata = {
  title: "Gestión de Usuarios",
};

export default async function UsersPage() {
  const session = await auth();

  // Verificar que el usuario es secretary
  if (!session?.user || session.user.role !== UserRole.SECRETARY) {
    redirect("/login");
  }

  // Trae a usuarios que el secretario puede manejar (PLUMBER y CLIENT)
  const users = await prisma.user.findMany({
    where: {
      role: {
        in: [UserRole.PLUMBER, UserRole.CLIENT],
      },
      deletedAt: null,
    },
    orderBy: {
      registeredAt: "desc",
    },
    select: {
      id: true,
      ci: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      role: true,
      registeredAt: true,
      meters: {
        select: {
          id: true,
        },
      },
    },
  });

  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-between">
        <Breadcrumbs
          breadcrumbs={[
            { label: "Usuarios", href: "/secretary/users", active: true },
          ]}
        />
        <CreateUser />
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 md:mt-8">
        {/*Buscar en un futuro */}
      </div>
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full align-middle">
          <div className="overflow-hidden">
            <div className="mt-6 bg-white rounded-lg shadow">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      CI
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nombre
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rol
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Medidores
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">{user.ci}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {`${user.firstName} ${user.lastName}`}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {user.email}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                    ${
                      user.role === UserRole.CLIENT
                        ? "bg-green-100 text-green-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                        >
                          {user.role === UserRole.CLIENT
                            ? "Cliente"
                            : "Plomero"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {user.meters.length}
                      </td>
                      <td className="whitespace-nowrap py-3 pl-3 pr-3">
                        <div className="flex justify-center gap-3">
                          <div className="flex justify-center gap-3">
                            <ReadUser id={user.id.toString()} />
                            <UpdateUser id={user.id.toString()} />
                            <DeleteUser id={user.id.toString()} />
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
