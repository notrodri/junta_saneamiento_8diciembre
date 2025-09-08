import '@/app/ui/global.css';
import { inter } from '@/app/ui/fonts';
import { Metadata } from 'next';
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>{children}</body>
    </html>
  );
}
export const metadata: Metadata = {
  title: {
    template: '%s | Junta Enc',
    default: 'Junta de Saneamiento',
  },
  description: 'Junta de Saneamiento built with App Router de NextJs.',
  metadataBase: new URL('https://next-learn-dashboard.vercel.sh'),
};
