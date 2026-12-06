"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { NoteType, type Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { parsePages, pagesHaveContent, type HandwritingPage } from "@/lib/handwriting";

export async function createQuickNote() {
  const session = await verifySession();
  const note = await prisma.note.create({
    data: { createdById: session.userId },
  });
  redirect(`/notes/${note.id}`);
}

export async function createNoteForCustomer(customerId: string) {
  const session = await verifySession();
  const note = await prisma.note.create({
    data: { createdById: session.userId, customerId },
  });
  redirect(`/notes/${note.id}`);
}

export async function updateNote(formData: FormData) {
  await verifySession();
  const id = String(formData.get("id"));
  const title = (formData.get("title") as string) || null;
  const content = (formData.get("content") as string) || null;
  if (!id) return;

  const existing = await prisma.note.findUnique({ where: { id }, select: { pages: true } });
  const hasPages = pagesHaveContent(parsePages(existing?.pages));
  const hasText = Boolean(title?.trim() || content?.trim());
  const type: NoteType = hasPages ? (hasText ? NoteType.MIXED : NoteType.HANDWRITTEN) : NoteType.TYPED;

  const note = await prisma.note.update({
    where: { id },
    data: { title, content, type },
  });
  revalidatePath("/notes");
  revalidatePath(`/notes/${id}`);
  if (note.customerId) revalidatePath(`/customers/${note.customerId}`);
}

export async function updateNotePages(noteId: string, pages: HandwritingPage[]) {
  await verifySession();

  const existing = await prisma.note.findUnique({ where: { id: noteId }, select: { title: true, content: true } });
  const hasText = Boolean(existing?.title?.trim() || existing?.content?.trim());
  const hasPages = pagesHaveContent(pages);
  const type: NoteType = hasPages ? (hasText ? NoteType.MIXED : NoteType.HANDWRITTEN) : NoteType.TYPED;

  const note = await prisma.note.update({
    where: { id: noteId },
    data: { pages: pages as unknown as Prisma.InputJsonValue, type },
  });
  revalidatePath("/notes");
  revalidatePath(`/notes/${noteId}`);
  if (note.customerId) revalidatePath(`/customers/${note.customerId}`);
}

export async function assignNoteToCustomer(noteId: string, customerId: string | null) {
  await verifySession();
  const note = await prisma.note.update({ where: { id: noteId }, data: { customerId, projectId: null } });
  revalidatePath("/notes");
  revalidatePath(`/notes/${noteId}`);
  if (customerId) revalidatePath(`/customers/${customerId}`);
  return note;
}

export async function assignNoteToProject(noteId: string, projectId: string | null, customerId: string) {
  await verifySession();
  await prisma.note.update({ where: { id: noteId }, data: { projectId, customerId } });
  revalidatePath("/notes");
  revalidatePath(`/notes/${noteId}`);
  revalidatePath(`/customers/${customerId}`);
}

export async function convertNoteToTask(noteId: string) {
  await verifySession();
  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note) return;

  const task = await prisma.task.create({
    data: {
      title: note.title || note.content?.slice(0, 80) || "Névtelen jegyzetből létrehozott feladat",
      description: note.content,
      customerId: note.customerId,
      projectId: note.projectId,
    },
  });

  revalidatePath("/tasks");
  revalidatePath("/notes");
  redirect(`/tasks?highlight=${task.id}`);
}

export async function archiveNote(noteId: string) {
  await verifySession();
  await prisma.note.update({ where: { id: noteId }, data: { archivedAt: new Date() } });
  revalidatePath("/notes");
  redirect("/notes");
}

export async function createCustomerFromNote(noteId: string, name: string) {
  await verifySession();
  const customer = await prisma.customer.create({ data: { name } });
  await prisma.note.update({ where: { id: noteId }, data: { customerId: customer.id } });
  revalidatePath("/notes");
  revalidatePath("/customers");
  return customer;
}
