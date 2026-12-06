"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { slugify } from "@/lib/utils";
import type { ConfigOptionType } from "@prisma/client";

export async function createConfigOption(formData: FormData) {
  await verifySession();
  const type = formData.get("type") as ConfigOptionType;
  const label = String(formData.get("label") ?? "").trim();
  const color = (formData.get("color") as string) || null;
  const priceRaw = formData.get("price");
  if (!type || !label) return;

  const metadata = priceRaw !== null && priceRaw !== "" ? { price: Number(priceRaw) } : undefined;

  const count = await prisma.configOption.count({ where: { type } });
  let key = slugify(label);
  const existing = await prisma.configOption.findUnique({ where: { type_key: { type, key } } });
  if (existing) key = `${key}-${Date.now().toString(36)}`;

  await prisma.configOption.create({
    data: { type, key, label, color, metadata, sortOrder: count },
  });

  revalidatePath("/settings");
}

export async function updateConfigOption(formData: FormData) {
  await verifySession();
  const id = String(formData.get("id"));
  const label = String(formData.get("label") ?? "").trim();
  const color = (formData.get("color") as string) || null;
  const priceRaw = formData.get("price");
  if (!id || !label) return;

  const metadata = priceRaw !== null && priceRaw !== "" ? { price: Number(priceRaw) } : undefined;

  await prisma.configOption.update({
    where: { id },
    data: { label, color, ...(metadata !== undefined ? { metadata } : {}) },
  });

  revalidatePath("/settings");
}

export async function toggleConfigOption(id: string, isActive: boolean) {
  await verifySession();
  await prisma.configOption.update({ where: { id }, data: { isActive } });
  revalidatePath("/settings");
}

export async function reorderConfigOptions(ids: string[]) {
  await verifySession();
  await prisma.$transaction(
    ids.map((id, index) => prisma.configOption.update({ where: { id }, data: { sortOrder: index } }))
  );
  revalidatePath("/settings");
}

export async function updateCompanySettings(formData: FormData) {
  await verifySession();
  await prisma.companySettings.upsert({
    where: { id: "singleton" },
    update: {
      companyName: String(formData.get("companyName") ?? "Dobinstal"),
      address: (formData.get("address") as string) || null,
      phone: (formData.get("phone") as string) || null,
      email: (formData.get("email") as string) || null,
      website: (formData.get("website") as string) || null,
      taxId: (formData.get("taxId") as string) || null,
      defaultVatRate: Number(formData.get("defaultVatRate") ?? 19),
      quotationTerms: (formData.get("quotationTerms") as string) || null,
    },
    create: {
      id: "singleton",
      companyName: String(formData.get("companyName") ?? "Dobinstal"),
    },
  });
  revalidatePath("/settings");
}
