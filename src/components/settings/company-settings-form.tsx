"use client";

import { useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { updateCompanySettings } from "@/lib/actions/settings";
import { useToast } from "@/components/ui/use-toast";
import type { CompanySettings } from "@prisma/client";

type PlainCompanySettings = Omit<CompanySettings, "defaultVatRate"> & { defaultVatRate: number };

export function CompanySettingsForm({ company }: { company: PlainCompanySettings | null }) {
  const [pending, startTransition] = useTransition();
  const { toast } = useToast();

  return (
    <form
      action={(formData) =>
        startTransition(async () => {
          await updateCompanySettings(formData);
          toast({ title: "Mentve" });
        })
      }
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="companyName">Cégnév</Label>
        <Input id="companyName" name="companyName" defaultValue={company?.companyName ?? "Dobinstal"} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="taxId">Adószám</Label>
        <Input id="taxId" name="taxId" defaultValue={company?.taxId ?? ""} />
      </div>
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor="address">Cím</Label>
        <Input id="address" name="address" defaultValue={company?.address ?? ""} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="phone">Telefonszám</Label>
        <Input id="phone" name="phone" defaultValue={company?.phone ?? ""} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" defaultValue={company?.email ?? ""} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="website">Weboldal</Label>
        <Input id="website" name="website" defaultValue={company?.website ?? ""} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="defaultVatRate">Alapértelmezett ÁFA (%)</Label>
        <Input
          id="defaultVatRate"
          name="defaultVatRate"
          type="number"
          step="any"
          defaultValue={company ? company.defaultVatRate : 19}
        />
      </div>
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor="quotationTerms">Árajánlat fizetési feltételei</Label>
        <Textarea id="quotationTerms" name="quotationTerms" rows={3} defaultValue={company?.quotationTerms ?? ""} />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Mentés…" : "Mentés"}
        </Button>
      </div>
    </form>
  );
}
