"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { addActivity } from "@/lib/actions/customers";
import { formatDateTime } from "@/lib/utils";
import type { CustomerWithDetails } from "@/lib/types";
import {
  Phone,
  Users,
  MapPinned,
  MessageSquare,
  StickyNote,
  Repeat,
  FileText,
  FileSignature,
  Wallet,
  CircleHelp,
} from "lucide-react";

const ACTIVITY_META: Record<string, { label: string; icon: typeof Phone }> = {
  CALL: { label: "Telefonhívás", icon: Phone },
  MEETING: { label: "Személyes találkozó", icon: Users },
  SITE_VISIT: { label: "Helyszíni felmérés", icon: MapPinned },
  MESSAGE: { label: "Üzenet", icon: MessageSquare },
  NOTE: { label: "Jegyzet", icon: StickyNote },
  STATUS_CHANGE: { label: "Státuszváltozás", icon: Repeat },
  QUOTE_SENT: { label: "Árajánlat elküldve", icon: FileText },
  CONTRACT_SIGNED: { label: "Szerződés aláírva", icon: FileSignature },
  PAYMENT: { label: "Fizetés", icon: Wallet },
  OTHER: { label: "Egyéb", icon: CircleHelp },
};

export function CustomerActivityTab({ customer }: { customer: CustomerWithDetails }) {
  const [pending, startTransition] = useTransition();
  const [content, setContent] = useState("");
  const [type, setType] = useState("CALL");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Kommunikációs előzmények</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <form
          action={(formData) =>
            startTransition(async () => {
              await addActivity(formData);
              setContent("");
            })
          }
          className="flex flex-col gap-2"
        >
          <input type="hidden" name="customerId" value={customer.id} />
          <div className="flex gap-2">
            <Select name="type" value={type} onValueChange={setType}>
              <SelectTrigger className="w-44 shrink-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(ACTIVITY_META).map(([key, meta]) => (
                  <SelectItem key={key} value={key}>
                    {meta.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Textarea
              name="content"
              placeholder="Mi történt? pl. Felhívtam, érdekli a padlófűtés árajánlat…"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={1}
              className="min-h-11 flex-1"
            />
          </div>
          <Button type="submit" disabled={pending || !content.trim()} className="self-end">
            Hozzáadás
          </Button>
        </form>

        <div className="flex flex-col gap-3">
          {customer.activities.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Még nincs rögzített esemény ennél az ügyfélnél.
            </p>
          )}
          {customer.activities.map((activity) => {
            const meta = ACTIVITY_META[activity.type] ?? ACTIVITY_META.OTHER;
            const Icon = meta.icon;
            return (
              <div key={activity.id} className="flex gap-3">
                <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-light text-brand">
                  <Icon className="size-3.5" />
                </div>
                <div className="flex-1 border-b border-border pb-3">
                  <p className="text-sm">{activity.content}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {meta.label} · {formatDateTime(activity.createdAt)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
