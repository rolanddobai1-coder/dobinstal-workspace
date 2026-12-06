"use client";

import { useRef, useTransition } from "react";
import { Phone, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { addCustomerPhone, removeCustomerPhone } from "@/lib/actions/customers";
import type { CustomerPhone } from "@prisma/client";

export function CustomerPhones({
  customerId,
  phones,
}: {
  customerId: string;
  phones: CustomerPhone[];
}) {
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function addPhone(formData: FormData) {
    const label = String(formData.get("label") ?? "");
    const number = String(formData.get("number") ?? "");
    startTransition(async () => {
      await addCustomerPhone(customerId, label, number);
      formRef.current?.reset();
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <Label>További telefonszámok</Label>

      {phones.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {phones.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm"
            >
              <a href={`tel:${p.number}`} className="flex items-center gap-2 text-brand">
                <Phone className="size-3.5" />
                {p.number}
                {p.label && <span className="text-muted-foreground">({p.label})</span>}
              </a>
              <button
                type="button"
                disabled={pending}
                onClick={() => startTransition(() => removeCustomerPhone(customerId, p.id))}
                className="touch-target flex items-center justify-center rounded-md p-1 text-muted-foreground hover:bg-danger-bg hover:text-danger"
              >
                <Trash2 className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form ref={formRef} action={addPhone} className="flex flex-wrap items-center gap-2">
        <Input name="label" placeholder="Címke (pl. mobil, iroda)" className="w-40" />
        <Input name="number" placeholder="+40 7xx xxx xxx" type="tel" className="w-48" required />
        <Button type="submit" size="sm" variant="secondary" disabled={pending}>
          <Plus className="size-3.5" /> Hozzáadás
        </Button>
      </form>
    </div>
  );
}
