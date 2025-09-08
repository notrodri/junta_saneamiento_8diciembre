import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import { Button } from '@/app/ui/button';
import Link from 'next/link';
import { PlusCircleIcon } from '@heroicons/react/24/outline';
import EditUserForm from '@/app/ui/secretary/users/edit-form';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Editar Usuario',
};

export default async function EditUserPage({ params }: { params: { id: string } }) {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.SECRETARY) {
    redirect('/login');
  }

  // Trae los detalles de usuarios
  const user = await prisma.user.findUnique({
    where: {
      id: parseInt(params.id),
    },
    select: {
      id: true,
      ci: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      address: true,
      role: true,
    },
  });

  if (!user || (user.role !== UserRole.CLIENT && user.role !== UserRole.PLUMBER)) {
    notFound();
  }

  return (
    <main className="w-full">
      <div className="flex w-full items-center justify-between">
        <Breadcrumbs
          breadcrumbs={[
            { label: 'Usuarios', href: '/secretary/users' },
            {
              label: 'Editar Usuario',
              href: `/secretary/users/${params.id}/edit`,
              active: true,
            },
          ]}
        />
        <Link
          href={`/secretary/meters/create?userId=${params.id}`}
          className="flex h-10 items-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <PlusCircleIcon className="w-5 h-5 mr-2" />
          <span>Agregar Medidor</span>
        </Link>
      </div>

      <EditUserForm
        id={user.id.toString()}
        ci={user.ci}
        firstName={user.firstName}
        lastName={user.lastName}
        email={user.email}
        phone={user.phone}
        address={user.address}
        role={user.role}
      />
    </main>
  );
}