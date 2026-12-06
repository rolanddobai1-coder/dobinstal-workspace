import Link from "next/link";
import { Users, CheckSquare, StickyNote, Package } from "lucide-react";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  await verifySession();
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";

  if (!query) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">Keresés</h1>
        <form className="flex gap-2">
          <input
            name="q"
            placeholder="Mit keresel? Ügyfél, feladat, jegyzet, termék…"
            autoFocus
            className="h-11 flex-1 rounded-xl border border-border px-3.5 text-sm outline-none focus:ring-2 focus:ring-brand/40"
          />
        </form>
      </div>
    );
  }

  const [customers, tasks, notes, products] = await Promise.all([
    prisma.customer.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { phone: { contains: query, mode: "insensitive" } },
          { location: { contains: query, mode: "insensitive" } },
          { email: { contains: query, mode: "insensitive" } },
        ],
      },
      take: 15,
    }),
    prisma.task.findMany({
      where: { title: { contains: query, mode: "insensitive" } },
      include: { customer: true },
      take: 15,
    }),
    prisma.note.findMany({
      where: {
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { content: { contains: query, mode: "insensitive" } },
        ],
      },
      take: 15,
    }),
    prisma.product.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { sku: { contains: query, mode: "insensitive" } },
        ],
      },
      take: 15,
    }),
  ]);

  const noResults = !customers.length && !tasks.length && !notes.length && !products.length;

  return (
    <div className="flex flex-col gap-6">
      <form className="flex gap-2">
        <input
          name="q"
          defaultValue={query}
          autoFocus
          className="h-11 flex-1 rounded-xl border border-border px-3.5 text-sm outline-none focus:ring-2 focus:ring-brand/40"
        />
      </form>

      {noResults && <p className="py-10 text-center text-sm text-muted-foreground">Nincs találat erre: „{query}”.</p>}

      {customers.length > 0 && (
        <ResultSection icon={Users} title="Ügyfelek">
          {customers.map((c) => (
            <ResultRow key={c.id} href={`/customers/${c.id}`} title={c.name || c.phone || "Névtelen ügyfél"} subtitle={c.location ?? undefined} />
          ))}
        </ResultSection>
      )}

      {tasks.length > 0 && (
        <ResultSection icon={CheckSquare} title="Feladatok">
          {tasks.map((t) => (
            <ResultRow key={t.id} href="/tasks" title={t.title} subtitle={t.customer?.name ?? undefined} />
          ))}
        </ResultSection>
      )}

      {notes.length > 0 && (
        <ResultSection icon={StickyNote} title="Jegyzetek">
          {notes.map((n) => (
            <ResultRow key={n.id} href={`/notes/${n.id}`} title={n.title || "Névtelen jegyzet"} subtitle={n.content?.slice(0, 60) ?? undefined} />
          ))}
        </ResultSection>
      )}

      {products.length > 0 && (
        <ResultSection icon={Package} title="Termékek">
          {products.map((p) => (
            <ResultRow key={p.id} href="/products" title={p.name} subtitle={p.sku ?? undefined} />
          ))}
        </ResultSection>
      )}
    </div>
  );
}

function ResultSection({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Users;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="flex items-center gap-1.5 px-1 text-sm font-semibold text-muted-foreground">
        <Icon className="size-4" /> {title}
      </h2>
      <div className="flex flex-col gap-1.5">{children}</div>
    </section>
  );
}

function ResultRow({ href, title, subtitle }: { href: string; title: string; subtitle?: string }) {
  return (
    <Link href={href} className="rounded-xl border border-border px-4 py-2.5 hover:bg-surface/60">
      <p className="text-sm font-medium">{title}</p>
      {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
    </Link>
  );
}
