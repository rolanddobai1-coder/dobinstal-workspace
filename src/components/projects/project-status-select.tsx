"use client";

import { useTransition } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { updateProjectStatus } from "@/lib/actions/projects";
import type { ConfigOption } from "@prisma/client";

export function ProjectStatusSelect({
  projectId,
  statusId,
  statuses,
}: {
  projectId: string;
  statusId: string | null;
  statuses: ConfigOption[];
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Select
      value={statusId ?? undefined}
      disabled={pending}
      onValueChange={(value) => startTransition(() => updateProjectStatus(projectId, value))}
    >
      <SelectTrigger className="h-8 w-auto gap-1.5 rounded-full border-0 bg-brand-light px-3 text-xs font-medium text-brand">
        <SelectValue placeholder="Státusz" />
      </SelectTrigger>
      <SelectContent>
        {statuses.map((s) => (
          <SelectItem key={s.id} value={s.id}>
            {s.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
