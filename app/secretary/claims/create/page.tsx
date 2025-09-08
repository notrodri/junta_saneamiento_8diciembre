import CreateClaimForm from '@/app/ui/secretary/claims/create-form';
import { fetchClaimTypes } from '@/app/lib/data';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { Metadata } from 'next';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import { prisma } from '@/app/lib/prisma';
import { UserRole } from '@prisma/client';

export const metadata: Metadata = {
  title: 'Crear Reclamo',
};

export default async function CreateClaimPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Trae tipos de reclamo y plomeros
  const [claimTypes, plumbers] = await Promise.all([
    fetchClaimTypes(),
    prisma.user.findMany({
      where: {
        role: UserRole.PLUMBER
      },
      select: {
        id: true,
        firstName: true,
        lastName: true
      },
      orderBy: {
        firstName: 'asc'
      }
    })
  ]);

  return (
    <main className="flex min-h-screen flex-col p-6">
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Reclamos', href: '/secretary/claims' },
          {
            label: 'Crear Reclamos',
            href: `/secretary/claims/create`,
            active: true, 
          },
        ]}
      />
      <div className="flex h-full flex-col gap-8 md:gap-10">
        <div className="flex justify-between">
          <h1 className="text-2xl font-bold">Crear Nuevo Reclamo</h1>
        </div>
        <CreateClaimForm 
          claimTypes={claimTypes} 
          plumbers={plumbers}
        />
      </div>
    </main>
  );
}