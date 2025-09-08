import { auth } from '@/auth';
import { UserRole } from '@prisma/client';
import { redirect } from 'next/navigation';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import CreateUserForm from '@/app/ui/secretary/users/create-form';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Crear Usuario',
};

export default async function CreateUserPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.SECRETARY) {
    redirect('/login');
  }

  return (
    <main className="w-full">
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Usuarios', href: '/secretary/users' },
          {
            label: 'Crear Usuario',
            href: '/secretary/users/create',
            active: true,
          },
        ]}
      />
      <CreateUserForm />
    </main>
  );
}