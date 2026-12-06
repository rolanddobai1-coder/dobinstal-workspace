"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Phone, MapPin, Copy, FolderKanban } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import type { ConfigOption } from "@prisma/client";
import type { CustomerWithDetails } from "@/lib/types";
import { CustomerOverviewTab } from "@/components/customers/customer-overview-tab";
import { CustomerActivityTab } from "@/components/customers/customer-activity-tab";
import { CustomerProjectsTab } from "@/components/customers/customer-projects-tab";
import { CustomerNotesTab } from "@/components/customers/customer-notes-tab";
import { CustomerTasksTab } from "@/components/customers/customer-tasks-tab";

export function CustomerDetailView({
  customer,
  customerStatuses,
  projectStatuses,
  acquisitionSources,
  workCategories,
  siteVisitTypes,
  paymentMethods,
  units,
  taskPriorities,
  defaultVatRate,
  documentCategories,
}: {
  customer: CustomerWithDetails;
  customerStatuses: ConfigOption[];
  projectStatuses: ConfigOption[];
  acquisitionSources: ConfigOption[];
  workCategories: ConfigOption[];
  siteVisitTypes: ConfigOption[];
  paymentMethods: ConfigOption[];
  units: ConfigOption[];
  taskPriorities: ConfigOption[];
  defaultVatRate: number;
  documentCategories: ConfigOption[];
}) {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState(searchParams.get("project") ? "projects" : "overview");
  const { toast } = useToast();
  const label = customer.name || customer.phone || "Névtelen ügyfél";
  const openTasks = customer.tasks.filter((t) => !t.completed).length;

  function copy(value: string) {
    navigator.clipboard.writeText(value);
    toast({ title: "Vágólapra másolva" });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-2">
        <Link href="/customers" className="rounded-full p-1.5 hover:bg-surface">
          <ArrowLeft className="size-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-semibold">{label}</h1>
          <div className="mt-0.5 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            {customer.phone && (
              <span className="flex items-center gap-2">
                <a href={`tel:${customer.phone}`} className="flex items-center gap-1 text-brand">
                  <Phone className="size-3.5" /> {customer.phone}
                </a>
                <button
                  onClick={() => copy(customer.phone!)}
                  className="touch-target flex items-center justify-center rounded-lg p-1.5 hover:bg-surface hover:text-foreground"
                >
                  <Copy className="size-3.5" />
                </button>
              </span>
            )}
            {customer.location && (
              <a
                href={
                  customer.location.startsWith("http")
                    ? customer.location
                    : `https://maps.google.com/?q=${encodeURIComponent(customer.location)}`
                }
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-brand"
              >
                <MapPin className="size-3.5" /> {customer.location}
              </a>
            )}
          </div>
        </div>
        {customer.status && (
          <span
            className="shrink-0 rounded-full px-3 py-1 text-xs font-medium"
            style={{
              color: customer.status.color ?? undefined,
              backgroundColor: customer.status.color ? `${customer.status.color}1a` : undefined,
            }}
          >
            {customer.status.label}
          </span>
        )}
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="overview">Áttekintés</TabsTrigger>
          <TabsTrigger value="projects" className="gap-1">
            <FolderKanban className="size-3.5" />
            Projektek
            {customer.projects.length > 0 && (
              <Badge variant="secondary" className="ml-0.5 px-1.5 py-0">
                {customer.projects.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="tasks">
            Feladatok {openTasks > 0 && <Badge className="ml-1 px-1.5 py-0">{openTasks}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="notes">Jegyzetek</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <CustomerOverviewTab
            customer={customer}
            statuses={customerStatuses}
            sources={acquisitionSources}
            documentCategories={documentCategories}
          />
          <div className="mt-6">
            <CustomerActivityTab customer={customer} />
          </div>
        </TabsContent>

        <TabsContent value="projects">
          <CustomerProjectsTab
            customer={customer}
            projectStatuses={projectStatuses}
            workCategories={workCategories}
            siteVisitTypes={siteVisitTypes}
            paymentMethods={paymentMethods}
            units={units}
            defaultVatRate={defaultVatRate}
            documentCategories={documentCategories}
          />
        </TabsContent>

        <TabsContent value="tasks">
          <CustomerTasksTab customerId={customer.id} tasks={customer.tasks} priorities={taskPriorities} />
        </TabsContent>

        <TabsContent value="notes">
          <CustomerNotesTab customerId={customer.id} notes={customer.notes} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
