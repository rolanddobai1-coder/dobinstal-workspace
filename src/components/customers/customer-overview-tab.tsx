"use client";

import { useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { updateCustomer } from "@/lib/actions/customers";
import { useToast } from "@/components/ui/use-toast";
import { CustomerPhones } from "@/components/customers/customer-phones";
import { AttachmentsSection } from "@/components/attachments/attachments-section";
import type { ConfigOption } from "@prisma/client";
import type { CustomerWithDetails } from "@/lib/types";

export function CustomerOverviewTab({
  customer,
  statuses,
  sources,
  documentCategories,
}: {
  customer: CustomerWithDetails;
  statuses: ConfigOption[];
  sources: ConfigOption[];
  documentCategories: ConfigOption[];
}) {
  const [pending, startTransition] = useTransition();
  const { toast } = useToast();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ügyfél adatai</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          action={(formData) =>
            startTransition(async () => {
              await updateCustomer(formData);
              toast({ title: "Mentve" });
            })
          }
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <input type="hidden" name="id" value={customer.id} />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Név</Label>
            <Input id="name" name="name" defaultValue={customer.name ?? ""} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="phone">Telefonszám</Label>
            <Input id="phone" name="phone" defaultValue={customer.phone ?? ""} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" name="email" type="email" defaultValue={customer.email ?? ""} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="location">Helyszín</Label>
            <Input id="location" name="location" defaultValue={customer.location ?? ""} />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="address">Cím</Label>
            <Input id="address" name="address" defaultValue={customer.address ?? ""} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Státusz</Label>
            <Select name="statusId" defaultValue={customer.statusId ?? undefined}>
              <SelectTrigger>
                <SelectValue placeholder="Válassz" />
              </SelectTrigger>
              <SelectContent>
                {statuses.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Honnan talált ránk?</Label>
            <Select name="acquisitionSourceId" defaultValue={customer.acquisitionSourceId ?? undefined}>
              <SelectTrigger>
                <SelectValue placeholder="Válassz" />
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
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="internalNotes">Belső megjegyzés</Label>
            <Textarea id="internalNotes" name="internalNotes" defaultValue={customer.internalNotes ?? ""} rows={3} />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Mentés…" : "Mentés"}
            </Button>
          </div>
        </form>

        <div className="mt-6 border-t border-border pt-4">
          <CustomerPhones customerId={customer.id} phones={customer.phones} />
        </div>

        <div className="mt-6 border-t border-border pt-4">
          <AttachmentsSection
            ownerType="CUSTOMER"
            ownerId={customer.id}
            customerId={customer.id}
            attachments={customer.attachments}
            categories={documentCategories}
            title="Szerződések és dokumentumok"
          />
        </div>
      </CardContent>
    </Card>
  );
}
