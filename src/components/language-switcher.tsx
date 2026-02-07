'use client'

import { usePathname, useRouter } from 'next/navigation'
import { i18n, type Locale } from '@/i18n-config'
import { Button } from '@/components/ui/button'
import { Languages } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useDictionary } from './dictionary-provider'

export default function LanguageSwitcher() {
  const pathName = usePathname()
  const router = useRouter()
  const dict = useDictionary();

  const redirectedPathName = (locale: Locale) => {
    if (!pathName) return `/${locale}`
    // The pathName from `next/navigation` does not include the locale.
    // So we just need to prepend the new locale.
    return `/${locale}${pathName}`
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Languages className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">{dict.sidebar.changeLanguage}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => router.push(redirectedPathName('en'))}>
          English
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push(redirectedPathName('ar'))}>
          العربية
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
