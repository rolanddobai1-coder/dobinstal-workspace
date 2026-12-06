"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createSiteVisit, toggleSiteVisitPaid } from "@/lib/actions/finances";
import { formatDateTime, formatMoney } from "@/lib/utils";
import type { ConfigOption } from "@prisma/client";
import type { ProjectWithDetails } from "@/lib/types";

export function SiteVisitsSection({
  project,
  siteVisitTypes,
}: {
  project: ProjectWithDetails;
  siteVisitTypes: ConfigOption[];
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-3">
      <form
        action={(formData) => startTransition(() => createSiteVisit(formData))}
        className="flex flex-wrap items-end gap-2 rounded-xl bg-surface p-3"
      >
        <input type="hidden" name="projectId" value={project.id} />
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">Típus</label>
          <Select
            name="typeId"
            onValueChange={(value) => {
              const type = siteVisitTypes.find((t) => t.id === value);
              const priceInput = document.getElementById("sv-price") as HTMLInputElement | null;
              const price = (type?.metadata as { price?: number } | null)?.price;
              if (priceInput && price !== undefined) priceInput.value = String(price);
            }}
          >
            <SelectTrigger className="w-56">
              <SelectValue placeholder="Válassz típust" />
            </SelectTrigger>
            <SelectContent>
              {siteVisitTypes.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">Ár (RON)</label>
          <Input id="sv-price" name="price" type="number" step="any" defaultValue={0} className="w-28" />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">Időpont</label>
          <Input name="scheduledAt" type="datetime-local" className="w-48" />
        </div>
        <label className="flex items-center gap-2 pb-2 text-xs">
          <Checkbox name="deductFromFinalPrice" />
          Levonható a végösszegből
        </label>
        <Button type="submit" size="sm" disabled={pending}>
          Rögzítés
        </Button>
      </form>

      <div className="flex flex-col gap-2">
        {project.siteVisits.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">Nincs rögzített helyszíni felmérés.</p>
        )}
        {project.siteVisits.map((visit) => (
          <div
            key={visit.id}
            className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm"
          >
            <div>
              <p className="font-medium">{visit.type?.label ?? "Felmérés"}</p>
              <p className="text-xs text-muted-foreground">
                {visit.scheduledAt ? formatDateTime(visit.scheduledAt) : "Időpont nélkül"}
                {visit.deductFromFinalPrice && " · Levonható"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-medium">{formatMoney(visit.price)}</span>
              <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Checkbox
                  checked={visit.paid}
                  onCheckedChange={(checked) =>
                    startTransition(() => toggleSiteVisitPaid(visit.id, checked === true))
                  }
                />
                Fizetve
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
