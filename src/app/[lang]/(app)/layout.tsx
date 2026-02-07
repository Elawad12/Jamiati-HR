"use client";

import Link from "next/link";
import {
  Users,
  LayoutDashboard,
  FileText,
  CreditCard,
  Settings,
  LogOut,
  ChevronDown,
  Loader,
  UserCog,
  CalendarCheck,
  HandCoins,
  KeyRound
} from "lucide-react";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { useRouter, useParams, usePathname } from "next/navigation";
import { useEffect } from "react";
import { signOut } from "firebase/auth";
import { collection, doc, getDocs, writeBatch } from "firebase/firestore";
import { useDictionary } from "@/components/dictionary-provider";
import LanguageSwitcher from "@/components/language-switcher";
import { Locale } from "@/i18n-config";


const defaultRoles = [
    { 
        id: 'hr_manager', 
        name: 'مدير الموارد البشرية', 
        permissions: ['manage_employees', 'view_employees', 'manage_payroll', 'view_payroll', 'manage_settings', 'view_reports', 'manage_roles'] 
    },
    { 
        id: 'hr_assistant', 
        name: 'مساعد موارد بشرية', 
        permissions: ['view_employees', 'manage_employees', 'view_reports', 'manage_payroll'] 
    },
    { 
        id: 'employee', 
        name: 'موظف', 
        permissions: [] 
    }
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const params = useParams();
  const pathname = usePathname();
  const lang = params.lang as Locale;
  const dict = useDictionary();

  // Get user profile from firestore
  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<any>(userDocRef);
  
  const settingsDocRef = useMemoFirebase(() => doc(firestore, 'settings', 'general'), [firestore]);
  const { data: settingsData } = useDoc<any>(settingsDocRef);

  const navItems = [
    { href: `/${lang}/dashboard`, icon: LayoutDashboard, label: dict.nav.dashboard },
    { href: `/${lang}/employees`, icon: Users, label: dict.nav.employees },
    { href: `/${lang}/attendance`, icon: CalendarCheck, label: dict.nav.attendance },
    { href: `/${lang}/users`, icon: UserCog, label: dict.nav.userManagement },
    { href: `/${lang}/payroll`, icon: CreditCard, label: dict.nav.payroll },
    { href: `/${lang}/advances`, icon: HandCoins, label: dict.nav.advances },
    { href: `/${lang}/reports`, icon: FileText, label: dict.nav.reports },
    { href: `/${lang}/settings`, icon: Settings, label: dict.nav.settings },
    { href: `/${lang}/change-password`, icon: KeyRound, label: dict.nav.changePassword },
  ];

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push(`/${lang}/login`);
      return;
    }
    
    if (isUserLoading || isProfileLoading || !user || !userProfile) {
        return;
    }

    const changePasswordPath = `/${lang}/change-password`;
    
    if (pathname === changePasswordPath) {
        return;
    }

    if (userProfile.forcePasswordChange) {
        router.push(changePasswordPath);
        return;
    }

    if (userProfile.passwordLastChanged) {
        const lastChanged = userProfile.passwordLastChanged.toDate();
        const daysSinceChange = (new Date().getTime() - lastChanged.getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceChange > 42) {
            router.push(changePasswordPath);
        }
    } else {
        router.push(changePasswordPath);
    }
  }, [isUserLoading, user, isProfileLoading, userProfile, router, lang, pathname]);

  // Seed initial roles if they don't exist
  useEffect(() => {
    const seedRoles = async () => {
        if (!firestore) return;
        const rolesRef = collection(firestore, 'roles');
        try {
            const snapshot = await getDocs(rolesRef);
            if (snapshot.empty) {
                const batch = writeBatch(firestore);
                defaultRoles.forEach(roleData => {
                    const docRef = doc(firestore, 'roles', roleData.id);
                    batch.set(docRef, roleData);
                });
                await batch.commit();
            }
        } catch (error) {
            console.error("Error seeding roles: ", error);
        }
    };
    if (firestore && user) { // Only run if firestore is available and user is logged in
        seedRoles();
    }
  }, [firestore, user]);


  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push(`/${lang}/login`);
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };
  
  const userAvatar = PlaceHolderImages.find(p => p.id === "user-avatar-1");

  if (isUserLoading || isProfileLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // If user is being forced to change password, render a minimal layout
  if (pathname === `/${lang}/change-password`) {
    return <>{children}</>
  }


  return (
    <SidebarProvider>
      <Sidebar side={lang === 'ar' ? 'right' : 'left'}>
        <SidebarHeader>
          <div className="flex h-12 items-center gap-2 p-2">
            {settingsData?.logoUrl ? (
                <img src={settingsData.logoUrl} alt={settingsData.universityName || 'Logo'} className="h-9 w-auto object-contain" />
            ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-7 shrink-0 text-sidebar-primary">
                <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                <path d="M2 17l10 5 10-5"></path>
                <path d="M2 12l10 5 10-5"></path>
                </svg>
            )}
            <h1 className="text-xl font-bold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
              {settingsData?.universityName || dict.login.title}
            </h1>
            <div className="flex-1" />
            <SidebarTrigger className="text-sidebar-foreground/70 hover:text-sidebar-foreground group-data-[collapsible=icon]:hidden" />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton asChild tooltip={item.label}>
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
           <div className="flex items-center gap-2">
             <LanguageSwitcher />
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex w-full items-center gap-2 rounded-md p-2 text-left text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={userAvatar?.imageUrl} data-ai-hint={userAvatar?.imageHint} />
                    <AvatarFallback>{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col truncate group-data-[collapsible=icon]:hidden">
                    <span className="font-semibold">{user.email}</span>
                    <span className="text-xs text-sidebar-foreground/70">{dict.sidebar.administrator}</span>
                  </div>
                  <ChevronDown className="ml-auto h-4 w-4 shrink-0 group-data-[collapsible=icon]:hidden" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-56">
                  <DropdownMenuItem onClick={() => router.push(`/${lang}/change-password`)}>
                      <KeyRound className="mr-2 h-4 w-4" />
                      <span>{dict.sidebar.changePassword}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>{dict.common.logout}</span>
                  </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
           </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}

    