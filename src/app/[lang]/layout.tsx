import type { Metadata } from 'next';
import '../globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Locale, i18n } from '@/i18n-config';
import { getDictionary } from '@/get-dictionary';
import { Providers } from '@/components/providers';

export const metadata: Metadata = {
  title: 'Jamiati HR',
  description: 'HR Management System for Jamiati University',
};

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }))
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: { lang: Locale };
}>) {
  const dictionary = await getDictionary(params.lang);
  
  return (
    <html lang={params.lang} dir={params.lang === 'ar' ? 'rtl' : 'ltr'}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Cairo:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`font-body antialiased ${params.lang === 'ar' ? 'font-arabic' : ''}`}>
        <Providers dictionary={dictionary} lang={params.lang}>
          {children}
        </Providers>
        <Toaster />
      </body>
    </html>
  );
}
