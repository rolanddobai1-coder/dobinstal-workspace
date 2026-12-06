import Link from "next/link";
import Image from "next/image";
import { Search } from "lucide-react";

export function Topbar() {
  return (
    <header className="safe-top sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur lg:hidden">
      <Link href="/dashboard" className="flex items-center gap-2.5">
        <Image src="/brand/icon-192.png" alt="Dobinstal" width={36} height={36} className="rounded-xl" priority />
        <span className="text-base font-semibold">Dobinstal</span>
      </Link>
      <Link
        href="/search"
        className="touch-target flex size-10 items-center justify-center rounded-full bg-surface text-muted-foreground"
      >
        <Search className="size-5" />
      </Link>
    </header>
  );
}
