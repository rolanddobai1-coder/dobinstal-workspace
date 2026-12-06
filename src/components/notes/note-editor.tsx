"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, Archive, CheckSquare, User, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  updateNote,
  assignNoteToCustomer,
  assignNoteToProject,
  convertNoteToTask,
  archiveNote,
} from "@/lib/actions/notes";
import type { Customer, Note, Project } from "@prisma/client";

export function NoteEditor({
  note,
  customers,
  projects,
}: {
  note: Note & { customer: Customer | null; project: Project | null };
  customers: Pick<Customer, "id" | "name" | "phone">[];
  projects: Pick<Project, "id" | "name">[];
}) {
  const [title, setTitle] = useState(note.title ?? "");
  const [content, setContent] = useState(note.content ?? "");
  const [saved, setSaved] = useState(true);
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function scheduleSave(nextTitle: string, nextContent: string) {
    setSaved(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const fd = new FormData();
      fd.set("id", note.id);
      fd.set("title", nextTitle);
      fd.set("content", nextContent);
      startTransition(async () => {
        await updateNote(fd);
        setSaved(true);
      });
    }, 600);
  }

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Link href="/notes" className="rounded-full p-1.5 hover:bg-surface">
          <ArrowLeft className="size-5" />
        </Link>
        <span className="text-xs text-muted-foreground">
          {pending ? "Mentés…" : saved ? "Mentve" : "Mentés…"}
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => startTransition(() => { convertNoteToTask(note.id); })}
          >
            <CheckSquare className="size-4" /> Feladattá alakítás
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-danger hover:bg-danger-bg"
            onClick={() => startTransition(() => archiveNote(note.id))}
          >
            <Archive className="size-4" /> Archiválás
          </Button>
        </div>
      </div>

      <Input
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          scheduleSave(e.target.value, content);
        }}
        placeholder="Cím"
        className="h-auto border-0 px-0 text-xl font-semibold shadow-none focus-visible:ring-0"
      />
      <Textarea
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          scheduleSave(title, e.target.value);
        }}
        placeholder="Kezdj el írni…"
        className="min-h-[50vh] resize-none border-0 px-0 shadow-none focus-visible:ring-0"
        autoFocus
      />

      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <User className="size-4 text-muted-foreground" />
        <Select
          value={note.customerId ?? undefined}
          onValueChange={(value) => startTransition(() => { assignNoteToCustomer(note.id, value); })}
        >
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Hozzárendelés ügyfélhez" />
          </SelectTrigger>
          <SelectContent>
            {customers.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name || c.phone || "Névtelen ügyfél"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {note.customerId && projects.length > 0 && (
          <Select
            value={note.projectId ?? undefined}
            onValueChange={(value) =>
              startTransition(() => assignNoteToProject(note.id, value, note.customerId!))
            }
          >
            <SelectTrigger className="w-56">
              <SelectValue placeholder="Hozzárendelés projekthez" />
            </SelectTrigger>
            <SelectContent>
              {projects.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {note.customer && (
          <Link
            href={`/customers/${note.customer.id}`}
            className="flex items-center gap-1 rounded-full bg-brand-light px-2.5 py-1 text-xs font-medium text-brand"
          >
            <Check className="size-3" /> {note.customer.name || note.customer.phone}
          </Link>
        )}
      </div>
    </div>
  );
}
