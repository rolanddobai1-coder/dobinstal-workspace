"use client";

import { useTransition } from "react";
import { StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createQuickNote } from "@/lib/actions/notes";

export function QuickNoteButton() {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      size="tile"
      variant="secondary"
      className="w-full"
      disabled={pending}
      onClick={() => startTransition(() => createQuickNote())}
    >
      <StickyNote className="size-6 text-brand" />
      <span className="text-sm font-medium">Gyors jegyzet</span>
    </Button>
  );
}
