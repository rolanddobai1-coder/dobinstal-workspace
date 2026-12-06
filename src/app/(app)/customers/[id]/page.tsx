import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { getOptions } from "@/lib/config-options";
import { ConfigOptionType } from "@prisma/client";
import { CustomerDetailView } from "@/components/customers/customer-detail-view";

export default async function CustomerDetailPage({ params }: PageProps<"/customers/[id]">) {
  await verifySession();
  const { id } = await params;

  const [
    customer,
    customerStatuses,
    projectStatuses,
    acquisitionSources,
    workCategories,
    siteVisitTypes,
    paymentMethods,
    units,
    taskPriorities,
    companySettings,
    documentCategories,
  ] =
    await Promise.all([
      prisma.customer.findUnique({
        where: { id },
        include: {
          phones: true,
          status: true,
          acquisitionSource: true,
          projects: {
            where: { archivedAt: null },
            orderBy: { createdAt: "desc" },
            include: {
              status: true,
              workCategories: { include: { option: true } },
              materialLists: {
                orderBy: { createdAt: "asc" },
                include: { items: { include: { product: true, unit: true }, orderBy: { sortOrder: "asc" } } },
              },
              siteVisits: { include: { type: true }, orderBy: { scheduledAt: "asc" } },
              payments: { include: { method: true }, orderBy: { paidAt: "desc" } },
              attachments: { include: { category: true }, orderBy: { createdAt: "desc" } },
            },
          },
          tasks: {
            include: { priority: true, customer: true, project: true, subtasks: true },
            orderBy: [{ completed: "asc" }, { dueDate: "asc" }],
          },
          notes: { where: { archivedAt: null }, orderBy: { updatedAt: "desc" } },
          activities: { orderBy: { createdAt: "desc" }, take: 100 },
          attachments: { include: { category: true }, orderBy: { createdAt: "desc" } },
        },
      }),
      getOptions(ConfigOptionType.CUSTOMER_STATUS),
      getOptions(ConfigOptionType.PROJECT_STATUS),
      getOptions(ConfigOptionType.ACQUISITION_SOURCE),
      getOptions(ConfigOptionType.WORK_CATEGORY),
      getOptions(ConfigOptionType.SITE_VISIT_TYPE),
      getOptions(ConfigOptionType.PAYMENT_METHOD),
      getOptions(ConfigOptionType.UNIT),
      getOptions(ConfigOptionType.TASK_PRIORITY),
      prisma.companySettings.findUnique({ where: { id: "singleton" } }),
      getOptions(ConfigOptionType.DOCUMENT_CATEGORY),
    ]);

  if (!customer) notFound();

  return (
    <CustomerDetailView
      customer={customer}
      customerStatuses={customerStatuses}
      projectStatuses={projectStatuses}
      acquisitionSources={acquisitionSources}
      workCategories={workCategories}
      siteVisitTypes={siteVisitTypes}
      paymentMethods={paymentMethods}
      units={units}
      taskPriorities={taskPriorities}
      defaultVatRate={Number(companySettings?.defaultVatRate ?? 19)}
      documentCategories={documentCategories}
    />
  );
}
