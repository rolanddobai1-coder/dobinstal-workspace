"use client";

import { useTransition } from "react";
import Link from "next/link";
import { StickyNote, Plus } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import { createNoteForCustomer } from "@/lib/actions/notes";
import { Button } from "@/components/ui/button";
import type { Note } from "@prisma/client";

export function CustomerNotesTab({ customerId, notes }: { customerId: string; notes: Note[] }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-end">
        <Button
          size="sm"
          variant="secondary"
          disabled={pending}
          onClick={() => startTransition(() => createNoteForCustomer(customerId))}
        >
          <Plus className="size-4" /> Új jegyzet
        </Button>
      </div>
      {notes.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">Nincs jegyzet ennél az ügyfélnél.</p>
      )}
      {notes.map((note) => (
        <Link
          key={note.id}
          href={`/notes/${note.id}`}
          className="flex items-start gap-3 rounded-xl border border-border px-4 py-3 hover:bg-surface/60"
        >
          <StickyNote className="mt-0.5 size-4 shrink-0 text-brand" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{note.title || "Névtelen jegyzet"}</p>
            <p className="line-clamp-2 text-xs text-muted-foreground">{note.content}</p>
            <p className="mt-1 text-xs text-muted-foreground/70">{formatDateTime(note.updatedAt)}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
