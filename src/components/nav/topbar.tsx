import Link from "next/link";
import Image from "next/image";
import { Search } from "lucide-react";
import { MobileNavDrawer } from "@/components/nav/mobile-nav-drawer";

export function Topbar() {
  return (
    <header className="safe-top sticky top-0 z-30 grid grid-cols-3 items-center border-b border-border bg-background/95 px-2 py-2.5 backdrop-blur lg:hidden">
      <div className="flex justify-start">
        <MobileNavDrawer />
      </div>
      <Link href="/dashboard" className="flex justify-self-center">
        <Image src="/brand/icon-192.png" alt="Dobinstal" width={36} height={36} className="rounded-xl" priority />
      </Link>
      <div className="flex justify-end">
        <Link
          href="/search"
          className="touch-target flex size-10 items-center justify-center rounded-full bg-surface text-muted-foreground"
        >
          <Search className="size-5" />
        </Link>
      </div>
    </header>
  );
}
