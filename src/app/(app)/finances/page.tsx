import Link from "next/link";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { computeProjectTotal } from "@/lib/pricing";
import { formatMoney, formatDate, cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function FinancesPage() {
  await verifySession();

  const projects = await prisma.project.findMany({
    where: { archivedAt: null },
    include: {
      customer: true,
      status: true,
      materialLists: { include: { items: true } },
      siteVisits: true,
      payments: { orderBy: { paidAt: "desc" } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const rows = projects
    .map((project) => {
      const total = computeProjectTotal(project);
      const paid = project.payments.reduce((s, p) => s + Number(p.amount), 0);
      return { project, total, paid, balance: total - paid };
    })
    .filter((r) => r.total > 0);

  const totals = rows.reduce(
    (acc, r) => ({
      total: acc.total + r.total,
      paid: acc.paid + r.paid,
      balance: acc.balance + r.balance,
    }),
    { total: 0, paid: 0, balance: 0 }
  );

  const outstanding = rows.filter((r) => r.balance > 0.01).sort((a, b) => b.balance - a.balance);
  const recentPayments = projects
    .flatMap((p) => p.payments.map((payment) => ({ payment, project: p })))
    .sort((a, b) => b.payment.paidAt.getTime() - a.payment.paidAt.getTime())
    .slice(0, 15);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Pénzügyek</h1>
        <p className="text-sm text-muted-foreground">Projektek pénzügyi áttekintése</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="min-w-0">
          <CardContent className="min-w-0 p-4">
            <p className="text-xs text-muted-foreground">Összes projektérték</p>
            <p className="truncate text-lg font-semibold sm:text-xl">{formatMoney(totals.total)}</p>
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardContent className="min-w-0 p-4">
            <p className="text-xs text-muted-foreground">Befizetve</p>
            <p className="truncate text-lg font-semibold text-success sm:text-xl">{formatMoney(totals.paid)}</p>
          </CardContent>
        </Card>
        <Card className={cn("min-w-0", totals.balance > 0.01 && "border-warning/30 bg-warning-bg/40")}>
          <CardContent className="min-w-0 p-4">
            <p className="text-xs text-muted-foreground">Kintlévőség</p>
            <p className="truncate text-lg font-semibold text-warning sm:text-xl">{formatMoney(totals.balance)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Nyitott egyenlegek</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {outstanding.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">Nincs kintlévőség 🎉</p>
          )}
          {outstanding.map(({ project, balance }) => (
            <Link
              key={project.id}
              href={`/customers/${project.customerId}?project=${project.id}`}
              className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 hover:bg-surface/60"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {project.customer.name || project.customer.phone || "Ügyfél"} – {project.name}
                </p>
                {project.status && <Badge variant="outline">{project.status.label}</Badge>}
              </div>
              <span className="shrink-0 font-semibold text-warning">{formatMoney(balance)}</span>
            </Link>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Legutóbbi befizetések</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {recentPayments.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">Még nincs rögzített befizetés.</p>
          )}
          {recentPayments.map(({ payment, project }) => (
            <Link
              key={payment.id}
              href={`/customers/${project.customerId}?project=${project.id}`}
              className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 hover:bg-surface/60"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {project.customer.name || project.customer.phone || "Ügyfél"} – {project.name}
                </p>
                <p className="text-xs text-muted-foreground">{formatDate(payment.paidAt)}</p>
              </div>
              <span className="shrink-0 font-semibold">{formatMoney(payment.amount)}</span>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
