"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { paymentSchema, siteVisitSchema } from "@/lib/validation";
import { checkPaymentFollowUp } from "@/lib/automation";

export async function recordPayment(formData: FormData) {
  await verifySession();
  const parsed = paymentSchema.safeParse({
    projectId: formData.get("projectId"),
    amount: formData.get("amount"),
    type: formData.get("type") || "PARTIAL",
    methodId: formData.get("methodId") || undefined,
    paidAt: formData.get("paidAt") || undefined,
    invoiceNumber: formData.get("invoiceNumber") || undefined,
    note: formData.get("note") || undefined,
  });
  if (!parsed.success) return;

  const project = await prisma.project.findUnique({ where: { id: parsed.data.projectId } });
  if (!project) return;

  await prisma.payment.create({
    data: {
      projectId: parsed.data.projectId,
      amount: parsed.data.amount,
      type: parsed.data.type,
      methodId: parsed.data.methodId || null,
      paidAt: parsed.data.paidAt ? new Date(parsed.data.paidAt) : new Date(),
      invoiceNumber: parsed.data.invoiceNumber || null,
      note: parsed.data.note || null,
    },
  });

  await prisma.activity.create({
    data: {
      type: "PAYMENT",
      content: `Befizetés rögzítve: ${parsed.data.amount} RON`,
      customerId: project.customerId,
      projectId: project.id,
    },
  });

  await checkPaymentFollowUp(project.id);

  revalidatePath(`/customers/${project.customerId}`);
  revalidatePath("/finances");
  revalidatePath("/dashboard");
}

export async function deletePayment(id: string) {
  await verifySession();
  const payment = await prisma.payment.delete({ where: { id } });
  const project = await prisma.project.findUnique({ where: { id: payment.projectId } });
  if (project) {
    await checkPaymentFollowUp(project.id);
    revalidatePath(`/customers/${project.customerId}`);
  }
  revalidatePath("/finances");
}

export async function createSiteVisit(formData: FormData) {
  await verifySession();
  const parsed = siteVisitSchema.safeParse({
    projectId: formData.get("projectId"),
    typeId: formData.get("typeId") || undefined,
    price: formData.get("price") || 0,
    scheduledAt: formData.get("scheduledAt") || undefined,
    deductFromFinalPrice: formData.get("deductFromFinalPrice") === "on",
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return;

  const project = await prisma.project.findUnique({ where: { id: parsed.data.projectId } });
  if (!project) return;

  await prisma.siteVisit.create({
    data: {
      projectId: parsed.data.projectId,
      typeId: parsed.data.typeId || null,
      price: parsed.data.price,
      scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : null,
      deductFromFinalPrice: parsed.data.deductFromFinalPrice ?? false,
      notes: parsed.data.notes || null,
    },
  });

  await prisma.activity.create({
    data: {
      type: "SITE_VISIT",
      content: `Helyszíni felmérés rögzítve`,
      customerId: project.customerId,
      projectId: project.id,
    },
  });

  revalidatePath(`/customers/${project.customerId}`);
}

export async function toggleSiteVisitPaid(id: string, paid: boolean) {
  await verifySession();
  const visit = await prisma.siteVisit.update({ where: { id }, data: { paid } });
  const project = await prisma.project.findUnique({ where: { id: visit.projectId } });
  if (project) revalidatePath(`/customers/${project.customerId}`);
}
