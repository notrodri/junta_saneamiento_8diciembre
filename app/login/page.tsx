import AcmeLogo from "@/app/ui/logo";
import LoginForm from "@/app/ui/login-form";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: { message?: string };
}) {
  const session = await auth();

  if (session?.user) {
    redirect("/profile");
  }

  return (
    <main className="flex items-center justify-center md:h-screen">
      <div className="relative mx-auto flex w-full max-w-[400px] flex-col p-4">
        <div className="flex items-center justify-center rounded-lg bg-blue-500 p-3 md:h-36 w-full">
          <h1 className="text-white text-center text-2xl md:text-3xl font-semibold">
            Junta 8 de Diciembre
          </h1>
        </div>
        <div className="flex flex-col space-y-2">
          {searchParams?.message === "password_updated" && (
            <div className="flex items-center space-x-1 rounded-md bg-blue-50 p-3 text-sm text-blue-500">
              <p>
                Contraseña actualizada correctamente. Por favor, inicie sesión
                nuevamente.
              </p>
            </div>
          )}
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
