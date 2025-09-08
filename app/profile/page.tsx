import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { notFound, redirect } from 'next/navigation';
import ProfileForm from '@/app/ui/profile/profile-form';
import { Metadata } from 'next';
import { UserRole } from '@prisma/client';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';

export const metadata: Metadata = {
  title: 'Mi Perfil',
};

export default async function Page() {
  const session = await auth();
  
  if (!session?.user) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: {
      id: parseInt(session.user.id),
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      address: true,
      role: true,
    },
  });

  if (!user) {
    return notFound();
  }

  return (
    <main>
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Perfil', href: '/profile', active: true },
        ]}
      />
      <div className="rounded-md bg-gray-50 p-4 md:p-6">
        <ProfileForm
          id={user.id.toString()}
          firstName={user.firstName}
          lastName={user.lastName}
          email={user.email}
          phone={user.phone}
          address={user.address}
          role={user.role}
        />
      </div>
    </main>
  );
}