"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Phone, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { NewCustomerDialog } from "@/components/customers/new-customer-dialog";
import type { ConfigOption, Customer, Project } from "@prisma/client";

type CustomerWithRelations = Customer & {
  status: ConfigOption | null;
  acquisitionSource: ConfigOption | null;
  projects: (Project & { status: ConfigOption | null })[];
  tasks: { id: string }[];
};

export function CustomersView({
  customers,
  statuses,
  sources,
}: {
  customers: CustomerWithRelations[];
  statuses: ConfigOption[];
  sources: ConfigOption[];
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      if (statusFilter && c.statusId !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name?.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q) ||
        c.location?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q)
      );
    });
  }, [customers, query, statusFilter]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Ügyfelek</h1>
          <p className="text-sm text-muted-foreground">{customers.length} ügyfél</p>
        </div>
        <NewCustomerDialog
          sources={sources}
          trigger={
            <Button size="icon">
              <Plus className="size-5" />
            </Button>
          }
        />
      </div>

      <Input
        placeholder="Keresés név, telefon, helyszín alapján…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => setStatusFilter(null)}
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            !statusFilter ? "bg-brand text-brand-foreground" : "bg-surface text-muted-foreground"
          }`}
        >
          Összes
        </button>
        {statuses.map((s) => (
          <button
            key={s.id}
            onClick={() => setStatusFilter(s.id)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              statusFilter === s.id ? "bg-brand text-brand-foreground" : "bg-surface text-muted-foreground"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {filtered.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">Nincs ilyen ügyfél.</p>
        )}
        {filtered.map((customer) => (
          <Link
            key={customer.id}
            href={`/customers/${customer.id}`}
            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 transition-colors hover:bg-surface/60"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate font-medium">{customer.name || customer.phone || "Névtelen ügyfél"}</p>
                {customer.tasks.length > 0 && (
                  <Badge variant="default">{customer.tasks.length} feladat</Badge>
                )}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                {customer.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="size-3" /> {customer.phone}
                  </span>
                )}
                {customer.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3" /> {customer.location}
                  </span>
                )}
              </div>
            </div>
            {customer.status && (
              <span
                className="shrink-0 rounded-full px-2.5 py-1 text-xs font-medium"
                style={{
                  color: customer.status.color ?? undefined,
                  backgroundColor: customer.status.color ? `${customer.status.color}1a` : undefined,
                }}
              >
                {customer.status.label}
              </span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
