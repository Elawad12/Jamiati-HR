'use client'
import React, { createContext, useContext } from 'react'
import type { Dictionary } from '@/get-dictionary'
import type { Locale } from '@/i18n-config'

type DictionaryContextValue = {
  dictionary: Dictionary
  lang: Locale
}

const DictionaryContext = createContext<DictionaryContextValue | null>(null)

export function DictionaryProvider({
  dictionary,
  lang,
  children,
}: {
  dictionary: Dictionary
  lang: Locale
  children: React.ReactNode
}) {
  return (
    <DictionaryContext.Provider value={{ dictionary, lang }}>
      {children}
    </DictionaryContext.Provider>
  )
}

export function useDictionary() {
  const context = useContext(DictionaryContext)
  if (context === null) {
    throw new Error('useDictionary must be used within a DictionaryProvider')
  }
  return context.dictionary
}

export function useLang() {
  const context = useContext(DictionaryContext)
  if (context === null) {
    throw new Error('useLang must be used within a DictionaryProvider')
  }
  return context.lang
}
