"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { recordPayment, deletePayment } from "@/lib/actions/finances";
import { computeProjectTotal } from "@/lib/pricing";
import { formatDateTime, formatMoney } from "@/lib/utils";
import { Trash2 } from "lucide-react";
import type { ConfigOption } from "@prisma/client";
import type { ProjectWithDetails } from "@/lib/types";

export function FinancialsSection({
  project,
  paymentMethods,
}: {
  project: ProjectWithDetails;
  paymentMethods: ConfigOption[];
}) {
  const [pending, startTransition] = useTransition();

  const total = computeProjectTotal(project);
  const paid = project.payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const balance = total - paid;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-surface">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Projekt végösszege</p>
            <p className="text-lg font-semibold">{formatMoney(total)}</p>
          </CardContent>
        </Card>
        <Card className="bg-surface">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Befizetve</p>
            <p className="text-lg font-semibold text-success">{formatMoney(paid)}</p>
          </CardContent>
        </Card>
        <Card className={balance > 0.01 ? "border-warning/30 bg-warning-bg/40" : "bg-surface"}>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Fennmaradó egyenleg</p>
            <p className={`text-lg font-semibold ${balance > 0.01 ? "text-warning" : ""}`}>
              {formatMoney(balance)}
            </p>
          </CardContent>
        </Card>
      </div>

      <form
        action={(formData) => startTransition(() => recordPayment(formData))}
        className="flex flex-wrap items-end gap-2 rounded-xl bg-surface p-3"
      >
        <input type="hidden" name="projectId" value={project.id} />
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">Összeg (RON)</label>
          <Input name="amount" type="number" step="any" required className="w-28" />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">Típus</label>
          <Select name="type" defaultValue="PARTIAL">
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ADVANCE">Előleg</SelectItem>
              <SelectItem value="PARTIAL">Részlet</SelectItem>
              <SelectItem value="FINAL">Végösszeg</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">Fizetési mód</label>
          <Select name="methodId">
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Válassz" />
            </SelectTrigger>
            <SelectContent>
              {paymentMethods.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">Számlaszám</label>
          <Input name="invoiceNumber" className="w-32" />
        </div>
        <Button type="submit" size="sm" disabled={pending}>
          Befizetés rögzítése
        </Button>
      </form>

      <div className="flex flex-col gap-2">
        {project.payments.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">Még nincs rögzített befizetés.</p>
        )}
        {project.payments.map((payment) => (
          <div
            key={payment.id}
            className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm"
          >
            <div>
              <p className="font-medium">{formatMoney(payment.amount)}</p>
              <p className="text-xs text-muted-foreground">
                {payment.method?.label ?? "Ismeretlen mód"} · {formatDateTime(payment.paidAt)}
                {payment.invoiceNumber && ` · Számla: ${payment.invoiceNumber}`}
              </p>
            </div>
            <button
              onClick={() => startTransition(() => deletePayment(payment.id))}
              className="touch-target flex items-center justify-center rounded-md p-1 text-muted-foreground hover:bg-danger-bg hover:text-danger"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
