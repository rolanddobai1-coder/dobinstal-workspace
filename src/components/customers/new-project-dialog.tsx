"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus } from "lucide-react";
import { createProject } from "@/lib/actions/projects";
import type { ConfigOption } from "@prisma/client";

export function NewProjectDialog({
  customerId,
  workCategories,
}: {
  customerId: string;
  workCategories: ConfigOption[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="size-4" /> Új projekt
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Új projekt</DialogTitle>
        </DialogHeader>
        <form action={createProject} className="flex flex-col gap-4">
          <input type="hidden" name="customerId" value={customerId} />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Projekt neve</Label>
            <Input id="name" name="name" placeholder="pl. Padlófűtés telepítés" required autoFocus />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Leírás</Label>
            <Textarea id="description" name="description" rows={2} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="deadline">Határidő</Label>
            <Input id="deadline" name="deadline" type="date" />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Munkakategóriák</Label>
            <div className="grid grid-cols-2 gap-2">
              {workCategories.map((c) => (
                <label key={c.id} className="flex items-center gap-2 text-sm">
                  <Checkbox name="workCategoryIds" value={c.id} />
                  {c.label}
                </label>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button type="submit">Projekt létrehozása</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
