import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import { Metadata } from 'next';
import EditUserForm from '@/app/ui/admin/users/edit-form';

export const metadata: Metadata = {
  title: 'Editar Usuario',
};

export default async function EditUserPage({ params }: { params: { id: string } }) {
  const session = await auth();

  // Verificar que el usuario sea administrador
  if (!session?.user || session.user.role !== UserRole.ADMIN) {
    redirect('/login');
  }

  // Obtener los detalles del usuario
  const user = await prisma.user.findUnique({
    where: {
      id: parseInt(params.id),
      deletedAt: null,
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

  if (!user) {
    notFound();
  }

  return (
    <main className="w-full">
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Usuarios', href: '/admin/users' },
          {
            label: 'Editar Usuario',
            href: `/admin/users/${params.id}/edit`,
            active: true,
          },
        ]}
      />
      <EditUserForm user={user} />
    </main>
  );
}