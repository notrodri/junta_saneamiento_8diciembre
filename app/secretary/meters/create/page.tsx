import { auth } from '@/auth';
import { UserRole } from '@prisma/client';
import { redirect } from 'next/navigation';
import { prisma } from '@/app/lib/prisma';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import CreateMeterForm from '@/app/ui/secretary/meters/create-form';
import { Metadata } from 'next';

export const metadata: Metadata = { 
  title: 'Crear Medidor',
};

export default async function CreateMeterPage({
  searchParams,
}: {
  searchParams?: {
    userId?: string;
  };
}) {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.SECRETARY) {
    redirect('/login');
  }

  // Trae categoría de medidores
  const categories = await prisma.meterCategory.findMany({
    orderBy: {
      name: 'asc'
    }
  });

  // Si userId ya tenemos, trae los detalles
  let preselectedUser = null;
  if (searchParams?.userId) {
    const user = await prisma.user.findUnique({
      where: {
        id: parseInt(searchParams.userId),
        role: UserRole.CLIENT
      },
      select: {
        id: true,
        ci: true,
        firstName: true,
        lastName: true,
      }
    });

    if (user) {
      preselectedUser = {
        id: user.id,
        ci: user.ci,
        firstName: user.firstName,
        lastName: user.lastName,
      };
    }
  }

  return (
    <main className="w-full">
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Medidores', href: '/secretary/meters' },
          {
            label: 'Crear Medidor',
            href: '/secretary/meters/create',
            active: true,
          },
        ]}
      />
      <CreateMeterForm 
        categories={categories} 
        preselectedUser={preselectedUser} 
      />
    </main>
  );
}