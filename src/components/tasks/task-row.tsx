"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { cn, formatDate, isOverdue } from "@/lib/utils";
import { toggleTask } from "@/lib/actions/tasks";
import type { ConfigOption, Customer, Project, Subtask, Task } from "@prisma/client";

type TaskWithRelations = Task & {
  priority: ConfigOption | null;
  customer: Customer | null;
  project: Project | null;
  subtasks: Subtask[];
};

export function TaskRow({ task, onOpen }: { task: TaskWithRelations; onOpen?: (task: TaskWithRelations) => void }) {
  const [pending, startTransition] = useTransition();
  const overdue = !task.completed && isOverdue(task.dueDate);
  const doneSubtasks = task.subtasks.filter((s) => s.completed).length;

  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-xl border border-border bg-background px-3.5 py-3 transition-colors hover:bg-surface/60",
        pending && "opacity-60"
      )}
    >
      <Checkbox
        checked={task.completed}
        disabled={pending}
        onCheckedChange={(checked) =>
          startTransition(() => toggleTask(task.id, checked === true))
        }
        className="mt-0.5"
      />
      <button
        className="flex min-w-0 flex-1 flex-col items-start gap-1 text-left"
        onClick={() => onOpen?.(task)}
      >
        <span className={cn("text-sm font-medium", task.completed && "text-muted-foreground line-through")}>
          {task.title}
        </span>
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          {task.priority && (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium"
              style={{
                color: task.priority.color ?? undefined,
                backgroundColor: task.priority.color ? `${task.priority.color}1a` : undefined,
              }}
            >
              {task.priority.label}
            </span>
          )}
          {task.dueDate && (
            <Badge variant={overdue ? "danger" : "outline"} className="gap-1">
              {formatDate(task.dueDate)}
            </Badge>
          )}
          {task.subtasks.length > 0 && (
            <span>
              {doneSubtasks}/{task.subtasks.length} alfeladat
            </span>
          )}
          {task.customer && (
            <Link
              href={`/customers/${task.customer.id}`}
              className="text-brand hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              {task.customer.name || task.customer.phone || "Ügyfél"}
            </Link>
          )}
        </div>
      </button>
    </div>
  );
}
