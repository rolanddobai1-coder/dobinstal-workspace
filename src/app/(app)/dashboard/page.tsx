import Link from "next/link";
import { AlertTriangle, Wallet } from "lucide-react";
import { verifySession } from "@/lib/dal";
import { getDashboardData } from "@/lib/queries/dashboard";
import { getOptions } from "@/lib/config-options";
import { QuickTiles } from "@/components/dashboard/quick-tiles";
import { TaskRow } from "@/components/tasks/task-row";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMoney } from "@/lib/utils";
import { ConfigOptionType } from "@prisma/client";

export default async function DashboardPage() {
  const session = await verifySession();
  const [{ grouped, overdueTasks, unpaidProjects }, sources] = await Promise.all([
    getDashboardData(),
    getOptions(ConfigOptionType.ACQUISITION_SOURCE),
  ]);

  const firstName = session.name.split(" ")[0];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm text-muted-foreground">Szia, {firstName}!</p>
        <h1 className="text-2xl font-semibold">Mai áttekintés</h1>
      </div>

      <QuickTiles sources={sources} />

      {overdueTasks.length > 0 && (
        <Card className="border-danger/30 bg-danger-bg/40">
          <CardHeader className="flex-row items-center gap-2 space-y-0 pb-2">
            <AlertTriangle className="size-4 text-danger" />
            <CardTitle className="text-sm text-danger">
              {overdueTasks.length} lejárt határidejű feladat
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 pt-0">
            {overdueTasks.slice(0, 5).map((task) => (
              <TaskRow key={task.id} task={task as any} />
            ))}
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col gap-5">
        {grouped.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
              <p className="text-sm font-medium">Nincs nyitott feladatod 🎉</p>
              <p className="text-sm text-muted-foreground">
                Minden el van intézve. Hozz létre egy új feladatot, ha szükséges.
              </p>
            </CardContent>
          </Card>
        )}
        {grouped.map((group) => (
          <section key={group.priority?.id ?? "none"} className="flex flex-col gap-2">
            <h2 className="flex items-center gap-2 px-1 text-sm font-semibold text-muted-foreground">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: group.priority?.color ?? "#94a3b8" }}
              />
              {group.priority?.label ?? "Egyéb"}
              <span className="font-normal text-muted-foreground/70">({group.tasks.length})</span>
            </h2>
            <div className="flex flex-col gap-2">
              {group.tasks.map((task) => (
                <TaskRow key={task.id} task={task as any} />
              ))}
            </div>
          </section>
        ))}
      </div>

      {unpaidProjects.length > 0 && (
        <Card className="border-warning/30 bg-warning-bg/40">
          <CardHeader className="flex-row items-center gap-2 space-y-0 pb-2">
            <Wallet className="size-4 text-warning" />
            <CardTitle className="text-sm text-warning">
              Kintlévőségek ({unpaidProjects.length} projekt)
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1.5 pt-0">
            {unpaidProjects.slice(0, 5).map(({ project, balance }) => (
              <Link
                key={project.id}
                href={`/customers/${project.customerId}?project=${project.id}`}
                className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-surface/60"
              >
                <span className="min-w-0 truncate">
                  {project.customer.name || project.customer.phone || "Ügyfél"} – {project.name}
                </span>
                <span className="shrink-0 font-semibold text-warning">{formatMoney(balance)}</span>
              </Link>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
