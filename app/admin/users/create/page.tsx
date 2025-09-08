import { auth } from '@/auth';
import { UserRole } from '@prisma/client';
import { redirect } from 'next/navigation';
import CreateUserForm from '@/app/ui/admin/users/create-form';
import { Metadata } from 'next';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';

export const metadata: Metadata = {
  title: 'Crear Usuario',
};

export default async function CreateUserPage() {
  const session = await auth();

  // Verificar que el usuario sea administrador
  if (!session?.user || session.user.role !== UserRole.ADMIN) {
    redirect('/login');
  }

  return (
    <main className="w-full">
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Usuarios', href: '/admin/users' },
          {
            label: 'Crear Usuario',
            href: '/admin/users/create',
            active: true,
          },
        ]}
      />
      <CreateUserForm />
    </main>
  );
}