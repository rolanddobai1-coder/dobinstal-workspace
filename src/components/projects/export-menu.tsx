"use client";

import { FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const TEMPLATES = [
  { key: "customer", label: "Ügyfél árajánlat" },
  { key: "supplier", label: "Beszállítói igénylés" },
  { key: "checklist", label: "Belső szerelési lista" },
  { key: "financial", label: "Belső pénzügyi kimutatás" },
] as const;

export function ExportMenu({ projectId }: { projectId: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <FileDown className="size-4" /> Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        {TEMPLATES.map((t) => (
          <div key={t.key}>
            <DropdownMenuLabel>{t.label}</DropdownMenuLabel>
            <div className="flex gap-1 px-2.5 pb-1.5">
              {(["pdf", "xlsx", "csv"] as const).map((format) => (
                <DropdownMenuItem key={format} asChild className="flex-1 justify-center px-2 py-1 text-xs uppercase">
                  <a
                    href={`/api/projects/${projectId}/export?template=${t.key}&format=${format}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {format}
                  </a>
                </DropdownMenuItem>
              ))}
            </div>
            <DropdownMenuSeparator />
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
