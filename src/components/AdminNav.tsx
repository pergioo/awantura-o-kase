"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Database, ExternalLink, Gamepad2, LogOut } from "lucide-react";

import { logoutAdmin } from "@/actions/adminAuth";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { href: "/admin", label: "Panel gry", icon: Gamepad2 },
  { href: "/database", label: "Baza pytań", icon: Database },
] as const;

const AdminNav = ({ onBeforeLogout }: { onBeforeLogout?: () => void }) => {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    onBeforeLogout?.();
    await logoutAdmin();
    router.refresh();
  };

  return (
    <nav
      aria-label="Nawigacja panelu"
      className="flex w-full flex-wrap items-center justify-between gap-2 border-b pb-3"
    >
      <div className="flex items-center gap-1 rounded-lg border bg-card p-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Button
              key={href}
              size="sm"
              variant={isActive ? "default" : "ghost"}
              asChild
              aria-current={isActive ? "page" : undefined}
            >
              <Link href={href}>
                <Icon className="size-4" />
                {label}
              </Link>
            </Button>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5">
        <Button size="sm" variant="outline" asChild>
          <Link href="/" target="_blank" rel="noreferrer">
            <ExternalLink className="size-3.5" />
            <span className="hidden sm:inline">Ekran graczy</span>
          </Link>
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={handleLogout}
          className="text-muted-foreground"
        >
          <LogOut className="size-4" />
          <span className="hidden sm:inline">Wyloguj</span>
        </Button>
      </div>
    </nav>
  );
};

export { AdminNav };
