import { verifySession } from "@/lib/dal";
import { Sidebar } from "@/components/nav/sidebar";
import { BottomNav } from "@/components/nav/bottom-nav";
import { Topbar } from "@/components/nav/topbar";
import { DesktopSearchBar } from "@/components/nav/desktop-search-bar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await verifySession();

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar userName={session.name} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Topbar />
        <div className="hidden lg:block">
          <DesktopSearchBar />
        </div>
        <main className="flex-1 pb-20 lg:pb-8">
          <div className="mx-auto w-full max-w-5xl px-4 py-6 lg:px-8">{children}</div>
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
