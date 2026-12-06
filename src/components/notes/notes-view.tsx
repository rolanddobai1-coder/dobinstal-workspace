"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Inbox } from "lucide-react";
import { Input } from "@/components/ui/input";
import { QuickNoteButton } from "@/components/notes/quick-note-button";
import { formatDateTime } from "@/lib/utils";
import type { Customer, Note, Project } from "@prisma/client";

type NoteWithRelations = Note & { customer: Customer | null; project: Project | null };

export function NotesView({ notes }: { notes: NoteWithRelations[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) => n.title?.toLowerCase().includes(q) || n.content?.toLowerCase().includes(q)
    );
  }, [notes, query]);

  const inbox = filtered.filter((n) => !n.customerId && !n.projectId);
  const linked = filtered.filter((n) => n.customerId || n.projectId);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Jegyzetek</h1>
          <p className="text-sm text-muted-foreground">{notes.length} jegyzet</p>
        </div>
        <QuickNoteButton />
      </div>

      <Input placeholder="Keresés a jegyzetek között…" value={query} onChange={(e) => setQuery(e.target.value)} />

      {inbox.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="flex items-center gap-1.5 px-1 text-sm font-semibold text-muted-foreground">
            <Inbox className="size-4" /> Beérkezett (még nincs hozzárendelve)
          </h2>
          {inbox.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </section>
      )}

      {linked.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="px-1 text-sm font-semibold text-muted-foreground">Hozzárendelt jegyzetek</h2>
          {linked.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </section>
      )}

      {filtered.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">Nincs ilyen jegyzet.</p>
      )}
    </div>
  );
}

function NoteCard({ note }: { note: NoteWithRelations }) {
  return (
    <Link
      href={`/notes/${note.id}`}
      className="flex flex-col gap-1 rounded-xl border border-border bg-background px-4 py-3 hover:bg-surface/60"
    >
      <p className="font-medium">{note.title || "Névtelen jegyzet"}</p>
      {note.content && <p className="line-clamp-2 text-sm text-muted-foreground">{note.content}</p>}
      <div className="flex items-center gap-2 text-xs text-muted-foreground/80">
        <span>{formatDateTime(note.updatedAt)}</span>
        {note.customer && <span>· {note.customer.name || note.customer.phone}</span>}
        {note.project && <span>· {note.project.name}</span>}
      </div>
    </Link>
  );
}
