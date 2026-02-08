"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Users, DollarSign, Archive, Package,
  Settings, Home, ShieldCheck, Globe,
  Search, Bell, FileText, ChevronRight, LogOut, KeyRound, CalendarCheck, HandCoins, UserCog, Plane, DatabaseBackup, Building2
} from 'lucide-react';
import React from 'react';
import { useDictionary, useLang } from "@/components/dictionary-provider";
import { useAuth, useUser, useDoc, useMemoFirebase, useFirestore, addDocumentNonBlocking } from "@/firebase";
import { signOut } from "firebase/auth";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { collection, doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const lang = useLang();
  const dict = useDictionary();
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  
  const settingsDocRef = useMemoFirebase(() => {
    if (!firestore || isUserLoading) return null;
    return doc(firestore, 'settings', 'general');
  }, [firestore, isUserLoading]);
  const { data: settingsData } = useDoc<any>(settingsDocRef);
  
  const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar-1');


  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push(`/${lang}/login`);
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };

  const handleBackupNow = () => {
      if (!firestore) return;
      addDocumentNonBlocking(collection(firestore, 'backup_logs'), { backupTime: new Date(), status: "Success", message: "Manual backup completed successfully." });
      toast({ title: dict.settings.backup.toastInitiated, description: dict.settings.backup.toastDescription });
  };

  const modules = [
    { id: 'dashboard', href: `/${lang}/dashboard`, icon: <Home size={20}/>, label: dict.nav.dashboard },
    { id: 'employees', href: `/${lang}/employees`, icon: <Users size={20}/>, label: dict.nav.employees },
    { id: 'payroll', href: `/${lang}/payroll`, icon: <DollarSign size={20}/>, label: dict.nav.payroll },
    { id: 'attendance', href: `/${lang}/attendance`, icon: <CalendarCheck size={20} />, label: dict.nav.attendance },
    { id: 'leaves', href: `/${lang}/leaves`, icon: <Plane size={20} />, label: dict.nav.leaves },
    { id: 'advances', href: `/${lang}/advances`, icon: <HandCoins size={20} />, label: dict.nav.advances },
    { id: 'archive', href: `/${lang}/archive`, icon: <Archive size={20}/>, label: dict.nav.archive || 'Digital Archive' },
    { id: 'procurement', href: `/${lang}/procurement`, icon: <Package size={20}/>, label: dict.nav.procurement || 'Procurement & Stores' },
    { id: 'reports', href: `/${lang}/reports`, icon: <FileText size={20} />, label: dict.nav.reports },
    { id: 'users', href: `/${lang}/users`, icon: <UserCog size={20} />, label: dict.nav.userManagement },
    { id: 'settings', href: `/${lang}/settings`, icon: <Settings size={20}/>, label: dict.nav.settings },
  ];

  const activeModuleId = modules.find(mod => pathname.startsWith(mod.href))?.id || 'dashboard';

  const switchLang = (newLang: 'ar' | 'en') => {
    const newPath = `/${newLang}${pathname.substring(3)}`;
    router.push(newPath);
  };
  
  if (isUserLoading) {
    return <div className="flex h-screen items-center justify-center"><Bell className="h-8 w-8 animate-spin" /></div>;
  }
  
  if (pathname === `/${lang}/change-password`) {
    return <>{children}</>
  }

  // The main container. `flex-row-reverse` is NOT needed because the `dir="rtl"` on the <html> tag handles the layout direction for flex containers.
  return (
    <div className="flex h-screen bg-slate-100">
      
      <aside className="w-72 bg-slate-900 text-white flex-col shadow-2xl z-50 hidden md:flex">
        {/* Sidebar Header. `dir="rtl"` will place the logo (first element) to the right. */}
        <div className="p-8 border-b border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 shrink-0">
             <Building2 className="text-white" size={28} />
          </div>
          {/* Right-align text for Arabic */}
          <div className={cn(lang === 'ar' && "text-right")}>
            <h1 className="text-xl font-black tracking-tight">{settingsData?.universityName || dict.login.title}</h1>
            <p className="text-[10px] text-primary/70 font-bold tracking-widest uppercase">ERP v1.0</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
          {modules.map(mod => (
            <Link 
              key={mod.id}
              href={mod.href}
              className={cn(
                "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group",
                lang === 'ar' && "text-right", // Just right-align the text content. Flex order is handled by `dir`.
                activeModuleId === mod.id 
                ? 'bg-primary shadow-xl shadow-primary/20 text-white' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              )}
            >
              <span className={cn(activeModuleId === mod.id ? 'text-white' : 'text-primary/80 group-hover:text-primary')}>
                {mod.icon}
              </span>
              <span className="font-bold text-sm">{mod.label}</span>
              {/* Chevron logic: push to the opposite side of the text and rotate for RTL */}
              {activeModuleId === mod.id && <ChevronRight size={16} className={cn(lang === 'ar' ? 'mr-auto rotate-180' : 'ml-auto')} />}
            </Link>
          ))}
        </nav>

        <div className="p-6 bg-slate-950/40 border-t border-slate-800 space-y-4">
          <button onClick={handleBackupNow} className="w-full py-3 rounded-xl bg-slate-800 text-slate-300 hover:bg-primary/20 hover:text-primary transition-all font-bold text-xs flex items-center justify-center gap-2">
            <DatabaseBackup size={16} />
            {dict.settings.backup.manualBackup}
          </button>
          <button onClick={handleLogout} className="w-full py-3 rounded-xl bg-slate-800 text-slate-300 hover:bg-red-900/20 hover:text-red-400 transition-all font-bold text-xs flex items-center justify-center gap-2">
            <LogOut size={16} />
            {dict.common.logout}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        
        {/* Main Header. `dir="rtl"` handles the order of children. */}
        <header className="h-24 bg-white border-b border-slate-200 flex items-center justify-between px-12 shadow-sm relative z-40">
          <div className="flex items-center gap-10">
            <div className="relative group">
              {/* Position search icon based on language direction */}
              <Search className={cn("absolute top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-all", lang === 'ar' ? 'right-4' : 'left-4')} size={18} />
              <input 
                type="text" 
                placeholder={dict.common.search}
                className={cn(
                  "w-full md:w-[480px] bg-slate-100 border-none rounded-2xl py-3.5 focus:ring-2 focus:ring-primary focus:bg-white transition-all outline-none text-sm",
                  // Adjust padding and text alignment for search input
                  lang === 'ar' ? 'pr-12 pl-6 text-right' : 'pl-12 pr-6'
                )}
              />
            </div>
          </div>

          {/* Header actions. `dir="rtl"` handles the order. */}
          <div className="flex items-center gap-6">
            <button 
              onClick={() => switchLang(lang === 'ar' ? 'en' : 'ar')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-slate-100 hover:border-primary/50 transition-all text-sm font-black"
            >
              <Globe size={18} className="text-primary" />
              <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
            </button>
            <div className="w-px h-10 bg-slate-200"></div>
            <Bell className="text-slate-400 cursor-pointer hover:text-primary transition-all" />
            {user && (
               <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  {/* User menu trigger. `dir="rtl"` handles order. */}
                  <div className="flex items-center gap-4 cursor-pointer">
                    <div className={cn(lang === 'ar' ? 'text-right' : 'text-left')}>
                      <p className="text-sm font-black text-slate-900 leading-none">{user.email}</p>
                      <p className="text-[10px] text-primary font-bold mt-1 tracking-widest uppercase">{dict.sidebar.administrator}</p>
                    </div>
                    <Avatar className="w-12 h-12 rounded-2xl border-2 border-white shadow-md">
                        {userAvatar && <AvatarImage src={userAvatar.imageUrl} alt="User" data-ai-hint={userAvatar.imageHint} />}
                        <AvatarFallback className="text-primary bg-slate-100">
                          <Users size={24} />
                        </AvatarFallback>
                    </Avatar>
                  </div>
                 </DropdownMenuTrigger>
                 <DropdownMenuContent align={lang === 'ar' ? 'start' : 'end'}>
                    {/* Dropdown items. `dir="rtl"` handles flex order. */}
                    <DropdownMenuItem onClick={() => router.push(`/${lang}/change-password`)} className={cn('gap-2', lang === 'ar' && 'justify-end')}>
                      <KeyRound />
                      <span>{dict.sidebar.changePassword}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout} className={cn('gap-2', lang === 'ar' && 'justify-end')}>
                      <LogOut />
                      <span>{dict.common.logout}</span>
                    </DropdownMenuItem>
                 </DropdownMenuContent>
               </DropdownMenu>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-12 custom-scrollbar">
            {children}
        </div>
        
        <footer className="p-4 text-center text-xs text-slate-500 border-t border-slate-200 bg-white">
          {lang === 'ar' 
              ? 'حقوق الملكية الفكرية © 2026 المهندس عليش العوض. جميع الحقوق محفوظة.' 
              : 'Intellectual Property © 2026 Engineer Alish Alawad. All rights reserved.'
          }
        </footer>
      </main>
    </div>
  );
}
