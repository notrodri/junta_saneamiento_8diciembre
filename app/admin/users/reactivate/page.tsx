import { auth } from '@/auth';
import { UserRole } from '@prisma/client';
import { redirect } from 'next/navigation';
import { Metadata } from 'next';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import ReactivateUserForm from '@/app/ui/admin/users/reactivate-form';

export const metadata: Metadata = {
  title: 'Reactivar Usuario',
};

export default async function ReactivateUserPage() {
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
            label: 'Reactivar Usuario',
            href: '/admin/users/reactivate',
            active: true,
          },
        ]}
      />
      <ReactivateUserForm />
    </main>
  );
}