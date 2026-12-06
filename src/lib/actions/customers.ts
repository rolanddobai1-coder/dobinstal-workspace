"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { quickCustomerSchema, customerDetailSchema } from "@/lib/validation";
import { onCustomerCreated, onCustomerStatusChanged } from "@/lib/automation";

export type QuickCustomerState = { error?: string } | undefined;

export async function createQuickCustomer(
  _state: QuickCustomerState,
  formData: FormData
): Promise<QuickCustomerState> {
  await verifySession();

  const parsed = quickCustomerSchema.safeParse({
    name: formData.get("name") || undefined,
    phone: formData.get("phone") || undefined,
    location: formData.get("location") || undefined,
    acquisitionSourceId: formData.get("acquisitionSourceId") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Érvénytelen adatok" };
  }

  const newStatus = await prisma.configOption.findFirst({
    where: { type: "CUSTOMER_STATUS", key: "new" },
  });

  const customer = await prisma.customer.create({
    data: {
      name: parsed.data.name || null,
      phone: parsed.data.phone || null,
      location: parsed.data.location || null,
      acquisitionSourceId: parsed.data.acquisitionSourceId || null,
      statusId: newStatus?.id,
    },
  });

  await onCustomerCreated(customer);

  revalidatePath("/customers");
  revalidatePath("/dashboard");
  redirect(`/customers/${customer.id}`);
}

export async function updateCustomer(formData: FormData) {
  await verifySession();
  const parsed = customerDetailSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name") || undefined,
    phone: formData.get("phone") || undefined,
    email: formData.get("email") || undefined,
    location: formData.get("location") || undefined,
    address: formData.get("address") || undefined,
    internalNotes: formData.get("internalNotes") || undefined,
    acquisitionSourceId: formData.get("acquisitionSourceId") || undefined,
    statusId: formData.get("statusId") || undefined,
  });
  if (!parsed.success) return;

  const current = await prisma.customer.findUnique({ where: { id: parsed.data.id } });
  if (!current) return;

  const statusChanged = parsed.data.statusId && parsed.data.statusId !== current.statusId;

  await prisma.customer.update({
    where: { id: parsed.data.id },
    data: {
      name: parsed.data.name || null,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      location: parsed.data.location || null,
      address: parsed.data.address || null,
      internalNotes: parsed.data.internalNotes || null,
      acquisitionSourceId: parsed.data.acquisitionSourceId || null,
      statusId: parsed.data.statusId || null,
    },
  });

  if (statusChanged) {
    const newStatus = await prisma.configOption.findUnique({ where: { id: parsed.data.statusId! } });
    await prisma.statusHistoryEntry.create({
      data: {
        entityType: "CUSTOMER",
        customerId: parsed.data.id,
        fromStatusId: current.statusId,
        toStatusId: parsed.data.statusId,
      },
    });
    await onCustomerStatusChanged(parsed.data.id, newStatus?.key, {
      name: parsed.data.name,
      phone: parsed.data.phone,
      location: parsed.data.location,
    });
    await prisma.activity.create({
      data: {
        type: "STATUS_CHANGE",
        content: `Ügyfél státusz: ${newStatus?.label ?? "ismeretlen"}`,
        customerId: parsed.data.id,
      },
    });
  }

  revalidatePath(`/customers/${parsed.data.id}`);
  revalidatePath("/customers");
  revalidatePath("/dashboard");
}

export async function addCustomerPhone(customerId: string, label: string, number: string) {
  await verifySession();
  if (!number.trim()) return;
  await prisma.customerPhone.create({ data: { customerId, label: label || null, number } });
  revalidatePath(`/customers/${customerId}`);
}

export async function removeCustomerPhone(customerId: string, phoneId: string) {
  await verifySession();
  await prisma.customerPhone.delete({ where: { id: phoneId } });
  revalidatePath(`/customers/${customerId}`);
}

export async function archiveCustomer(customerId: string) {
  await verifySession();
  await prisma.customer.update({ where: { id: customerId }, data: { archivedAt: new Date() } });
  revalidatePath("/customers");
  redirect("/customers");
}

export async function addActivity(formData: FormData) {
  await verifySession();
  const customerId = String(formData.get("customerId") ?? "");
  const projectId = (formData.get("projectId") as string) || undefined;
  const type = String(formData.get("type") ?? "OTHER") as
    | "CALL"
    | "MEETING"
    | "SITE_VISIT"
    | "MESSAGE"
    | "NOTE"
    | "OTHER";
  const content = String(formData.get("content") ?? "").trim();
  if (!customerId || !content) return;

  await prisma.activity.create({
    data: { customerId, projectId, type, content },
  });

  revalidatePath(`/customers/${customerId}`);
}
