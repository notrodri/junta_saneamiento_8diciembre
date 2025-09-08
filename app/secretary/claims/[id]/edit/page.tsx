import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import EditClaimForm from '@/app/ui/secretary/claims/edit-form';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Editar Reclamo',
};

export default async function EditClaimPage({ params }: { params: { id: string } }) {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.SECRETARY) {
    redirect('/login');
  }

  // Trae reclamo, tipo de reclamos y plomeros
  const [claim, claimTypes, plumbers] = await Promise.all([
    prisma.claim.findUnique({
      where: {
        id: parseInt(params.id),
      },
      include: {
        type: true,
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          }
        },
        plumber: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          }
        }
      }
    }),
    prisma.claimType.findMany({
      orderBy: {
        name: 'asc',
      }
    }),
    prisma.user.findMany({
      where: {
        role: UserRole.PLUMBER
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
      orderBy: {
        firstName: 'asc',
      }
    })
  ]);

  if (!claim) {
    notFound();
  }

  return (
    <main className="w-full">
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Reclamos', href: '/secretary/claims' },
          {
            label: 'Editar Reclamo',
            href: `/secretary/claims/${params.id}/edit`,
            active: true,
          },
        ]}
      />
      <EditClaimForm 
        claim={claim}
        claimTypes={claimTypes}
        plumbers={plumbers}
      />
    </main>
  );
}