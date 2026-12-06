"use client";

import { useState } from "react";
import { Pen, Eraser, Undo2, Trash2, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { HandwritingCanvas } from "@/components/notes/handwriting-canvas";
import type { HandwritingPage } from "@/lib/handwriting";

const COLORS = ["#111827", "#2563eb", "#dc2626", "#16a34a"];
const WIDTHS = [2, 4, 7];

export function HandwritingEditor({
  pages,
  onChange,
}: {
  pages: HandwritingPage[];
  onChange: (pages: HandwritingPage[]) => void;
}) {
  const [pageIndex, setPageIndex] = useState(0);
  const [color, setColor] = useState(COLORS[0]);
  const [width, setWidth] = useState(WIDTHS[1]);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");

  const safePages = pages.length > 0 ? pages : [{ strokes: [] }];
  const currentIndex = Math.min(pageIndex, safePages.length - 1);
  const currentPage = safePages[currentIndex];

  function updateCurrentPage(next: HandwritingPage) {
    const copy = [...safePages];
    copy[currentIndex] = next;
    onChange(copy);
  }

  function addPage() {
    const copy = [...safePages, { strokes: [] }];
    onChange(copy);
    setPageIndex(copy.length - 1);
  }

  function deletePage() {
    if (safePages.length <= 1) {
      onChange([{ strokes: [] }]);
      return;
    }
    const copy = safePages.filter((_, i) => i !== currentIndex);
    onChange(copy);
    setPageIndex(Math.max(0, currentIndex - 1));
  }

  function undo() {
    if (currentPage.strokes.length === 0) return;
    updateCurrentPage({ strokes: currentPage.strokes.slice(0, -1) });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 rounded-lg bg-surface p-1">
          <button
            type="button"
            aria-label="Toll"
            onClick={() => setTool("pen")}
            className={cn(
              "touch-target flex items-center justify-center rounded-md p-1.5",
              tool === "pen" && "bg-background shadow-sm"
            )}
          >
            <Pen className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Radír"
            onClick={() => setTool("eraser")}
            className={cn(
              "touch-target flex items-center justify-center rounded-md p-1.5",
              tool === "eraser" && "bg-background shadow-sm"
            )}
          >
            <Eraser className="size-4" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Szín ${c}`}
              onClick={() => {
                setColor(c);
                setTool("pen");
              }}
              className={cn(
                "size-7 rounded-full border-2",
                color === c && tool === "pen" ? "border-foreground" : "border-transparent"
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        <div className="flex items-center gap-1">
          {WIDTHS.map((w) => (
            <button
              key={w}
              type="button"
              aria-label={`Vonalvastagság ${w}`}
              onClick={() => setWidth(w)}
              className={cn(
                "flex size-7 items-center justify-center rounded-full",
                width === w ? "bg-surface" : ""
              )}
            >
              <span className="rounded-full bg-foreground" style={{ width: w + 2, height: w + 2 }} />
            </button>
          ))}
        </div>

        <Button type="button" variant="ghost" size="sm" onClick={undo}>
          <Undo2 className="size-4" /> Visszavonás
        </Button>
        <Button type="button" variant="ghost" size="sm" className="text-danger hover:bg-danger-bg" onClick={deletePage}>
          <Trash2 className="size-4" /> Oldal törlése
        </Button>
      </div>

      <HandwritingCanvas page={currentPage} onChange={updateCurrentPage} color={color} strokeWidth={width} tool={tool} />

      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          aria-label="Előző oldal"
          disabled={currentIndex === 0}
          onClick={() => setPageIndex(currentIndex - 1)}
          className="touch-target flex items-center justify-center rounded-full p-1.5 disabled:opacity-30"
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="text-sm text-muted-foreground">
          {currentIndex + 1}. oldal / {safePages.length}
        </span>
        <button
          type="button"
          aria-label="Következő oldal"
          disabled={currentIndex === safePages.length - 1}
          onClick={() => setPageIndex(currentIndex + 1)}
          className="touch-target flex items-center justify-center rounded-full p-1.5 disabled:opacity-30"
        >
          <ChevronRight className="size-4" />
        </button>
        <Button type="button" variant="secondary" size="sm" onClick={addPage}>
          <Plus className="size-4" /> Új oldal
        </Button>
      </div>
    </div>
  );
}
