"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { quickTaskSchema, taskDetailSchema } from "@/lib/validation";

export type QuickTaskState = { error?: string; success?: boolean } | undefined;

export async function createQuickTask(
  _state: QuickTaskState,
  formData: FormData
): Promise<QuickTaskState> {
  await verifySession();
  const parsed = quickTaskSchema.safeParse({
    title: formData.get("title"),
    customerId: formData.get("customerId") || undefined,
    projectId: formData.get("projectId") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Érvénytelen adatok" };
  }

  const normalPriority = await prisma.configOption.findFirst({
    where: { type: "TASK_PRIORITY", key: "normal" },
  });

  await prisma.task.create({
    data: {
      title: parsed.data.title,
      customerId: parsed.data.customerId || undefined,
      projectId: parsed.data.projectId || undefined,
      priorityId: normalPriority?.id,
    },
  });

  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  if (parsed.data.customerId) revalidatePath(`/customers/${parsed.data.customerId}`);
  return { success: true };
}

export async function toggleTask(id: string, completed: boolean) {
  await verifySession();
  const task = await prisma.task.update({
    where: { id },
    data: { completed, completedAt: completed ? new Date() : null },
  });
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  if (task.customerId) revalidatePath(`/customers/${task.customerId}`);
}

export async function deleteTask(id: string) {
  await verifySession();
  const task = await prisma.task.delete({ where: { id } });
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  if (task.customerId) revalidatePath(`/customers/${task.customerId}`);
}

export async function updateTaskDetail(formData: FormData) {
  await verifySession();
  const parsed = taskDetailSchema.safeParse({
    id: formData.get("id"),
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    priorityId: formData.get("priorityId") || undefined,
    dueDate: formData.get("dueDate") || undefined,
    reminderAt: formData.get("reminderAt") || undefined,
    customerId: formData.get("customerId") || undefined,
    projectId: formData.get("projectId") || undefined,
    recurrence: formData.get("recurrence") || undefined,
  });
  if (!parsed.success) return;

  await prisma.task.update({
    where: { id: parsed.data.id },
    data: {
      title: parsed.data.title,
      description: parsed.data.description || null,
      priorityId: parsed.data.priorityId || null,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
      reminderAt: parsed.data.reminderAt ? new Date(parsed.data.reminderAt) : null,
      recurrence: parsed.data.recurrence || null,
    },
  });

  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  if (parsed.data.customerId) revalidatePath(`/customers/${parsed.data.customerId}`);
}

export async function addSubtask(taskId: string, title: string) {
  await verifySession();
  if (!title.trim()) return;
  const count = await prisma.subtask.count({ where: { taskId } });
  await prisma.subtask.create({ data: { taskId, title: title.trim(), sortOrder: count } });
  revalidatePath("/tasks");
}

export async function toggleSubtask(id: string, completed: boolean) {
  await verifySession();
  await prisma.subtask.update({ where: { id }, data: { completed } });
  revalidatePath("/tasks");
}

export async function deleteSubtask(id: string) {
  await verifySession();
  await prisma.subtask.delete({ where: { id } });
  revalidatePath("/tasks");
}
