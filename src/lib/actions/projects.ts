"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { projectSchema } from "@/lib/validation";
import { onProjectStatusChanged } from "@/lib/automation";

export async function createProject(formData: FormData) {
  await verifySession();
  const workCategoryIds = formData.getAll("workCategoryIds").map(String).filter(Boolean);
  const parsed = projectSchema.safeParse({
    customerId: formData.get("customerId"),
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    statusId: formData.get("statusId") || undefined,
    startDate: formData.get("startDate") || undefined,
    deadline: formData.get("deadline") || undefined,
    workCategoryIds,
  });
  if (!parsed.success) return;

  const defaultStatus =
    parsed.data.statusId ||
    (await prisma.configOption.findFirst({ where: { type: "PROJECT_STATUS", key: "new" } }))?.id;

  const project = await prisma.project.create({
    data: {
      customerId: parsed.data.customerId,
      name: parsed.data.name,
      description: parsed.data.description || null,
      statusId: defaultStatus,
      startDate: parsed.data.startDate ? new Date(parsed.data.startDate) : null,
      deadline: parsed.data.deadline ? new Date(parsed.data.deadline) : null,
      workCategories: {
        create: parsed.data.workCategoryIds?.map((optionId) => ({ optionId })) ?? [],
      },
    },
  });

  const status = await prisma.configOption.findUnique({ where: { id: defaultStatus } });
  await onProjectStatusChanged(project.id, status?.key, parsed.data.customerId);

  revalidatePath(`/customers/${parsed.data.customerId}`);
  redirect(`/customers/${parsed.data.customerId}?project=${project.id}`);
}

export async function updateProjectStatus(projectId: string, statusId: string) {
  await verifySession();
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) return;

  const newStatus = await prisma.configOption.findUnique({ where: { id: statusId } });

  await prisma.project.update({ where: { id: projectId }, data: { statusId } });
  await prisma.statusHistoryEntry.create({
    data: {
      entityType: "PROJECT",
      projectId,
      fromStatusId: project.statusId,
      toStatusId: statusId,
    },
  });
  await prisma.activity.create({
    data: {
      type: "STATUS_CHANGE",
      content: `Projekt státusz (${project.name}): ${newStatus?.label ?? "ismeretlen"}`,
      customerId: project.customerId,
      projectId,
    },
  });
  await onProjectStatusChanged(projectId, newStatus?.key, project.customerId);

  revalidatePath(`/customers/${project.customerId}`);
  revalidatePath("/dashboard");
  revalidatePath("/finances");
}

export async function updateProjectDetails(formData: FormData) {
  await verifySession();
  const id = String(formData.get("id"));
  const name = String(formData.get("name") ?? "").trim();
  const description = (formData.get("description") as string) || null;
  const deadline = (formData.get("deadline") as string) || null;
  if (!id || !name) return;

  const project = await prisma.project.update({
    where: { id },
    data: { name, description, deadline: deadline ? new Date(deadline) : null },
  });
  revalidatePath(`/customers/${project.customerId}`);
}

export async function archiveProject(projectId: string) {
  await verifySession();
  const project = await prisma.project.update({
    where: { id: projectId },
    data: { archivedAt: new Date() },
  });
  revalidatePath(`/customers/${project.customerId}`);
}
