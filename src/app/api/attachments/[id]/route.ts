import { readFile } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/dal";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await verifySession();
  const { id } = await params;

  const attachment = await prisma.attachment.findUnique({ where: { id } });
  if (!attachment) {
    return NextResponse.json({ error: "Nem található" }, { status: 404 });
  }

  const buffer = await readFile(path.join(UPLOAD_DIR, attachment.path)).catch(() => null);
  if (!buffer) {
    return NextResponse.json({ error: "A fájl nem található" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": attachment.mimeType,
      "Content-Disposition": `inline; filename="${encodeURIComponent(attachment.fileName)}"`,
      "Content-Length": String(attachment.size),
    },
  });
}
