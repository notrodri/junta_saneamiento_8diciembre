import ForgotPasswordForm from '@/app/ui/auth/forgot-password-form';
import Link from 'next/link';

export default function ForgotPasswordPage({
  searchParams,
}: {
  searchParams?: { message?: string };
}) {
  return (
    <main className="flex items-center justify-center md:h-screen">
      <div className="relative mx-auto flex w-full max-w-[400px] flex-col space-y-2.5 p-4 md:-mt-32">
        <div className="flex h-20 w-full items-center justify-center rounded-lg bg-blue-500 p-3 md:h-36">
          <div className="w-32 text-white md:w-36 text-center text-2xl font-bold">
            Recuperar Contraseña
          </div>
        </div>
        <div className="flex flex-col space-y-2">
          {searchParams?.message && (
            <div className="flex items-center justify-center space-x-1 rounded-md bg-blue-50 p-3 text-sm text-blue-500">
              <p>{searchParams.message}</p>
            </div>
          )}
          <ForgotPasswordForm />
          <div className="flex justify-center text-sm">
            <Link href="/login" className="text-blue-500 hover:text-blue-600">
              Volver al inicio de sesión
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}