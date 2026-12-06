"use client";

import { useState, useTransition } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Plus } from "lucide-react";
import {
  updateTaskDetail,
  deleteTask,
  addSubtask,
  toggleSubtask,
  deleteSubtask,
} from "@/lib/actions/tasks";
import type { ConfigOption, Customer, Project, Subtask, Task } from "@prisma/client";

type TaskWithRelations = Task & {
  priority: ConfigOption | null;
  customer: Customer | null;
  project: Project | null;
  subtasks: Subtask[];
};

function toInputDate(value: Date | null) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 16);
}

export function TaskDetailDialog({
  task,
  priorities,
  open,
  onOpenChange,
}: {
  task: TaskWithRelations | null;
  priorities: ConfigOption[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [newSubtask, setNewSubtask] = useState("");

  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Feladat szerkesztése</DialogTitle>
        </DialogHeader>
        <form
          action={(formData) => startTransition(() => updateTaskDetail(formData))}
          className="flex flex-col gap-4"
        >
          <input type="hidden" name="id" value={task.id} />
          {task.customerId && <input type="hidden" name="customerId" value={task.customerId} />}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">Cím</Label>
            <Input id="title" name="title" defaultValue={task.title} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Leírás</Label>
            <Textarea id="description" name="description" defaultValue={task.description ?? ""} rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>Prioritás</Label>
              <Select name="priorityId" defaultValue={task.priorityId ?? undefined}>
                <SelectTrigger>
                  <SelectValue placeholder="Nincs" />
                </SelectTrigger>
                <SelectContent>
                  {priorities.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dueDate">Határidő</Label>
              <Input
                id="dueDate"
                name="dueDate"
                type="datetime-local"
                defaultValue={toInputDate(task.dueDate)}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reminderAt">Emlékeztető</Label>
            <Input
              id="reminderAt"
              name="reminderAt"
              type="datetime-local"
              defaultValue={toInputDate(task.reminderAt)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Alfeladatok</Label>
            <div className="flex flex-col gap-1.5">
              {task.subtasks.map((st) => (
                <div key={st.id} className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5">
                  <Checkbox
                    checked={st.completed}
                    onCheckedChange={(checked) =>
                      startTransition(() => toggleSubtask(st.id, checked === true))
                    }
                  />
                  <span className={st.completed ? "flex-1 text-sm text-muted-foreground line-through" : "flex-1 text-sm"}>
                    {st.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => startTransition(() => deleteSubtask(st.id))}
                    className="text-muted-foreground hover:text-danger"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Új alfeladat…"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newSubtask.trim()) {
                    e.preventDefault();
                    startTransition(() => addSubtask(task.id, newSubtask));
                    setNewSubtask("");
                  }
                }}
              />
              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={() => {
                  if (newSubtask.trim()) {
                    startTransition(() => addSubtask(task.id, newSubtask));
                    setNewSubtask("");
                  }
                }}
              >
                <Plus className="size-4" />
              </Button>
            </div>
          </div>

          <DialogFooter className="justify-between sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              className="text-danger hover:bg-danger-bg"
              onClick={() => {
                startTransition(() => deleteTask(task.id));
                onOpenChange(false);
              }}
            >
              <Trash2 className="size-4" />
              Törlés
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Mentés…" : "Mentés"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
