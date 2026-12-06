import Link from "next/link";
import { CheckSquare } from "lucide-react";
import type { ConfigOption } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { NewCustomerDialog } from "@/components/customers/new-customer-dialog";
import { QuickNoteButton } from "@/components/notes/quick-note-button";

export function QuickTiles({ sources }: { sources: ConfigOption[] }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <Button asChild size="tile" variant="secondary" className="w-full">
        <Link href="/tasks">
          <CheckSquare className="size-6 text-brand" />
          <span className="text-sm font-medium">Feladatok</span>
        </Link>
      </Button>
      <NewCustomerDialog sources={sources} />
      <QuickNoteButton />
    </div>
  );
}
