"use client";

import { useRef, useState } from "react";
import { FileText, Paperclip, X } from "lucide-react";
import { toast } from "sonner";
import type { Attachment, Task } from "@/types/pm";
import { deleteAttachmentAction } from "@/app/actions/tasks";
import { createClient } from "@/lib/supabase/client";
import { formatBytes } from "@/lib/format";
import { downloadUrl, uploadAttachment } from "@/services/attachments.service";
import { useCan } from "@/components/auth/role-context";
import { ConfirmDelete } from "@/components/structure/confirm-delete";
import { Button } from "@/components/ui/button";
import type { ListTasks } from "./use-list-tasks";

export function TaskAttachments({ task, list }: { task: Task; list: ListTasks }) {
  const can = useCan();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<Attachment | null>(null);

  const upload = async (files: File[]) => {
    setUploading(true);
    for (const file of files) {
      try {
        await uploadAttachment(createClient(), task.id, file);
      } catch (e) {
        toast.error((e as Error).message);
      }
    }
    await list.refetch();
    setUploading(false);
  };

  const download = async (file: Attachment) => {
    try {
      location.assign(await downloadUrl(createClient(), file.path, file.file_name));
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <section>
      <div className="mb-1.5 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Files</h3>
        <Button variant="ghost" size="sm" disabled={uploading} onClick={() => input.current?.click()}>
          <Paperclip /> {uploading ? "Uploading…" : "Attach"}
        </Button>
        <input
          ref={input}
          type="file"
          multiple
          hidden
          aria-label="Attach files"
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = "";
            void upload(files);
          }}
        />
      </div>
      {task.attachments.length > 0 && (
        <ul className="divide-y rounded-lg border">
          {task.attachments.map((file) => (
            <li key={file.id} className="flex items-center gap-2 px-3 py-1.5 text-sm">
              <FileText className="size-4 shrink-0 text-muted-foreground" />
              <button type="button" onClick={() => download(file)} className="min-w-0 flex-1 truncate py-1 text-left hover:underline">
                {file.file_name}
              </button>
              <span className="text-xs text-muted-foreground tabular-nums">{formatBytes(file.size_bytes)}</span>
              {can.destroy && (
                <Button variant="ghost" size="icon-sm" aria-label={`Delete ${file.file_name}`} onClick={() => setDeleting(file)}>
                  <X />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <ConfirmDelete
        name={deleting?.file_name ?? null}
        description="The file is removed for everyone."
        onConfirm={() => deleting && void list.run(() => deleteAttachmentAction(deleting.id))}
        onClose={() => setDeleting(null)}
      />
    </section>
  );
}
