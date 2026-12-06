import { prisma } from "@/lib/db";
import { computeProjectTotal } from "@/lib/automation";

const PRIORITY_ORDER = ["urgent_important", "important", "urgent", "normal", "low"];

export async function getDashboardData() {
  const [tasks, priorities] = await Promise.all([
    prisma.task.findMany({
      where: { completed: false },
      include: { priority: true, customer: true, project: true, subtasks: true },
      orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
    }),
    prisma.configOption.findMany({ where: { type: "TASK_PRIORITY" }, orderBy: { sortOrder: "asc" } }),
  ]);

  const grouped = priorities
    .map((p) => ({
      priority: p,
      tasks: tasks.filter((t) => t.priorityId === p.id),
    }))
    .filter((g) => g.tasks.length > 0)
    .sort((a, b) => PRIORITY_ORDER.indexOf(a.priority.key) - PRIORITY_ORDER.indexOf(b.priority.key));

  const unassigned = tasks.filter((t) => !t.priorityId);
  if (unassigned.length) grouped.push({ priority: null as any, tasks: unassigned });

  const now = new Date();
  const overdueTasks = tasks.filter((t) => t.dueDate && t.dueDate < now);

  const activeProjects = await prisma.project.findMany({
    where: { archivedAt: null },
    include: {
      customer: true,
      materialLists: { include: { items: true } },
      payments: true,
      siteVisits: true,
      status: true,
    },
  });

  const unpaidProjects = activeProjects
    .map((project) => {
      const total = computeProjectTotal(project);
      const paid = project.payments.reduce((sum, p) => sum + Number(p.amount), 0);
      const balance = total - paid;
      return { project, total, paid, balance };
    })
    .filter((p) => p.balance > 0.01 && p.total > 0)
    .sort((a, b) => b.balance - a.balance);

  return { grouped, overdueTasks, unpaidProjects, totalOpenTasks: tasks.length };
}
