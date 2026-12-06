"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { productSchema } from "@/lib/validation";

export type ProductState = { error?: string; success?: boolean } | undefined;

export async function createProduct(_state: ProductState, formData: FormData): Promise<ProductState> {
  await verifySession();
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    categoryId: formData.get("categoryId") || undefined,
    unitId: formData.get("unitId") || undefined,
    manufacturer: formData.get("manufacturer") || undefined,
    sku: formData.get("sku") || undefined,
    description: formData.get("description") || undefined,
    purchasePrice: formData.get("purchasePrice") || 0,
    sellingPrice: formData.get("sellingPrice") || 0,
    vatRate: formData.get("vatRate") || 19,
    supplier: formData.get("supplier") || undefined,
    productUrl: formData.get("productUrl") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Érvénytelen adatok" };
  }

  const existing = await prisma.product.findFirst({
    where: { name: { equals: parsed.data.name, mode: "insensitive" }, archivedAt: null },
  });
  if (existing) {
    return { error: `Már létezik hasonló termék: "${existing.name}". Használd azt a listában.` };
  }

  await prisma.product.create({
    data: {
      ...parsed.data,
      categoryId: parsed.data.categoryId || null,
      unitId: parsed.data.unitId || null,
    },
  });

  revalidatePath("/products");
  return { success: true };
}

export async function updateProductPrice(productId: string, purchasePrice: number, sellingPrice: number) {
  await verifySession();
  const product = await prisma.product.update({
    where: { id: productId },
    data: { purchasePrice, sellingPrice },
  });
  await prisma.productPriceHistory.create({
    data: { productId, purchasePrice, sellingPrice },
  });
  revalidatePath("/products");
  return product;
}

export async function archiveProduct(productId: string) {
  await verifySession();
  await prisma.product.update({ where: { id: productId }, data: { archivedAt: new Date() } });
  revalidatePath("/products");
}

export async function searchProducts(query: string) {
  await verifySession();
  if (!query.trim()) {
    return prisma.product.findMany({
      where: { archivedAt: null },
      orderBy: { updatedAt: "desc" },
      take: 20,
      include: { category: true, unit: true },
    });
  }
  return prisma.product.findMany({
    where: {
      archivedAt: null,
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { sku: { contains: query, mode: "insensitive" } },
        { manufacturer: { contains: query, mode: "insensitive" } },
      ],
    },
    orderBy: { name: "asc" },
    take: 20,
    include: { category: true, unit: true },
  });
}
