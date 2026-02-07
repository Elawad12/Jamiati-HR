import { redirect } from 'next/navigation';
import { Locale } from '@/i18n-config';

export default function LangRootPage({ params: { lang } }: { params: { lang: Locale } }) {
  // Always redirect to the login page, which will then redirect to dashboard if logged in.
  redirect(`/${lang}/login`);
}
