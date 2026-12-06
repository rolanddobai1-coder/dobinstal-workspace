import { prisma } from "@/lib/db";
import { getOptionByKey } from "@/lib/config-options";
import { ConfigOptionType } from "@prisma/client";
import { computeProjectTotal } from "@/lib/pricing";

export { computeProjectTotal };

const DAY = 24 * 60 * 60 * 1000;

function addDays(days: number) {
  return new Date(Date.now() + days * DAY);
}

async function priorityId(key: "urgent_important" | "important" | "urgent" | "normal" | "low") {
  const option = await getOptionByKey(ConfigOptionType.TASK_PRIORITY, key);
  return option?.id;
}

async function upsertAutomationTask(params: {
  automationKey: string;
  title: string;
  customerId?: string | null;
  projectId?: string | null;
  priorityKey: "urgent_important" | "important" | "urgent" | "normal" | "low";
  dueInDays?: number;
}) {
  const existing = await prisma.task.findFirst({
    where: { automationKey: params.automationKey, completed: false },
  });
  if (existing) return existing;

  return prisma.task.create({
    data: {
      title: params.title,
      automationKey: params.automationKey,
      customerId: params.customerId ?? undefined,
      projectId: params.projectId ?? undefined,
      priorityId: await priorityId(params.priorityKey),
      dueDate: params.dueInDays !== undefined ? addDays(params.dueInDays) : undefined,
    },
  });
}

async function resolveAutomationTask(automationKey: string) {
  await prisma.task.updateMany({
    where: { automationKey, completed: false },
    data: { completed: true, completedAt: new Date() },
  });
}

function customerLabel(c: { name?: string | null; phone?: string | null; location?: string | null }) {
  return c.name || c.phone || c.location || "Névtelen ügyfél";
}

export function contactTaskKey(customerId: string) {
  return `customer-contact:${customerId}`;
}
export function customerFollowupKey(customerId: string) {
  return `customer-followup:${customerId}`;
}
export function projectStatusActionKey(projectId: string) {
  return `project-status-action:${projectId}`;
}
export function paymentFollowupKey(projectId: string) {
  return `project-payment-followup:${projectId}`;
}

export async function onCustomerCreated(customer: {
  id: string;
  name?: string | null;
  phone?: string | null;
  location?: string | null;
}) {
  await upsertAutomationTask({
    automationKey: contactTaskKey(customer.id),
    title: `Kapcsolatfelvétel – ${customerLabel(customer)}`,
    customerId: customer.id,
    priorityKey: "important",
    dueInDays: 1,
  });
}

/** Called whenever a customer's status changes. Resolves the contact task
 * once they've moved past "new", and creates a follow-up reminder if they're
 * parked in "follow up later". */
export async function onCustomerStatusChanged(
  customerId: string,
  newStatusKey: string | null | undefined,
  customer: { name?: string | null; phone?: string | null; location?: string | null }
) {
  if (newStatusKey && newStatusKey !== "new") {
    await resolveAutomationTask(contactTaskKey(customerId));
  }

  if (newStatusKey === "follow_up_later") {
    await upsertAutomationTask({
      automationKey: customerFollowupKey(customerId),
      title: `Visszahívás / utánkövetés – ${customerLabel(customer)}`,
      customerId,
      priorityKey: "normal",
      dueInDays: 3,
    });
  } else {
    await resolveAutomationTask(customerFollowupKey(customerId));
  }
}

const PROJECT_STATUS_ACTIONS: Record<
  string,
  { title: string; priority: "urgent_important" | "important" | "urgent" | "normal" | "low"; dueInDays: number } | null
> = {
  new: { title: "Kapcsolatfelvétel az ügyféllel", priority: "important", dueInDays: 1 },
  contacted: { title: "Helyszíni felmérés egyeztetése", priority: "normal", dueInDays: 2 },
  consultation_scheduled: { title: "Helyszíni felmérés előkészítése", priority: "normal", dueInDays: 1 },
  consultation_done: { title: "Árajánlat elkészítése", priority: "important", dueInDays: 3 },
  quote_in_progress: { title: "Árajánlat befejezése és kiküldése", priority: "important", dueInDays: 2 },
  quote_sent: { title: "Árajánlat utánkövetése", priority: "normal", dueInDays: 4 },
  quote_accepted: { title: "Szerződés előkészítése", priority: "important", dueInDays: 2 },
  contract_signed: { title: "Előleg beérkezésének ellenőrzése", priority: "important", dueInDays: 3 },
  advance_received: { title: "Kivitelezés ütemezése", priority: "normal", dueInDays: 5 },
  installation_scheduled: { title: "Anyagok beszerzése / megrendelése", priority: "urgent_important", dueInDays: 2 },
  installation_in_progress: null,
  installation_done: { title: "Fennmaradó egyenleg ellenőrzése", priority: "important", dueInDays: 1 },
  awaiting_payment: { title: "Fizetés utánkövetése", priority: "urgent_important", dueInDays: 5 },
  fully_paid: null,
  completed: null,
  follow_up_later: { title: "Projekt folytatása – utánkövetés", priority: "normal", dueInDays: 7 },
  lost: null,
};

export async function onProjectStatusChanged(
  projectId: string,
  newStatusKey: string | null | undefined,
  customerId: string
) {
  // Only one "current" status-driven action per project at a time.
  await resolveAutomationTask(projectStatusActionKey(projectId));

  if (newStatusKey === "fully_paid" || newStatusKey === "completed") {
    await resolveAutomationTask(paymentFollowupKey(projectId));
  }

  const action = newStatusKey ? PROJECT_STATUS_ACTIONS[newStatusKey] : null;
  if (!action) return;

  await upsertAutomationTask({
    automationKey: projectStatusActionKey(projectId),
    title: action.title,
    customerId,
    projectId,
    priorityKey: action.priority,
    dueInDays: action.dueInDays,
  });
}

export async function checkPaymentFollowUp(projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      materialLists: { include: { items: true } },
      payments: true,
      siteVisits: true,
    },
  });
  if (!project) return;

  const total = computeProjectTotal(project);
  const paid = project.payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const balance = total - paid;

  if (balance > 0.01) {
    await upsertAutomationTask({
      automationKey: paymentFollowupKey(projectId),
      title: `Fennmaradó egyenleg behajtása (${balance.toFixed(2)} RON)`,
      customerId: project.customerId,
      projectId,
      priorityKey: "urgent_important",
      dueInDays: 5,
    });
  } else {
    await resolveAutomationTask(paymentFollowupKey(projectId));
  }
}

