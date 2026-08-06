"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  Tags,
  Settings,
  LogOut,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { logoutAction } from "@/lib/actions/auth";
import { useUIStore } from "@/stores/ui-store";
import { useTranslations } from "@/hooks/use-translations";
import { SubmitButton } from "@/components/shared/submit-button";

const navItems = [
  { href: "/dashboard", key: "nav.dashboard", icon: LayoutDashboard },
  { href: "/transactions", key: "nav.transactions", icon: ArrowLeftRight },
  { href: "/budgets", key: "nav.budgets", icon: PiggyBank },
  { href: "/categories", key: "nav.categories", icon: Tags },
  { href: "/settings", key: "nav.settings", icon: Settings },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t } = useTranslations();

  return (
    <nav className="flex flex-1 flex-col gap-1" aria-label={t("nav.navigation")}>
      {navItems.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {t(item.key)}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslations();

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Logo />
      <NavLinks onNavigate={onNavigate} />
      <div className="mt-auto space-y-3">
        <Separator />
        <div className="flex items-center justify-between gap-2">
          <ThemeToggle />
          <form action={logoutAction}>
            <SubmitButton
              variant="ghost"
              size="sm"
              pendingLabel={t("nav.signOut")}
              idleLabel={
                <>
                  <LogOut className="size-4" />
                  {t("nav.signOut")}
                </>
              }
            />
          </form>
        </div>
      </div>
    </div>
  );
}

export function DesktopSidebar() {
  return (
    <aside
      className="hidden w-64 shrink-0 border-r bg-card/40 md:block"
      aria-label="Sidebar"
    >
      <div className="sticky top-0 h-svh">
        <SidebarBody />
      </div>
    </aside>
  );
}

export function MobileHeader() {
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const { t } = useTranslations();

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-md md:hidden">
      <Logo />
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("nav.openMenu")}
            />
          }
        >
          <Menu className="size-5" />
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>{t("nav.navigation")}</SheetTitle>
          </SheetHeader>
          <SidebarBody onNavigate={() => setSidebarOpen(false)} />
        </SheetContent>
      </Sheet>
    </header>
  );
}
