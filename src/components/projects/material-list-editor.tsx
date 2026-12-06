"use client";

import { useRef, useState, useTransition } from "react";
import { Plus, Trash2, Copy, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  addMaterialItem,
  deleteMaterialItem,
  updateMaterialItem,
  duplicateMaterialList,
  deleteMaterialList,
} from "@/lib/actions/materials";
import { ProductPicker } from "@/components/products/product-picker";
import { formatMoney, cn } from "@/lib/utils";
import type { ConfigOption } from "@prisma/client";
import type { MaterialListWithItems, MaterialListItemWithRelations } from "@/lib/types";

function lineTotal(item: { quantity: unknown; sellingPrice: unknown; discountPct: unknown; vatRate: unknown }) {
  const qty = Number(item.quantity);
  const price = Number(item.sellingPrice);
  const discount = Number(item.discountPct);
  const vat = Number(item.vatRate);
  const net = qty * price * (1 - discount / 100);
  return { net, gross: net * (1 + vat / 100) };
}

export function MaterialListEditor({
  list,
  units,
  defaultVatRate,
}: {
  list: MaterialListWithItems;
  units: ConfigOption[];
  defaultVatRate: number;
}) {
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(true);

  const totals = list.items.reduce(
    (acc, item) => {
      const { net, gross } = lineTotal(item);
      return { net: acc.net + net, gross: acc.gross + gross };
    },
    { net: 0, gross: 0 }
  );

  return (
    <div className="rounded-xl border border-border">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 border-b border-border px-4 py-3">
        <button
          className="flex min-w-0 items-center gap-1.5 text-sm font-semibold"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <ChevronDown className="size-4 shrink-0" /> : <ChevronRight className="size-4 shrink-0" />}
          <span className="truncate">{list.name}</span>
        </button>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>
            Nettó: <b className="text-foreground">{formatMoney(totals.net)}</b>
          </span>
          <span>
            Bruttó: <b className="text-foreground">{formatMoney(totals.gross)}</b>
          </span>
          <button
            title="Másolás"
            onClick={() => startTransition(() => { duplicateMaterialList(list.id); })}
            className="touch-target flex items-center justify-center rounded-md p-1 hover:bg-surface"
          >
            <Copy className="size-3.5" />
          </button>
          <button
            title="Lista törlése"
            onClick={() => startTransition(() => deleteMaterialList(list.id, list.projectId))}
            className="touch-target flex items-center justify-center rounded-md p-1 hover:bg-danger-bg hover:text-danger"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>

      {open && (
        <div className="flex flex-col gap-2 p-3">
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[700px] text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="pb-1.5 font-medium">Tétel</th>
                  <th className="pb-1.5 font-medium">Menny.</th>
                  <th className="pb-1.5 font-medium">Egys.</th>
                  <th className="pb-1.5 font-medium">Eladási ár</th>
                  <th className="pb-1.5 font-medium">Kedv. %</th>
                  <th className="pb-1.5 font-medium">ÁFA %</th>
                  <th className="pb-1.5 font-medium">Összeg</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.items.map((item) => (
                  <ItemRow key={item.id} item={item} units={units} pending={pending} startTransition={startTransition} />
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2 sm:hidden">
            {list.items.map((item) => (
              <ItemCard key={item.id} item={item} units={units} pending={pending} startTransition={startTransition} />
            ))}
          </div>

          <NewItemRow
            materialListId={list.id}
            units={units}
            defaultVatRate={defaultVatRate}
            pending={pending}
            startTransition={startTransition}
          />
        </div>
      )}
    </div>
  );
}

function ItemRow({
  item,
  units,
  pending,
  startTransition,
}: {
  item: MaterialListItemWithRelations;
  units: ConfigOption[];
  pending: boolean;
  startTransition: (fn: () => void) => void;
}) {
  const { gross } = lineTotal(item);
  const formRef = useRef<HTMLFormElement>(null);

  function submit() {
    if (!formRef.current) return;
    const formData = new FormData(formRef.current);
    startTransition(() => updateMaterialItem(formData));
  }

  const cellInput = "h-8 border-0 bg-transparent px-1 shadow-none focus-visible:bg-surface";

  return (
    <tr className={cn("border-t border-border/70 [&>td]:align-middle", pending && "opacity-70")}>
      <>
        <td className="py-1.5 pr-2 w-48">
          <form ref={formRef} id={`item-form-${item.id}`} className="hidden">
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="materialListId" value={item.materialListId} />
          </form>
          <Input
            name="customName"
            form={`item-form-${item.id}`}
            defaultValue={item.customName ?? item.product?.name ?? ""}
            className={cn(cellInput, "min-w-36")}
            onBlur={submit}
          />
        </td>
        <td className="py-1.5 pr-2 w-20">
          <Input
            name="quantity"
            form={`item-form-${item.id}`}
            type="number"
            step="any"
            defaultValue={Number(item.quantity)}
            className={cn(cellInput, "w-20")}
            onBlur={submit}
          />
        </td>
        <td className="py-1.5 pr-2 w-24">
          <Select
            name="unitId"
            form={`item-form-${item.id}`}
            defaultValue={item.unitId ?? undefined}
            onValueChange={submit}
          >
            <SelectTrigger className="h-8 border-0 bg-transparent px-1 shadow-none">
              <SelectValue placeholder="egys." />
            </SelectTrigger>
            <SelectContent>
              {units.map((u) => (
                <SelectItem key={u.id} value={u.id}>
                  {u.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </td>
        <td className="py-1.5 pr-2 w-24">
          <Input
            name="sellingPrice"
            form={`item-form-${item.id}`}
            type="number"
            step="any"
            defaultValue={Number(item.sellingPrice)}
            className={cn(cellInput, "w-24")}
            onBlur={submit}
          />
        </td>
        <td className="py-1.5 pr-2 w-16">
          <Input
            name="discountPct"
            form={`item-form-${item.id}`}
            type="number"
            step="any"
            defaultValue={Number(item.discountPct)}
            className={cn(cellInput, "w-16")}
            onBlur={submit}
          />
        </td>
        <td className="py-1.5 pr-2 w-16">
          <Input
            name="vatRate"
            form={`item-form-${item.id}`}
            type="number"
            step="any"
            defaultValue={Number(item.vatRate)}
            className={cn(cellInput, "w-16")}
            onBlur={submit}
          />
        </td>
        <td className="py-1.5 pr-2 whitespace-nowrap font-medium">{formatMoney(gross)}</td>
        <td className="py-1.5">
          <button
            type="button"
            onClick={() => startTransition(() => deleteMaterialItem(item.id))}
            className="touch-target flex items-center justify-center rounded-md p-1 text-muted-foreground hover:bg-danger-bg hover:text-danger"
          >
            <Trash2 className="size-3.5" />
          </button>
        </td>
      </>
    </tr>
  );
}

function ItemCard({
  item,
  units,
  pending,
  startTransition,
}: {
  item: MaterialListItemWithRelations;
  units: ConfigOption[];
  pending: boolean;
  startTransition: (fn: () => void) => void;
}) {
  const { gross } = lineTotal(item);
  const formRef = useRef<HTMLFormElement>(null);
  const formId = `item-form-mobile-${item.id}`;

  function submit() {
    if (!formRef.current) return;
    const formData = new FormData(formRef.current);
    startTransition(() => updateMaterialItem(formData));
  }

  const fieldInput = "h-9";

  return (
    <div className={cn("flex flex-col gap-2 rounded-lg border border-border/70 p-2.5", pending && "opacity-70")}>
      <form ref={formRef} id={formId} className="hidden">
        <input type="hidden" name="id" value={item.id} />
        <input type="hidden" name="materialListId" value={item.materialListId} />
      </form>

      <div className="flex items-start justify-between gap-2">
        <Input
          name="customName"
          form={formId}
          defaultValue={item.customName ?? item.product?.name ?? ""}
          className={cn(fieldInput, "flex-1")}
          onBlur={submit}
        />
        <button
          type="button"
          onClick={() => startTransition(() => deleteMaterialItem(item.id))}
          className="touch-target flex shrink-0 items-center justify-center rounded-md p-1 text-muted-foreground hover:bg-danger-bg hover:text-danger"
        >
          <Trash2 className="size-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-0.5 text-xs text-muted-foreground">
          Menny.
          <Input
            name="quantity"
            form={formId}
            type="number"
            step="any"
            defaultValue={Number(item.quantity)}
            className={fieldInput}
            onBlur={submit}
          />
        </label>
        <label className="flex flex-col gap-0.5 text-xs text-muted-foreground">
          Egys.
          <Select name="unitId" form={formId} defaultValue={item.unitId ?? undefined} onValueChange={submit}>
            <SelectTrigger className={cn(fieldInput, "w-full")}>
              <SelectValue placeholder="egys." />
            </SelectTrigger>
            <SelectContent>
              {units.map((u) => (
                <SelectItem key={u.id} value={u.id}>
                  {u.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <label className="flex flex-col gap-0.5 text-xs text-muted-foreground">
          Eladási ár
          <Input
            name="sellingPrice"
            form={formId}
            type="number"
            step="any"
            defaultValue={Number(item.sellingPrice)}
            className={fieldInput}
            onBlur={submit}
          />
        </label>
        <label className="flex flex-col gap-0.5 text-xs text-muted-foreground">
          Kedv. %
          <Input
            name="discountPct"
            form={formId}
            type="number"
            step="any"
            defaultValue={Number(item.discountPct)}
            className={fieldInput}
            onBlur={submit}
          />
        </label>
        <label className="flex flex-col gap-0.5 text-xs text-muted-foreground">
          ÁFA %
          <Input
            name="vatRate"
            form={formId}
            type="number"
            step="any"
            defaultValue={Number(item.vatRate)}
            className={fieldInput}
            onBlur={submit}
          />
        </label>
        <div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
          Összeg
          <div className="flex h-9 items-center font-medium text-foreground">{formatMoney(gross)}</div>
        </div>
      </div>
    </div>
  );
}

function NewItemRow({
  materialListId,
  units,
  defaultVatRate,
  pending,
  startTransition,
}: {
  materialListId: string;
  units: ConfigOption[];
  defaultVatRate: number;
  pending: boolean;
  startTransition: (fn: () => void) => void;
}) {
  return (
    <form
      action={(formData) => startTransition(() => addMaterialItem(formData))}
      className="flex flex-wrap items-center gap-2 rounded-lg bg-surface p-2"
    >
      <input type="hidden" name="materialListId" value={materialListId} />
      <ProductPicker units={units} defaultVatRate={defaultVatRate} />
      <Button type="submit" size="sm" variant="secondary" disabled={pending}>
        <Plus className="size-3.5" /> Hozzáadás
      </Button>
    </form>
  );
}
