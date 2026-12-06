"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, EyeOff, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  createConfigOption,
  updateConfigOption,
  toggleConfigOption,
} from "@/lib/actions/settings";
import { cn } from "@/lib/utils";
import type { ConfigOption, ConfigOptionType } from "@prisma/client";

export function OptionListEditor({
  type,
  options,
  withPrice,
  withColor,
}: {
  type: ConfigOptionType;
  options: ConfigOption[];
  withPrice?: boolean;
  withColor?: boolean;
}) {
  const [editing, setEditing] = useState<ConfigOption | null>(null);
  const [creating, setCreating] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1.5">
        {options.map((option) => (
          <div
            key={option.id}
            className={cn(
              "flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2",
              !option.isActive && "opacity-50"
            )}
          >
            <div className="flex items-center gap-2">
              {withColor && option.color && (
                <span className="size-2.5 rounded-full" style={{ backgroundColor: option.color }} />
              )}
              <span className="text-sm font-medium">{option.label}</span>
              {withPrice && (option.metadata as { price?: number } | null)?.price !== undefined && (
                <span className="text-xs text-muted-foreground">
                  {(option.metadata as { price?: number }).price} RON
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setEditing(option)}
                className="rounded-md p-1.5 text-muted-foreground hover:bg-surface"
              >
                <Pencil className="size-3.5" />
              </button>
              <button
                onClick={() =>
                  startTransition(() => toggleConfigOption(option.id, !option.isActive))
                }
                className="rounded-md p-1.5 text-muted-foreground hover:bg-surface"
                title={option.isActive ? "Letiltás" : "Engedélyezés"}
              >
                {option.isActive ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              </button>
            </div>
          </div>
        ))}
        {options.length === 0 && (
          <p className="py-4 text-center text-sm text-muted-foreground">Még nincs egyetlen elem sem.</p>
        )}
      </div>

      <Button variant="secondary" size="sm" className="self-start" onClick={() => setCreating(true)}>
        <Plus className="size-4" /> Új elem
      </Button>

      <OptionFormDialog
        type={type}
        option={editing ?? undefined}
        open={!!editing || creating}
        withPrice={withPrice}
        withColor={withColor}
        onOpenChange={(open) => {
          if (!open) {
            setEditing(null);
            setCreating(false);
          }
        }}
      />
    </div>
  );
}

function OptionFormDialog({
  type,
  option,
  open,
  withPrice,
  withColor,
  onOpenChange,
}: {
  type: ConfigOptionType;
  option?: ConfigOption;
  open: boolean;
  withPrice?: boolean;
  withColor?: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{option ? "Elem szerkesztése" : "Új elem"}</DialogTitle>
        </DialogHeader>
        <form
          action={async (formData) => {
            if (option) {
              formData.set("id", option.id);
              await updateConfigOption(formData);
            } else {
              formData.set("type", type);
              await createConfigOption(formData);
            }
            onOpenChange(false);
          }}
          className="flex flex-col gap-3"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="label">Megnevezés</Label>
            <Input id="label" name="label" defaultValue={option?.label ?? ""} required autoFocus />
          </div>
          {withPrice && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="price">Alapár (RON)</Label>
              <Input
                id="price"
                name="price"
                type="number"
                step="any"
                defaultValue={(option?.metadata as { price?: number } | null)?.price ?? 0}
              />
            </div>
          )}
          {withColor && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="color">Szín</Label>
              <Input id="color" name="color" type="color" defaultValue={option?.color ?? "#0b3a6e"} className="h-11 w-20 p-1" />
            </div>
          )}
          <DialogFooter>
            <Button type="submit">Mentés</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
