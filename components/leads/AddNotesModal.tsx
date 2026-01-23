"use client";

import { useState, useEffect, FormEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, File as FileIcon, X, Paperclip } from "lucide-react";
import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import { LeadActivity } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface AddNoteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leadId: string;
  noteId?: string | null;
  onNoteAdded: () => void;
}

export default function AddNoteModal({
  open,
  onOpenChange,
  leadId,
  noteId,
  onNoteAdded,
}: AddNoteModalProps) {
  const isEditMode = noteId !== null && noteId !== undefined;

  // 1. Tambahkan State Title
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [existingAttachmentUrl, setExistingAttachmentUrl] = useState<
    string | null
  >(null);
  const [removeAttachment, setRemoveAttachment] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchNoteData = async () => {
      if (isEditMode && open) {
        setLoading(true);
        try {
          const noteData = (await fetcher(
            `${API_URL}/leads/${leadId}/notes/${noteId}`,
          )) as LeadActivity;

          // 2. Load Title saat Edit (Cek root title atau meta title)
          setTitle(noteData.title || noteData.meta?.title || "");
          setContent(noteData.description || noteData.content || "");
          setExistingAttachmentUrl(noteData.meta?.attachmentUrl || null);
        } catch (err) {
          setError("Failed to load record Notes");
          toast.error(
            <span className="text-sm text-gray-600">
              <span className="font-bold text-gray-950">Notification : </span>
              <span className="font-normal">Failed to load record Notes.</span>
            </span>,
          );
        } finally {
          setLoading(false);
        }
      } else {
        // Reset form
        setTitle(""); // Reset Title
        setContent("");
        setFile(null);
        setExistingAttachmentUrl(null);
        setRemoveAttachment(false);
        setError("");
      }
    };

    fetchNoteData();
  }, [isEditMode, open, noteId, leadId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const token = sessionStorage.getItem("token");
    const url = isEditMode
      ? `${API_URL}/leads/${leadId}/notes/${noteId}`
      : `${API_URL}/leads/${leadId}/notes`;

    const method = isEditMode ? "PATCH" : "POST";

    const formData = new FormData();

    // 3. Masukkan Title dari State ke FormData
    formData.append("title", title);
    formData.append("content", content);

    if (file) {
      formData.append("attachment", file);
    }

    if (isEditMode && removeAttachment) {
      formData.append("removeAttachment", "true");
    }

    try {
      const res = await fetch(url, {
        method: method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

     // 1. Cek Permission (403 Forbidden)
      if (res.status === 403) {
        toast.error(
          <span className="text-sm text-gray-600">
            <span className="font-bold text-gray-950">Notification : </span>
            <span className="font-normal">
              Permission denied. Only the creator or Admin can edit this.
            </span>
          </span>
        );
        setLoading(false); // Matikan loading manual
        return; // 🛑 BERHENTI DISINI
      }

      // 2. Cek Token Basi (401 Unauthorized)
      if (res.status === 401) {
        toast.error(
          <span className="text-sm text-gray-600">
            <span className="font-bold text-gray-950">Notification : </span>
            <span className="font-normal">
              Session expired. Please login again.
            </span>
          </span>
        );
        setLoading(false);
        return; // 🛑 BERHENTI DISINI
      }

      // 3. Cek Error Lainnya (Throw error untuk masalah tak terduga)
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to save Notes");
      }

      toast.success(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">
            {isEditMode
              ? "Note updated successfully."
              : "Note created successfully."}
          </span>
        </span>,
      );
      onNoteAdded();
      onOpenChange(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "There is an error";
      
      setError(msg); // Tampilkan teks merah di modal
      
      toast.error(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">
            {/* Tampilkan pesan error spesifik */}
            {msg}
          </span>
        </span>
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setExistingAttachmentUrl(null);
      setRemoveAttachment(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditMode ? "Edit Note" : "Add New Note"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 4. UI Input Title Baru */}
          <div className="grid gap-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="e.g. Meeting Summary"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Enter note..."
              rows={6}
              className="resize-y"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="attachment">Attachment (Optional)</Label>

            {file && (
              <div className="flex items-center justify-between p-2 rounded-md border bg-gray-50">
                <div className="flex items-center gap-2 text-sm">
                  <FileIcon className="w-4 h-4" />
                  <span>{file.name}</span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => setFile(null)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}

            {existingAttachmentUrl && (
              <div className="flex items-center justify-between p-2 rounded-md border bg-gray-50">
                <a
                  href={existingAttachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm hover:underline"
                >
                  <Paperclip className="w-4 h-4" />
                  <span>{existingAttachmentUrl.split("/").pop()}</span>
                </a>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => {
                    setExistingAttachmentUrl(null);
                    setRemoveAttachment(true);
                  }}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}

            {!file && !existingAttachmentUrl && (
              <Input
                id="attachment"
                type="file"
                onChange={handleFileChange}
                disabled={loading}
              />
            )}
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <Button
            type="submit"
            className="w-full"
            disabled={loading}
            variant="brand"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isEditMode ? (
              "Update Note"
            ) : (
              "Create Note"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
