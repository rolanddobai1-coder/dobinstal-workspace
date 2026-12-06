"use server";

import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { AttachmentOwnerType } from "@prisma/client";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

function extensionOf(fileName: string) {
  const ext = path.extname(fileName);
  return ext.length <= 10 ? ext : "";
}

async function revalidateOwner(ownerType: AttachmentOwnerType, customerId: string | null, projectId: string | null) {
  if (ownerType === "CUSTOMER" && customerId) revalidatePath(`/customers/${customerId}`);
  if (ownerType === "PROJECT" && projectId) revalidatePath(`/customers/${customerId ?? ""}`);
}

export async function uploadAttachment(formData: FormData) {
  await verifySession();

  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return;

  const ownerType = formData.get("ownerType") as AttachmentOwnerType;
  const customerId = (formData.get("customerId") as string) || null;
  const projectId = (formData.get("projectId") as string) || null;
  const categoryId = (formData.get("categoryId") as string) || null;

  let isFloorPlan = false;
  if (categoryId) {
    const category = await prisma.configOption.findUnique({ where: { id: categoryId } });
    isFloorPlan = category?.key === "floor_plan";
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  const storedName = `${randomUUID()}${extensionOf(file.name)}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(UPLOAD_DIR, storedName), buffer);

  await prisma.attachment.create({
    data: {
      ownerType,
      customerId: ownerType === "CUSTOMER" ? customerId : null,
      projectId: ownerType === "PROJECT" ? projectId : null,
      categoryId,
      isFloorPlan,
      fileName: file.name,
      path: storedName,
      mimeType: file.type || "application/octet-stream",
      size: file.size,
    },
  });

  await revalidateOwner(ownerType, customerId, projectId);
}

export async function deleteAttachment(id: string, customerId: string | null, projectId: string | null) {
  await verifySession();

  const attachment = await prisma.attachment.findUnique({ where: { id } });
  if (!attachment) return;

  await unlink(path.join(UPLOAD_DIR, attachment.path)).catch(() => {});
  await prisma.attachment.delete({ where: { id } });

  await revalidateOwner(attachment.ownerType, customerId, projectId);
}
