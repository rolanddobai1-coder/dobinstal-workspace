"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaskRow } from "@/components/tasks/task-row";
import { TaskDetailDialog } from "@/components/tasks/task-detail-dialog";
import { QuickTaskDialog } from "@/components/tasks/quick-task-dialog";
import type { ConfigOption, Customer, Project, Subtask, Task } from "@prisma/client";

type TaskWithRelations = Task & {
  priority: ConfigOption | null;
  customer: Customer | null;
  project: Project | null;
  subtasks: Subtask[];
};

export function TasksView({
  tasks,
  priorities,
}: {
  tasks: TaskWithRelations[];
  priorities: ConfigOption[];
}) {
  const [filter, setFilter] = useState<"open" | "completed" | "all">("open");
  const [selected, setSelected] = useState<TaskWithRelations | null>(null);

  const filtered = useMemo(() => {
    if (filter === "open") return tasks.filter((t) => !t.completed);
    if (filter === "completed") return tasks.filter((t) => t.completed);
    return tasks;
  }, [tasks, filter]);

  const openCount = tasks.filter((t) => !t.completed).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Feladatok</h1>
          <p className="text-sm text-muted-foreground">{openCount} nyitott feladat</p>
        </div>
        <QuickTaskDialog
          trigger={
            <Button size="icon">
              <Plus className="size-5" />
            </Button>
          }
        />
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <TabsList>
          <TabsTrigger value="open">Nyitott</TabsTrigger>
          <TabsTrigger value="completed">Kész</TabsTrigger>
          <TabsTrigger value="all">Összes</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="flex flex-col gap-2">
        {filtered.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">Nincs ide tartozó feladat.</p>
        )}
        {filtered.map((task) => (
          <TaskRow key={task.id} task={task} onOpen={setSelected} />
        ))}
      </div>

      <TaskDetailDialog
        task={selected}
        priorities={priorities}
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
      />
    </div>
  );
}
