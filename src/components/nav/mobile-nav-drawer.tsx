"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { allNavItems } from "@/components/nav/nav-items";
import { Sheet, SheetTrigger, SheetContent, SheetClose } from "@/components/ui/sheet";
import { logout } from "@/lib/actions/auth";

export function MobileNavDrawer() {
  const pathname = usePathname();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          className="touch-target flex size-10 items-center justify-center rounded-full text-foreground"
          aria-label="Menü megnyitása"
        >
          <Menu className="size-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="pt-[calc(env(safe-area-inset-top)+1rem)]">
        <Link href="/dashboard" className="flex items-center gap-2.5 px-1 pb-2">
          <Image src="/brand/icon-192.png" alt="Dobinstal" width={32} height={32} className="rounded-lg" />
          <span className="text-base font-semibold">Dobinstal</span>
        </Link>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {allNavItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <SheetClose asChild key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "touch-target flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active ? "bg-brand text-brand-foreground shadow-sm" : "text-foreground/80 hover:bg-surface-hover"
                  )}
                >
                  <Icon className="size-5" strokeWidth={active ? 2.4 : 2} />
                  {item.label}
                </Link>
              </SheetClose>
            );
          })}
        </nav>

        <form action={logout}>
          <button
            type="submit"
            className="touch-target flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-surface-hover"
          >
            <LogOut className="size-5" />
            Kijelentkezés
          </button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
