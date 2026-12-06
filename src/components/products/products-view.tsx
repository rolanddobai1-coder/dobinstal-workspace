"use client";

import { useMemo, useState, useTransition } from "react";
import { Plus, Pencil } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createProduct, updateProductPrice, type ProductState } from "@/lib/actions/products";
import { formatMoney } from "@/lib/utils";
import { useActionState } from "react";
import type { ConfigOption, Product } from "@prisma/client";

type ProductWithRelations = Product & { category: ConfigOption | null; unit: ConfigOption | null };

export function ProductsView({
  products,
  categories,
  units,
}: {
  products: ProductWithRelations[];
  categories: ConfigOption[];
  units: ConfigOption[];
}) {
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<ProductWithRelations | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.manufacturer?.toLowerCase().includes(q)
    );
  }, [products, query]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Termékek</h1>
          <p className="text-sm text-muted-foreground">{products.length} termék a katalógusban</p>
        </div>
        <NewProductDialog categories={categories} units={units} />
      </div>

      <Input placeholder="Keresés név, cikkszám, gyártó alapján…" value={query} onChange={(e) => setQuery(e.target.value)} />

      <div className="flex flex-col gap-2">
        {filtered.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">Nincs ilyen termék.</p>
        )}
        {filtered.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{p.name}</p>
              <p className="text-xs text-muted-foreground">
                {p.category?.label ?? "Nincs kategória"}
                {p.manufacturer && ` · ${p.manufacturer}`}
                {p.sku && ` · ${p.sku}`}
              </p>
            </div>
            <div className="text-right text-sm">
              <p className="font-semibold">{formatMoney(p.sellingPrice)}</p>
              <p className="text-xs text-muted-foreground">
                / {p.unit?.label ?? "db"} · ÁFA {Number(p.vatRate)}%
              </p>
            </div>
            <button
              onClick={() => setEditing(p)}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
            >
              <Pencil className="size-4" />
            </button>
          </div>
        ))}
      </div>

      <EditPriceDialog product={editing} onOpenChange={(open) => !open && setEditing(null)} />
    </div>
  );
}

function NewProductDialog({ categories, units }: { categories: ConfigOption[]; units: ConfigOption[] }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ProductState, FormData>(createProduct, undefined);

  if (state?.success && open) setOpen(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="icon">
          <Plus className="size-5" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Új termék</DialogTitle>
        </DialogHeader>
        <form action={action} className="grid grid-cols-2 gap-3">
          <div className="col-span-2 flex flex-col gap-1.5">
            <Label htmlFor="name">Terméknév</Label>
            <Input id="name" name="name" required autoFocus />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Kategória</Label>
            <Select name="categoryId">
              <SelectTrigger>
                <SelectValue placeholder="Válassz" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Mértékegység</Label>
            <Select name="unitId">
              <SelectTrigger>
                <SelectValue placeholder="Válassz" />
              </SelectTrigger>
              <SelectContent>
                {units.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="manufacturer">Gyártó</Label>
            <Input id="manufacturer" name="manufacturer" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sku">Cikkszám</Label>
            <Input id="sku" name="sku" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="purchasePrice">Beszerzési ár (RON)</Label>
            <Input id="purchasePrice" name="purchasePrice" type="number" step="any" defaultValue={0} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sellingPrice">Eladási ár (RON)</Label>
            <Input id="sellingPrice" name="sellingPrice" type="number" step="any" defaultValue={0} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="vatRate">ÁFA (%)</Label>
            <Input id="vatRate" name="vatRate" type="number" step="any" defaultValue={19} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="supplier">Beszállító</Label>
            <Input id="supplier" name="supplier" />
          </div>
          <div className="col-span-2 flex flex-col gap-1.5">
            <Label htmlFor="description">Leírás</Label>
            <Textarea id="description" name="description" rows={2} />
          </div>
          {state?.error && <p className="col-span-2 text-sm text-danger">{state.error}</p>}
          <DialogFooter className="col-span-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Mentés…" : "Termék létrehozása"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EditPriceDialog({
  product,
  onOpenChange,
}: {
  product: ProductWithRelations | null;
  onOpenChange: (open: boolean) => void;
}) {
  const [pending, startTransition] = useTransition();
  if (!product) return null;

  return (
    <Dialog open={!!product} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{product.name} – árak módosítása</DialogTitle>
        </DialogHeader>
        <form
          action={(formData) => {
            const purchasePrice = Number(formData.get("purchasePrice"));
            const sellingPrice = Number(formData.get("sellingPrice"));
            startTransition(async () => {
              await updateProductPrice(product.id, purchasePrice, sellingPrice);
              onOpenChange(false);
            });
          }}
          className="flex flex-col gap-3"
        >
          <div className="flex flex-col gap-1.5">
            <Label>Beszerzési ár (RON)</Label>
            <Input name="purchasePrice" type="number" step="any" defaultValue={Number(product.purchasePrice)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Eladási ár (RON)</Label>
            <Input name="sellingPrice" type="number" step="any" defaultValue={Number(product.sellingPrice)} />
          </div>
          <p className="text-xs text-muted-foreground">
            A korábbi árajánlatokban már rögzített árak nem változnak — csak az új tételeknél lesz érvényes az új ár.
          </p>
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              Mentés
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
