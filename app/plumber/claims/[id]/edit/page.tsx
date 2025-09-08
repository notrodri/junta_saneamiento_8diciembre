import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import EditClaimForm from '@/app/ui/plumber/claims/edit-form';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Editar Estado de Reclamo',
};

export default async function EditClaimPage({ params }: { params: { id: string } }) {
  const session = await auth();

  // Verificar que el usuario sea plomero
  if (!session?.user || session.user.role !== UserRole.PLUMBER) {
    redirect('/login');
  }

  // Trae reclamo con su información
  const claim = await prisma.claim.findUnique({
    where: {
      id: parseInt(params.id),
      plumberId: parseInt(session.user.id), 
    },
    include: {
      type: true,
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
          address: true,
        }
      }
    }
  });

  if (!claim) {
    notFound();
  }

  return (
    <main className="w-full">
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Reclamos', href: '/plumber/claims' },
          {
            label: 'Editar Estado',
            href: `/plumber/claims/${params.id}/edit`,
            active: true,
          },
        ]}
      />
      <EditClaimForm claim={claim} />
    </main>
  );
}