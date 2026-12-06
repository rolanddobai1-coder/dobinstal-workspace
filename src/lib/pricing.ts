// Pure pricing helpers with no server-only imports, so they're safe to use
// from both server code and client components (e.g. live financial summaries).

export function computeProjectTotal(project: {
  materialLists: { items: { quantity: unknown; sellingPrice: unknown; discountPct: unknown; vatRate: unknown }[] }[];
  siteVisits: { price: unknown; deductFromFinalPrice: boolean }[];
}) {
  let total = 0;
  for (const list of project.materialLists) {
    for (const item of list.items) {
      const qty = Number(item.quantity);
      const price = Number(item.sellingPrice);
      const discount = Number(item.discountPct);
      const vat = Number(item.vatRate);
      const net = qty * price * (1 - discount / 100);
      total += net * (1 + vat / 100);
    }
  }
  for (const visit of project.siteVisits) {
    if (!visit.deductFromFinalPrice) {
      total += Number(visit.price);
    }
  }
  return total;
}
