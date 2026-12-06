import { Search } from "lucide-react";

export function DesktopSearchBar() {
  return (
    <div className="flex justify-end border-b border-border px-8 py-3">
      <form action="/search" className="w-full max-w-xs">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            name="q"
            placeholder="Keresés…"
            className="h-9 w-full rounded-full border border-border bg-surface pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-brand/30"
          />
        </div>
      </form>
    </div>
  );
}
