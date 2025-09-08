import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole, ReadingStatus } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import EditReadingForm from '@/app/ui/secretary/readings/edit-form';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Verificar Lectura',
};

export default async function EditReadingPage({ params }: { params: { id: string } }) {
  const session = await auth();

  // Verificar que el usuario sea secretario
  if (!session?.user || session.user.role !== UserRole.SECRETARY) {
    redirect('/login');
  }

  // Obtener la lectura con sus relaciones
  const reading = await prisma.reading.findUnique({
    where: {
      id: parseInt(params.id),
      status: ReadingStatus.DRAFT, // Solo lecturas en borrador
    },
    include: {
      meter: {
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              ci: true,
            },
          },
        },
      },
      recordedBy: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
    },
  });

  if (!reading) {
    notFound();
  }

  return (
    <main className="w-full">
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Lecturas', href: '/secretary/readings' },
          {
            label: 'Verificar Lectura',
            href: `/secretary/readings/${params.id}/edit`,
            active: true,
          },
        ]}
      />
      <EditReadingForm reading={reading} />
    </main>
  );
}