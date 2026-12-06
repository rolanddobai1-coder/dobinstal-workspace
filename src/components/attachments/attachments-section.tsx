"use client";

import { useRef, useState, useTransition } from "react";
import { FileText, Image as ImageIcon, FileArchive, Trash2, Upload, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { uploadAttachment, deleteAttachment } from "@/lib/actions/attachments";
import type { ConfigOption, AttachmentOwnerType } from "@prisma/client";
import type { AttachmentWithCategory } from "@/lib/types";

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function IconFor({ mimeType }: { mimeType: string }) {
  if (mimeType.startsWith("image/")) return <ImageIcon className="size-4 shrink-0 text-muted-foreground" />;
  if (mimeType === "application/pdf") return <FileText className="size-4 shrink-0 text-muted-foreground" />;
  return <FileArchive className="size-4 shrink-0 text-muted-foreground" />;
}

export function AttachmentsSection({
  ownerType,
  ownerId,
  customerId,
  attachments,
  categories,
  title = "Dokumentumok",
}: {
  ownerType: AttachmentOwnerType;
  ownerId: string;
  customerId: string | null;
  attachments: AttachmentWithCategory[];
  categories: ConfigOption[];
  title?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [categoryId, setCategoryId] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.set("file", file);
    formData.set("ownerType", ownerType);
    if (ownerType === "CUSTOMER") formData.set("customerId", ownerId);
    if (ownerType === "PROJECT") formData.set("projectId", ownerId);
    if (categoryId) formData.set("categoryId", categoryId);

    startTransition(async () => {
      await uploadAttachment(formData);
      toast({ title: "Feltöltve" });
      if (fileInputRef.current) fileInputRef.current.value = "";
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteAttachment(id, ownerType === "CUSTOMER" ? ownerId : customerId, ownerType === "PROJECT" ? ownerId : null);
      toast({ title: "Törölve" });
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Paperclip className="size-4 text-muted-foreground" />
        <h4 className="text-sm font-semibold">{title}</h4>
      </div>

      {attachments.length === 0 && (
        <p className="text-sm text-muted-foreground">Még nincs feltöltött dokumentum.</p>
      )}

      {attachments.length > 0 && (
        <div className="flex flex-col gap-1.5">
          {attachments.map((a) => (
            <div
              key={a.id}
              className="flex items-center gap-2 rounded-lg border border-border bg-surface/40 px-3 py-2"
            >
              <IconFor mimeType={a.mimeType} />
              <a
                href={`/api/attachments/${a.id}`}
                target="_blank"
                rel="noreferrer"
                className="min-w-0 flex-1 truncate text-sm text-brand hover:underline"
              >
                {a.fileName}
              </a>
              {a.category && (
                <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 text-[11px] text-muted-foreground">
                  {a.category.label}
                </span>
              )}
              <span className="shrink-0 text-xs text-muted-foreground">{formatSize(a.size)}</span>
              <button
                type="button"
                aria-label="Törlés"
                disabled={pending}
                onClick={() => handleDelete(a.id)}
                className="touch-target flex shrink-0 items-center justify-center rounded-lg p-1.5 text-muted-foreground hover:bg-surface hover:text-destructive"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Select value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Kategória (opcionális)" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={pending}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="size-4" /> {pending ? "Feltöltés…" : "Fájl feltöltése"}
        </Button>
      </div>
    </div>
  );
}
