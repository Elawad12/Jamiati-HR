'use client'

import { FirebaseClientProvider } from '@/firebase/client-provider';
import { DictionaryProvider } from '@/components/dictionary-provider';
import { Dictionary } from '@/get-dictionary';

export function Providers({ dictionary, children }: { dictionary: Dictionary, children: React.ReactNode }) {
  return (
    <FirebaseClientProvider>
      <DictionaryProvider dictionary={dictionary}>
        {children}
      </DictionaryProvider>
    </FirebaseClientProvider>
  )
}
