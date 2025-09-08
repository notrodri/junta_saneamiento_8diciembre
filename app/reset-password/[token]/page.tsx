import { lusitana } from '@/app/ui/fonts';
import ResetPasswordForm from '@/app/ui/auth/reset-password-form';
import { redirect } from 'next/navigation';
import { prisma } from '@/app/lib/prisma';

export default async function ResetPasswordPage({ 
  params 
}: { 
  params: { token: string } 
}) {
  // Verificar si el token es válido y no ha expirado
  const resetToken = await prisma.passwordReset.findUnique({
    where: {
      token: params.token,
      expires: {
        gt: new Date()
      }
    }
  });

  if (!resetToken) {
    redirect('/forgot-password?message=El enlace de recuperación ha expirado o es inválido');
  }

  return (
    <main className="flex items-center justify-center md:h-screen">
      <div className="relative mx-auto flex w-full max-w-[400px] flex-col space-y-2.5 p-4 md:-mt-32">
        <div className="flex h-20 w-full items-center justify-center rounded-lg bg-blue-500 p-3 md:h-36">
          <div className="w-32 text-white md:w-36 text-center text-2xl font-bold">
            Restablecer Contraseña
          </div>
        </div>
        <div className="flex flex-col space-y-2">
          <ResetPasswordForm token={params.token} />
        </div>
      </div>
    </main>
  );
}