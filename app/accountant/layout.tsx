import SideNav from '@/app/ui/components/sidenav';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { UserRole } from '@prisma/client';
import SessionTimeout from '@/app/components/SessionTimeout';
 
export default async function Layout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user || session.user.role !== UserRole.ACCOUNTANT) {
    redirect('/login');
  }

  return (
    <div className="flex h-screen flex-col md:flex-row md:overflow-hidden">
      <SessionTimeout />
      <div className="w-full flex-none md:w-64 print:hidden">
        <SideNav userRole={UserRole.ACCOUNTANT} />
      </div>
      <div className="flex-grow p-6 md:overflow-y-auto md:p-12">{children}</div>
    </div>
  );
}