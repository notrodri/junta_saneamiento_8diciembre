'use client';

import {
  UserGroupIcon,
  DocumentDuplicateIcon,
  ClipboardDocumentListIcon,
  UserIcon,
  WrenchIcon,
  CalculatorIcon,
  DocumentPlusIcon,
  CurrencyDollarIcon,
  BanknotesIcon,
  AdjustmentsVerticalIcon
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { UserRole } from '@prisma/client';

type NavLink = {
  name: string;
  href: string;
  icon: React.ForwardRefExoticComponent<Omit<React.SVGProps<SVGSVGElement>, "ref">>;
};

const links: Record<UserRole, NavLink[]> = {
  CLIENT: [
    {
      name: 'Reclamos',
      href: '/client/claims',
      icon: ClipboardDocumentListIcon,
    },
    {
      name: 'Facturas',
      href: '/client/invoices',
      icon: DocumentDuplicateIcon,
    },
    {
      name: 'Pagos realizados',
      href: '/client/payments',
      icon: CurrencyDollarIcon,
    },
    {
      name: 'Perfil',
      href: '/profile',
      icon: UserIcon,
    },
  ],
  SECRETARY: [
    {
      name: 'Usuarios',
      href: '/secretary/users',
      icon: UserGroupIcon,
    },
    {
      name: 'Medidores',
      href: '/secretary/meters',
      icon: CalculatorIcon,
    },
    {
      name: 'Lecturas',
      href: '/secretary/readings',
      icon: DocumentPlusIcon,
    },
    {
      name: 'Facturas',
      href: '/secretary/invoices',
      icon: DocumentDuplicateIcon,
    },
    {
      name: 'Reclamos',
      href: '/secretary/claims',
      icon: ClipboardDocumentListIcon,
    },    
    {
      name: 'Perfil',
      href: '/profile',
      icon: UserIcon,
    },
  ],
  PLUMBER: [
    {
      name: 'Registro lecturas',
      href: '/plumber/readings',
      icon: DocumentPlusIcon,
    },
    {
      name: 'Reclamos',
      href: '/plumber/claims',
      icon: WrenchIcon,
    },
    {
      name: 'Perfil',
      href: '/profile',
      icon: UserIcon,
    },
  ],
  ADMIN: [
    {
      name: 'Usuarios',
      href: '/admin/users',
      icon: UserGroupIcon,
    },
    {
      name: 'Erssan Config',
      href: '/admin/config/erssan',
      icon: WrenchIcon,
    },
    {
      name: 'Medidores Config',
      href: '/admin/config/meter-categories',
      icon: WrenchIcon,
    },
    {
      name: 'Ciclos',
      href: `/admin/cycles/?year=${new Date().getFullYear()}`,
      icon: WrenchIcon,
    },
    {
      name: 'Facturas',
      href: '/admin/invoices',
      icon: WrenchIcon,
    },
    {
      name: 'Perfil',
      href: '/profile',
      icon: UserIcon,
    },
    
  ],
  ACCOUNTANT: [
    {
      name: 'Finanzas',
      href: '/accountant/financial',
      icon: BanknotesIcon,
    },
    {
      name: 'Clientes y Consumo',
      href: '/accountant/clients',
      icon: AdjustmentsVerticalIcon,
    },
    {
      name: 'Perfil',
      href: '/profile',
      icon: UserIcon,
    },
  ],
};

export default function NavLinks({ userRole }: { userRole: UserRole }) {
  const pathname = usePathname();
  const roleLinks = links[userRole] || [];

  return (
    <>
      {roleLinks.map((link) => {
        const LinkIcon = link.icon;
        // Se elimina query params para comparar solo el path
        let hrefPath = link.href.split('?')[0];
        // se quita la barra final si existe
        if (hrefPath.endsWith('/')) {
          hrefPath = hrefPath.slice(0, -1);
        }
        // Consideramos activo si el pathname es exactamente la ruta o inicia con ella seguida de '/'
        const isActive = pathname === hrefPath || pathname.startsWith(hrefPath + '/');
        return (
          <Link
            key={link.name}
            href={link.href}
            className={clsx(
              'flex h-[48px] grow items-center justify-center gap-2 rounded-md bg-gray-50 p-3 text-sm font-medium hover:bg-sky-100 hover:text-blue-600 md:flex-none md:justify-start md:p-2 md:px-3',
              isActive && 'bg-sky-100 text-blue-600'
            )}
          >
            <LinkIcon className="w-6" />
            <p className="hidden md:block">{link.name}</p>
          </Link>
        );
      })}
    </>
  );
}