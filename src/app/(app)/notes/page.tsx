import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { NotesView } from "@/components/notes/notes-view";

export default async function NotesPage() {
  await verifySession();

  const notes = await prisma.note.findMany({
    where: { archivedAt: null },
    include: { customer: true, project: true },
    orderBy: { updatedAt: "desc" },
  });

  return <NotesView notes={notes} />;
}
