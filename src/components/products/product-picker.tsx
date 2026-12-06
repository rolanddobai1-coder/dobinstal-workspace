"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { searchProducts } from "@/lib/actions/products";
import type { ConfigOption, Product } from "@prisma/client";

export function ProductPicker({
  units,
  defaultVatRate = 19,
}: {
  units: ConfigOption[];
  defaultVatRate?: number;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<(Product & { category: ConfigOption | null; unit: ConfigOption | null })[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [showResults, setShowResults] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(async () => {
      if (!showResults) return;
      const data = await searchProducts(query);
      setResults(data);
    }, 200);
    return () => clearTimeout(t);
  }, [query, showResults]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function pick(product: Product) {
    setSelected(product);
    setQuery(product.name);
    setShowResults(false);
  }

  return (
    <div ref={containerRef} className="relative flex w-full flex-wrap items-center gap-2">
      <input type="hidden" name="productId" value={selected?.id ?? ""} />
      <div className="relative w-full sm:w-auto">
        <Input
          placeholder="Termék neve (keresés vagy új)…"
          value={query}
          name={selected ? undefined : "customName"}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(null);
            setShowResults(true);
          }}
          onFocus={() => setShowResults(true)}
          className="h-9 w-full sm:w-56"
        />
        {showResults && results.length > 0 && (
          <div className="absolute left-0 top-full z-50 mt-1 w-72 max-w-[90vw] overflow-hidden rounded-xl border border-border bg-background shadow-lg">
            {results
              .filter((r) => r.name.toLowerCase().includes(query.toLowerCase()))
              .slice(0, 8)
              .map((r) => (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => pick(r)}
                  className="flex w-full flex-col items-start px-3 py-2 text-left text-sm hover:bg-surface"
                >
                  <span className="font-medium">{r.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {r.category?.label ?? "Nincs kategória"} · {Number(r.sellingPrice)} RON / {r.unit?.label ?? ""}
                  </span>
                </button>
              ))}
          </div>
        )}
      </div>
      <Input name="quantity" type="number" step="any" defaultValue={1} placeholder="Menny." className="h-9 w-20" />
      <select
        key={`unit-${selected?.id ?? "none"}`}
        name="unitId"
        defaultValue={selected?.unitId ?? ""}
        className="h-9 rounded-xl border border-border bg-background px-2 text-sm"
      >
        <option value="">egys.</option>
        {units.map((u) => (
          <option key={u.id} value={u.id}>
            {u.label}
          </option>
        ))}
      </select>
      <Input
        key={`price-${selected?.id ?? "none"}`}
        name="sellingPrice"
        type="number"
        step="any"
        defaultValue={selected ? Number(selected.sellingPrice) : undefined}
        placeholder="Ár (RON)"
        className="h-9 w-28"
      />
      <input type="hidden" name="purchasePrice" value={selected ? Number(selected.purchasePrice) : 0} />
      <input type="hidden" name="vatRate" value={selected ? Number(selected.vatRate) : defaultVatRate} />
    </div>
  );
}
