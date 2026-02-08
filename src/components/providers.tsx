'use client'

import { FirebaseClientProvider } from '@/firebase/client-provider';
import { DictionaryProvider } from '@/components/dictionary-provider';
import { Dictionary } from '@/get-dictionary';
import { Locale } from '@/i18n-config';

export function Providers({ dictionary, lang, children }: { dictionary: Dictionary, lang: Locale, children: React.ReactNode }) {
  return (
    <FirebaseClientProvider>
      <DictionaryProvider dictionary={dictionary} lang={lang}>
        {children}
      </DictionaryProvider>
    </FirebaseClientProvider>
  )
}
