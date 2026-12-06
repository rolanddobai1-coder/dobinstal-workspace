"use client";

import { useSearchParams } from "next/navigation";
import { NewProjectDialog } from "@/components/customers/new-project-dialog";
import { ProjectPanel } from "@/components/projects/project-panel";
import type { ConfigOption } from "@prisma/client";
import type { CustomerWithDetails } from "@/lib/types";

export function CustomerProjectsTab({
  customer,
  projectStatuses,
  workCategories,
  siteVisitTypes,
  paymentMethods,
  units,
  defaultVatRate,
  documentCategories,
}: {
  customer: CustomerWithDetails;
  projectStatuses: ConfigOption[];
  workCategories: ConfigOption[];
  siteVisitTypes: ConfigOption[];
  paymentMethods: ConfigOption[];
  units: ConfigOption[];
  defaultVatRate: number;
  documentCategories: ConfigOption[];
}) {
  const searchParams = useSearchParams();
  const highlighted = searchParams.get("project");

  const sorted = highlighted
    ? [...customer.projects].sort((a, b) => (a.id === highlighted ? -1 : b.id === highlighted ? 1 : 0))
    : customer.projects;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <NewProjectDialog customerId={customer.id} workCategories={workCategories} />
      </div>
      {sorted.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Még nincs projekt ehhez az ügyfélhez. Hozz létre egyet a fenti gombbal.
        </p>
      )}
      {sorted.map((project) => (
        <ProjectPanel
          key={project.id}
          project={project}
          projectStatuses={projectStatuses}
          siteVisitTypes={siteVisitTypes}
          paymentMethods={paymentMethods}
          units={units}
          defaultVatRate={defaultVatRate}
          documentCategories={documentCategories}
        />
      ))}
    </div>
  );
}
