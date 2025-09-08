import { ArrowRightIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { lusitana } from '@/app/ui/fonts';
import Image from 'next/image';

export default function Page() {
  return (
    <main className="flex min-h-screen flex-col p-1">
      <div className="mt-4 flex grow flex-col gap-4 md:flex-row items-center justify-center">
        <div className="flex flex-col items-center justify-center w-full md:w-2/3 max-w-3xl">
          <div className="w-[166px] h-[200px] mb-1 relative">
            <Image
              src="/logo.png"
              alt="Logo Junta de Saneamiento"
              width={166}
              height={200}
              priority
              className="object-contain"
            />
          </div>
          
          <div className="flex flex-col gap-3 rounded-lg bg-gray-50 px-6 py-1 w-full">  
            <div className="flex flex-col gap-4 items-center text-center">
              <h1 className={`${lusitana.className} text-xl text-gray-800 md:text-3xl md:leading-normal`}>
                <strong>Junta de Saneamiento</strong>
                <br />
                Barrio 8 de Diciembre
              </h1>
              <p className="text-gray-600 md:text-xl">
                Sistema de gestión de usuarios, facturación y reclamos
              </p>
            </div>
            <Link
              href="/login"
              className="flex items-center gap-5 self-center rounded-lg bg-blue-500 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-400 md:text-base"
            >
              <span>Ingresar al Sistema</span> 
              <ArrowRightIcon className="w-5 md:w-6" />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}