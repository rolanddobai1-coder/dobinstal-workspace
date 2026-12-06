import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { getOptions } from "@/lib/config-options";
import { ConfigOptionType } from "@prisma/client";
import { TasksView } from "@/components/tasks/tasks-view";

export default async function TasksPage() {
  await verifySession();

  const [tasks, priorities] = await Promise.all([
    prisma.task.findMany({
      include: { priority: true, customer: true, project: true, subtasks: true },
      orderBy: [{ completed: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
    }),
    getOptions(ConfigOptionType.TASK_PRIORITY),
  ]);

  return <TasksView tasks={tasks} priorities={priorities} />;
}
