"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { checkPaymentFollowUp } from "@/lib/automation";

async function revalidateProject(projectId: string) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (project) revalidatePath(`/customers/${project.customerId}`);
  revalidatePath("/finances");
}

export async function createMaterialList(projectId: string, name: string) {
  await verifySession();
  const list = await prisma.materialList.create({
    data: { projectId, name: name || "Anyaglista" },
  });
  await revalidateProject(projectId);
  return list;
}

export async function deleteMaterialList(id: string, projectId: string) {
  await verifySession();
  await prisma.materialList.delete({ where: { id } });
  await revalidateProject(projectId);
}

export async function duplicateMaterialList(id: string) {
  await verifySession();
  const list = await prisma.materialList.findUnique({ where: { id }, include: { items: true } });
  if (!list) return;

  const copy = await prisma.materialList.create({
    data: {
      projectId: list.projectId,
      name: `${list.name} (másolat)`,
      items: {
        create: list.items.map((item) => ({
          productId: item.productId,
          customName: item.customName,
          groupName: item.groupName,
          quantity: item.quantity,
          unitId: item.unitId,
          purchasePrice: item.purchasePrice,
          sellingPrice: item.sellingPrice,
          discountPct: item.discountPct,
          vatRate: item.vatRate,
          isLabor: item.isLabor,
          note: item.note,
          sortOrder: item.sortOrder,
        })),
      },
    },
  });
  await revalidateProject(list.projectId);
  return copy;
}

export async function addMaterialItem(formData: FormData) {
  await verifySession();
  const materialListId = String(formData.get("materialListId"));
  const productId = (formData.get("productId") as string) || null;
  const customName = (formData.get("customName") as string) || null;
  const groupName = (formData.get("groupName") as string) || null;
  const quantity = Number(formData.get("quantity") ?? 1) || 1;
  const unitId = (formData.get("unitId") as string) || null;
  const purchasePrice = Number(formData.get("purchasePrice") ?? 0) || 0;
  const sellingPrice = Number(formData.get("sellingPrice") ?? 0) || 0;
  const discountPct = Number(formData.get("discountPct") ?? 0) || 0;
  const vatRateRaw = formData.get("vatRate");
  const vatRate =
    vatRateRaw === null
      ? Number(
          (await prisma.companySettings.findUnique({ where: { id: "singleton" } }))?.defaultVatRate ?? 19
        )
      : Number(vatRateRaw) || 0;
  const isLabor = formData.get("isLabor") === "on";
  const note = (formData.get("note") as string) || null;

  const list = await prisma.materialList.findUnique({ where: { id: materialListId } });
  if (!list) return;

  const count = await prisma.materialListItem.count({ where: { materialListId } });

  await prisma.materialListItem.create({
    data: {
      materialListId,
      productId,
      customName,
      groupName,
      quantity,
      unitId,
      purchasePrice,
      sellingPrice,
      discountPct,
      vatRate,
      isLabor,
      note,
      sortOrder: count,
    },
  });

  await revalidateProject(list.projectId);
  await checkPaymentFollowUp(list.projectId);
}

export async function updateMaterialItem(formData: FormData) {
  await verifySession();
  const id = String(formData.get("id"));
  const materialListId = String(formData.get("materialListId"));

  const item = await prisma.materialListItem.update({
    where: { id },
    data: {
      customName: (formData.get("customName") as string) || null,
      groupName: (formData.get("groupName") as string) || null,
      quantity: Number(formData.get("quantity") ?? 1) || 1,
      unitId: (formData.get("unitId") as string) || null,
      purchasePrice: Number(formData.get("purchasePrice") ?? 0) || 0,
      sellingPrice: Number(formData.get("sellingPrice") ?? 0) || 0,
      discountPct: Number(formData.get("discountPct") ?? 0) || 0,
      vatRate: Number(formData.get("vatRate") ?? 19) || 19,
      isLabor: formData.get("isLabor") === "on",
      note: (formData.get("note") as string) || null,
    },
  });

  const list = await prisma.materialList.findUnique({ where: { id: materialListId } });
  if (list) {
    await revalidateProject(list.projectId);
    await checkPaymentFollowUp(list.projectId);
  }
  return item;
}

export async function deleteMaterialItem(id: string) {
  await verifySession();
  const item = await prisma.materialListItem.delete({ where: { id } });
  const list = await prisma.materialList.findUnique({ where: { id: item.materialListId } });
  if (list) {
    await revalidateProject(list.projectId);
    await checkPaymentFollowUp(list.projectId);
  }
}
