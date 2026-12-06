import { prisma } from "@/lib/db";

export async function getProjectExportData(projectId: string) {
  const [project, company] = await Promise.all([
    prisma.project.findUnique({
      where: { id: projectId },
      include: {
        customer: true,
        status: true,
        materialLists: {
          orderBy: { createdAt: "asc" },
          include: { items: { include: { product: true, unit: true }, orderBy: { sortOrder: "asc" } } },
        },
        siteVisits: { include: { type: true } },
        payments: true,
      },
    }),
    prisma.companySettings.findUnique({ where: { id: "singleton" } }),
  ]);

  if (!project) return null;

  const items = project.materialLists.flatMap((list) =>
    list.items.map((item) => {
      const qty = Number(item.quantity);
      const unitPrice = Number(item.sellingPrice);
      const purchasePrice = Number(item.purchasePrice);
      const discount = Number(item.discountPct);
      const vat = Number(item.vatRate);
      const net = qty * unitPrice * (1 - discount / 100);
      const gross = net * (1 + vat / 100);
      const purchaseTotal = qty * purchasePrice;
      return {
        id: item.id,
        listName: list.name,
        groupName: item.groupName,
        name: item.customName || item.product?.name || "Tétel",
        sku: item.product?.sku ?? null,
        quantity: qty,
        unit: item.unit?.label ?? "",
        unitPrice,
        purchasePrice,
        discount,
        vat,
        net,
        gross,
        purchaseTotal,
        isLabor: item.isLabor,
        note: item.note,
      };
    })
  );

  const materialItems = items.filter((i) => !i.isLabor);
  const laborItems = items.filter((i) => i.isLabor);

  const netTotal = items.reduce((s, i) => s + i.net, 0);
  const grossTotal = items.reduce((s, i) => s + i.gross, 0);
  const purchaseTotal = items.reduce((s, i) => s + i.purchaseTotal, 0);
  const profit = netTotal - purchaseTotal;

  const visitsTotal = project.siteVisits
    .filter((v) => !v.deductFromFinalPrice)
    .reduce((s, v) => s + Number(v.price), 0);

  const paidTotal = project.payments.reduce((s, p) => s + Number(p.amount), 0);

  return {
    project,
    company,
    items,
    materialItems,
    laborItems,
    netTotal,
    grossTotal: grossTotal + visitsTotal,
    purchaseTotal,
    profit,
    visitsTotal,
    paidTotal,
    balance: grossTotal + visitsTotal - paidTotal,
  };
}

export type ProjectExportData = NonNullable<Awaited<ReturnType<typeof getProjectExportData>>>;
