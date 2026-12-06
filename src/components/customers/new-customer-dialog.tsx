"use client";

import { useActionState, useState } from "react";
import { createQuickCustomer, type QuickCustomerState } from "@/lib/actions/customers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UserPlus } from "lucide-react";
import type { ConfigOption } from "@prisma/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function NewCustomerDialog({
  sources,
  trigger,
}: {
  sources: ConfigOption[];
  trigger?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<QuickCustomerState, FormData>(
    createQuickCustomer,
    undefined
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="tile" variant="secondary" className="w-full">
            <UserPlus className="size-6 text-brand" />
            <span className="text-sm font-medium">Új ügyfél</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Új ügyfél</DialogTitle>
          <DialogDescription>
            Csak annyit adj meg, amennyit tudsz — minden mező opcionális, de legalább egyet tölts ki.
          </DialogDescription>
        </DialogHeader>
        <form action={action} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Név</Label>
            <Input id="name" name="name" placeholder="pl. Kovács János" autoFocus />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="phone">Telefonszám</Label>
            <Input id="phone" name="phone" placeholder="+40 7xx xxx xxx" type="tel" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="location">Helyszín</Label>
            <Input id="location" name="location" placeholder="Település, cím vagy Google Maps link" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="acquisitionSourceId">Honnan talált ránk?</Label>
            <Select name="acquisitionSourceId">
              <SelectTrigger id="acquisitionSourceId">
                <SelectValue placeholder="Válassz (opcionális)" />
              </SelectTrigger>
              <SelectContent>
                {sources.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {state?.error && (
            <p className="rounded-lg bg-danger-bg px-3 py-2 text-sm text-danger">{state.error}</p>
          )}
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Mentés…" : "Ügyfél létrehozása"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
