import { lusitana } from '@/app/ui/fonts';
import { prisma } from '@/app/lib/prisma';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { UserRole } from '@prisma/client';
import ErssanConfigForm from '@/app/ui/admin/erssan-config-form';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Configuración ERSSAN',
};

export default async function ErssanConfigPage() {
  const session = await auth();
  
  // Verificar que el usuario sea administrador
  if (!session?.user || session.user.role !== UserRole.ADMIN) {
    redirect('/dashboard');
  }

  // Obtener la configuración actual
  const erssanConfig = await prisma.systemConfig.findUnique({
    where: { key: 'ERSSAN_FEE_PERCENTAGE' },
  });

  if (!erssanConfig) {
    throw new Error('Configuración de ERSSAN no encontrada');
  }

  return (
    <main className="flex min-h-screen flex-col p-6">
      <div className="flex h-full flex-col gap-8 md:gap-10">
        <div className="flex justify-between">
          <h1 className={`${lusitana.className} text-2xl font-bold`}>
            Configuración de Porcentaje ERSSAN
          </h1>
        </div>
        
        <div className="flex rounded-md bg-gray-50 p-6">
          <div className="mx-1 max-w-lg">
            <ErssanConfigForm initialValue={Number(erssanConfig.value)} />
          </div>
        </div>
      </div>
    </main>
  );
}