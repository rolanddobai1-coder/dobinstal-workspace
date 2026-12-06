"use client";

import { useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { ExportMenu } from "@/components/projects/export-menu";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ProjectStatusSelect } from "@/components/projects/project-status-select";
import { MaterialListEditor } from "@/components/projects/material-list-editor";
import { SiteVisitsSection } from "@/components/projects/site-visits-section";
import { FinancialsSection } from "@/components/projects/financials-section";
import { AttachmentsSection } from "@/components/attachments/attachments-section";
import { createMaterialList } from "@/lib/actions/materials";
import { computeProjectTotal } from "@/lib/pricing";
import { formatMoney } from "@/lib/utils";
import type { ConfigOption } from "@prisma/client";
import type { ProjectWithDetails } from "@/lib/types";

export function ProjectPanel({
  project,
  projectStatuses,
  siteVisitTypes,
  paymentMethods,
  units,
  defaultVatRate,
  documentCategories,
}: {
  project: ProjectWithDetails;
  projectStatuses: ConfigOption[];
  siteVisitTypes: ConfigOption[];
  paymentMethods: ConfigOption[];
  units: ConfigOption[];
  defaultVatRate: number;
  documentCategories: ConfigOption[];
}) {
  const [tab, setTab] = useState("materials");
  const [pending, startTransition] = useTransition();
  const total = computeProjectTotal(project);
  const paid = project.payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const balance = total - paid;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold">{project.name}</h3>
          {project.workCategories.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1">
              {project.workCategories.map((wc) => (
                <span key={wc.id} className="rounded-full bg-surface px-2 py-0.5 text-[11px] text-muted-foreground">
                  {wc.option.label}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {balance > 0.01 && total > 0 && (
            <span className="rounded-full bg-warning-bg px-2.5 py-1 text-xs font-medium text-warning">
              Egyenleg: {formatMoney(balance)}
            </span>
          )}
          <ProjectStatusSelect projectId={project.id} statusId={project.statusId} statuses={projectStatuses} />
        </div>
      </div>

      {project.description && <p className="text-sm text-muted-foreground">{project.description}</p>}

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="materials">Anyaglista</TabsTrigger>
          <TabsTrigger value="visits">Helyszíni felmérés</TabsTrigger>
          <TabsTrigger value="finance">Pénzügyek</TabsTrigger>
          <TabsTrigger value="documents" className="gap-1">
            Dokumentumok
            {project.attachments.length > 0 && (
              <span className="rounded-full bg-surface px-1.5 py-0 text-[11px] text-muted-foreground">
                {project.attachments.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="materials">
          <div className="flex flex-col gap-3">
            {project.materialLists.map((list) => (
              <MaterialListEditor key={list.id} list={list} units={units} defaultVatRate={defaultVatRate} />
            ))}
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={pending}
                onClick={() =>
                  startTransition(() => {
                    createMaterialList(project.id, `Anyaglista ${project.materialLists.length + 1}`);
                  })
                }
              >
                <Plus className="size-4" /> Új anyaglista
              </Button>
              <ExportMenu projectId={project.id} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="visits">
          <SiteVisitsSection project={project} siteVisitTypes={siteVisitTypes} />
        </TabsContent>

        <TabsContent value="finance">
          <FinancialsSection project={project} paymentMethods={paymentMethods} />
        </TabsContent>

        <TabsContent value="documents">
          <AttachmentsSection
            ownerType="PROJECT"
            ownerId={project.id}
            customerId={project.customerId}
            attachments={project.attachments}
            categories={documentCategories}
            title="Tervrajzok és dokumentumok"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
