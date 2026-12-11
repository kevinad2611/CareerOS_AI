"use client";

import {
  Compass,
  CreditCard,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { useLogoutMutation } from "@/features/auth/hooks/use-auth";
import { useUserProfileQuery } from "@/features/profile/hooks/use-profile";
import { getCommonDict, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface DashboardShellProps {
  children: ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const logoutMutation = useLogoutMutation();
  const profileQuery = useUserProfileQuery();
  const { locale } = useI18n();
  const t = getCommonDict(locale);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
    { href: "/profile", label: t.nav.profile, icon: User },
    { href: "/resume", label: t.nav.resume, icon: FileText },
    { href: "/career", label: t.nav.career, icon: Compass },
    { href: "/portfolio", label: t.nav.portfolio, icon: Globe },
    { href: "/billing", label: t.nav.billing, icon: CreditCard },
  ] as const;

  async function handleLogout() {
    try {
      await logoutMutation.mutateAsync();
    } finally {
      router.push("/login");
    }
  }

  const navContent = (
    <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileMenuOpen(false)}
            className={cn(
              "flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary-soft text-primary"
                : "text-text-secondary hover:bg-surface-muted hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-border bg-surface lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-border px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="text-base font-bold text-foreground">CareerOS AI</span>
        </div>
        {navContent}
        <div className="border-t border-border p-3">
          <Button
            variant="ghost"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
            className="w-full justify-start text-text-secondary hover:text-error"
          >
            <LogOut className="mr-2 h-4 w-4" />
            {t.shell.logout}
          </Button>
        </div>
      </aside>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-secondary/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-[260px] flex-col bg-surface shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-border px-5">
              <span className="text-base font-bold text-foreground">CareerOS AI</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-md text-text-secondary hover:bg-surface-muted"
                aria-label={t.shell.closeMenu}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {navContent}
            <div className="space-y-3 border-t border-border p-3">
              <LanguageSwitcher className="w-full justify-center" />
              <Button
                variant="ghost"
                onClick={handleLogout}
                className="w-full justify-start text-text-secondary hover:text-error"
              >
                <LogOut className="mr-2 h-4 w-4" />
                {t.shell.logout}
              </Button>
            </div>
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-md text-foreground hover:bg-surface-muted lg:hidden"
              aria-label={t.shell.openMenu}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-sm font-medium text-text-secondary">
              {t.shell.workspace}
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <LanguageSwitcher />
            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
              title={t.shell.updateProfile}
            >
              <UserAvatar
                src={profileQuery.data?.avatar_url}
                name={profileQuery.data?.full_name}
                size="xs"
              />
              <span className="hidden max-w-[140px] truncate sm:inline">
                {profileQuery.data?.full_name ?? t.shell.updateProfile}
              </span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
