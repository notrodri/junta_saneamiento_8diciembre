import { prisma } from "@/app/lib/prisma";
import { formatDateToLocal } from "@/app/lib/utils";
import { UserRole } from "@prisma/client";
import Link from "next/link";
import { Metadata } from "next";
import Breadcrumbs from "@/app/ui/components/breadcrumbs";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import {
  CreateUser,
  UpdateUser,
  ReadUser,
  DeleteUser,
} from "@/app/ui/admin/users/buttons";

export const metadata: Metadata = {
  title: "Gestión de Usuarios",
};

export default async function UsersPage() {
  const session = await auth();

  // Verificar si el usuario es administrador
  if (!session?.user || session.user.role !== UserRole.ADMIN) {
    redirect("/login");
  }

  // Trae todos los roles
  const users = await prisma.user.findMany({
    where: {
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

  // Estilo de roles
  const getRoleBadgeStyle = (role: UserRole) => {
    const styles = {
      [UserRole.ADMIN]: "bg-purple-100 text-purple-800",
      [UserRole.SECRETARY]: "bg-blue-100 text-blue-800",
      [UserRole.PLUMBER]: "bg-cyan-100 text-cyan-800",
      [UserRole.CLIENT]: "bg-green-100 text-green-800",
      [UserRole.ACCOUNTANT]: "bg-yellow-100 text-yellow-800",
    };
    return styles[role] || "bg-gray-100 text-gray-800";
  };

  // Estilo de roles
  const getRoleDisplayName = (role: UserRole) => {
    const displayNames = {
      [UserRole.ADMIN]: "Administrador",
      [UserRole.SECRETARY]: "Secretario",
      [UserRole.PLUMBER]: "Plomero",
      [UserRole.CLIENT]: "Cliente",
      [UserRole.ACCOUNTANT]: "Contador",
    };
    return displayNames[role] || role;
  };

  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-between">
        <Breadcrumbs
          breadcrumbs={[
            { label: "Usuarios", href: "/admin/users", active: true },
          ]}
        />
        <div className="flex justify-between items-center mb-6 gap-2">
            <Link
              href={`/admin/users/reactivate`}
              className="flex items-center gap-2 text-white bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700"
            >
              <span>Reactivar usuario eliminado</span>
            </Link>
        <CreateUser />
      </div>
      </div>
      

      <div className="mt-4 flex items-center justify-between gap-2 md:mt-8">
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
                      Fecha Registro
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
                        <div className="flex flex-col">
                          <span>{user.email}</span>
                          {user.phone && (
                            <span className="text-sm text-gray-500">
                              {user.phone}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                          ${getRoleBadgeStyle(user.role)}`}
                        >
                          {getRoleDisplayName(user.role)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {formatDateToLocal(user.registeredAt.toISOString())}
                      </td>
                      <td className="whitespace-nowrap py-3 pl-3 pr-3">
                        <div className="flex justify-center gap-3">
                          <ReadUser id={user.id.toString()} />
                          <UpdateUser id={user.id.toString()} />
                          <DeleteUser id={user.id.toString()} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {users.length === 0 && (
                <div className="text-center py-10">
                  <p className="text-gray-500">No hay usuarios registrados</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}