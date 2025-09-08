import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole, CycleStatus } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import { Metadata } from 'next';
import EditCycleForm from '@/app/ui/admin/cycles/edit-form';

export const metadata: Metadata = {
  title: 'Editar Ciclo',
};

export default async function EditCyclePage({ params }: { params: { id: string } }) {
  const session = await auth();

  // Verificar que el usuario sea administrador
  if (!session?.user || session.user.role !== UserRole.ADMIN) {
    redirect('/login');
  }

  // Obtener el ciclo a editar
  const cycle = await prisma.cycle.findUnique({
    where: {
      id: parseInt(params.id),
    },
  });

  if (!cycle) {
    notFound();
  }

  // Obtener el ciclo activo actual (si existe)
  const activeCycle = await prisma.cycle.findFirst({
    where: {
      status: CycleStatus.ACTIVE,
    },
  });

  return (
    <main className="w-full">
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Ciclos', href: '/admin/cycles' },
          {
            label: 'Editar Ciclo',
            href: `/admin/cycles/${params.id}/edit`,
            active: true,
          },
        ]}
      />
      <EditCycleForm 
        cycle={cycle} 
        activeCycle={activeCycle} 
      />
    </main>
  );
}