"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { allNavItems } from "@/components/nav/nav-items";
import { logout } from "@/lib/actions/auth";

export function Sidebar({ userName }: { userName: string }) {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-border lg:bg-surface/60">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <Image src="/brand/icon-192.png" alt="Dobinstal" width={36} height={36} className="rounded-xl" />
        <div>
          <p className="text-sm font-semibold leading-tight">Dobinstal</p>
          <p className="text-xs text-muted-foreground leading-tight">WorkSpace</p>
        </div>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-3">
        {allNavItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-brand text-brand-foreground shadow-sm"
                  : "text-foreground/80 hover:bg-surface-hover"
              )}
            >
              <Icon className="size-4.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-3">
        <div className="flex items-center justify-between rounded-xl px-2 py-2">
          <span className="truncate text-sm text-foreground/80">{userName}</span>
          <form action={logout}>
            <button
              type="submit"
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface-hover hover:text-foreground"
              title="Kijelentkezés"
            >
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
