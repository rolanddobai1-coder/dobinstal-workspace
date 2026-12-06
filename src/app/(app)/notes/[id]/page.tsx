import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { NoteEditor } from "@/components/notes/note-editor";

export default async function NoteDetailPage({ params }: PageProps<"/notes/[id]">) {
  await verifySession();
  const { id } = await params;

  const [note, customers] = await Promise.all([
    prisma.note.findUnique({ where: { id }, include: { customer: true, project: true } }),
    prisma.customer.findMany({
      where: { archivedAt: null },
      orderBy: { updatedAt: "desc" },
      select: { id: true, name: true, phone: true },
      take: 200,
    }),
  ]);

  if (!note) notFound();

  const projects = note.customerId
    ? await prisma.project.findMany({
        where: { customerId: note.customerId, archivedAt: null },
        select: { id: true, name: true },
      })
    : [];

  return <NoteEditor note={note} customers={customers} projects={projects} />;
}
