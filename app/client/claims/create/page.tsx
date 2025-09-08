import CreateClaimForm from '@/app/ui/client/claims/create-form';
import { fetchClaimTypes } from '@/app/lib/data';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { Metadata } from 'next';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';

export const metadata: Metadata = {
  title: 'Crear Reclamo',
};

export default async function CreateClaimPage() {
  const session = await auth();
  const claimTypes = await fetchClaimTypes();

  if (!session?.user) {
    redirect('/login');
  }

  return (
    <main className="flex min-h-screen flex-col p-6">
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Reclamos', href: '/client/claims' },
          {
            label: 'Crear Reclamos',
            href: `/client/claims/create`,
            active: true, 
          },
        ]}
      />
      <div className="flex h-full flex-col gap-8 md:gap-10">
        <div className="flex justify-between">
          <h1 className="text-2xl font-bold">Crear Nuevo Reclamo</h1>
        </div>
        <CreateClaimForm claimTypes={claimTypes} />
      </div>
    </main>
  );
}