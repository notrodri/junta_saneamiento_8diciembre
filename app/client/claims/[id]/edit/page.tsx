import Form from '@/app/ui/client/claims/edit-form';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import { fetchClaimById, fetchClaimTypes } from '@/app/lib/data';
import { notFound } from 'next/navigation';
 
export default async function Page(props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    const id = params.id;
  const [claim, claimTypes] = await Promise.all([
    fetchClaimById(id),
    fetchClaimTypes(),
]);
if (!claim) {
    notFound();
  }
  return (
    <main>
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Reclamos', href: '/client/claims' },
          {
            label: 'Editar Reclamos',
            href: `/client/claims/${id}/edit`,
            active: true,
          },
        ]}
      />
    <Form claim={claim} claimTypes={claimTypes} />
    </main>
  );
}