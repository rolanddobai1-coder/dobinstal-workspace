"use client";

import { useState } from "react";
import { TaskRow } from "@/components/tasks/task-row";
import { QuickTaskDialog } from "@/components/tasks/quick-task-dialog";
import { TaskDetailDialog } from "@/components/tasks/task-detail-dialog";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import type { TaskWithRelations } from "@/lib/types";
import type { ConfigOption } from "@prisma/client";

export function CustomerTasksTab({
  customerId,
  tasks,
  priorities,
}: {
  customerId: string;
  tasks: TaskWithRelations[];
  priorities: ConfigOption[];
}) {
  const [selected, setSelected] = useState<TaskWithRelations | null>(null);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <QuickTaskDialog
          customerId={customerId}
          trigger={
            <Button size="sm" variant="secondary">
              <Plus className="size-4" /> Új feladat
            </Button>
          }
        />
      </div>
      {tasks.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Nincs feladat ehhez az ügyfélhez.
        </p>
      )}
      {tasks.map((task) => (
        <TaskRow key={task.id} task={task} onOpen={setSelected} />
      ))}
      <TaskDetailDialog
        task={selected}
        priorities={priorities}
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
      />
    </div>
  );
}
