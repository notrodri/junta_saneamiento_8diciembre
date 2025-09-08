import { FaceSmileIcon } from '@heroicons/react/24/outline';
import { lusitana } from '@/app/ui/fonts';

export default function Logo() {
  return (
    <div
      className={`${lusitana.className} flex flex-row items-center leading-none text-white
      md:justify-start justify-center w-full`}
    >
      <FaceSmileIcon className="hidden md:block h-12 w-12 m-3 rotate-[15deg]" />
      <p className="text-[32px] sm:text-[36px] md:text-[44px]">Junta 8 dic</p>
    </div>
  );
}
