import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { getOptions } from "@/lib/config-options";
import { ConfigOptionType } from "@prisma/client";
import { ProductsView } from "@/components/products/products-view";

export default async function ProductsPage() {
  await verifySession();

  const [products, categories, units] = await Promise.all([
    prisma.product.findMany({
      where: { archivedAt: null },
      include: { category: true, unit: true },
      orderBy: { name: "asc" },
    }),
    getOptions(ConfigOptionType.PRODUCT_CATEGORY),
    getOptions(ConfigOptionType.UNIT),
  ]);

  return <ProductsView products={products} categories={categories} units={units} />;
}
