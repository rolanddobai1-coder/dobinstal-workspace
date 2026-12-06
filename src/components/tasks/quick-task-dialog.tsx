"use client";

import { useActionState, useEffect, useState } from "react";
import { createQuickTask, type QuickTaskState } from "@/lib/actions/tasks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CheckSquare } from "lucide-react";

export function QuickTaskDialog({
  trigger,
  customerId,
  projectId,
}: {
  trigger?: React.ReactNode;
  customerId?: string;
  projectId?: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<QuickTaskState, FormData>(createQuickTask, undefined);

  useEffect(() => {
    if (state?.success) setOpen(false);
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="tile" variant="secondary" className="w-full">
            <CheckSquare className="size-6 text-brand" />
            <span className="text-sm font-medium">Feladatok</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Új feladat</DialogTitle>
        </DialogHeader>
        <form action={action} className="flex flex-col gap-4">
          <Input
            name="title"
            placeholder="pl. Radiátor csere – Lelei"
            autoFocus
            required
          />
          {customerId && <input type="hidden" name="customerId" value={customerId} />}
          {projectId && <input type="hidden" name="projectId" value={projectId} />}
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Mentés…" : "Feladat létrehozása"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
