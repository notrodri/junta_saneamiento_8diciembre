import { auth } from '@/auth';
import { prisma } from '@/app/lib/prisma';
import { UserRole } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import Breadcrumbs from '@/app/ui/components/breadcrumbs';
import { Metadata } from 'next';
import EditMeterCategoryForm from '@/app/ui/admin/meter-categories/edit-form';

export const metadata: Metadata = {
  title: 'Editar Categoría de Medidor',
};

export default async function EditMeterCategoryPage({ params }: { params: { id: string } }) {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.ADMIN) {
    redirect('/login');
  }

  const category = await prisma.meterCategory.findUnique({
    where: { id: parseInt(params.id) },
  });

  if (!category) {
    notFound();
  }

  return (
    <main className="w-full">
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Categorías de Medidores', href: '/admin/config/meter-categories' },
          { label: 'Editar Categoría', href: `/admin/config/meter-categories/${params.id}/edit`, active: true },
        ]}
      />
      <EditMeterCategoryForm category={category} />
    </main>
  );
}
