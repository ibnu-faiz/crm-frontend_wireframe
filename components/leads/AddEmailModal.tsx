"use client";

import { useState, useEffect, ChangeEvent } from "react";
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
import { Send, Loader2, Info, Paperclip, X, Save, Lock } from "lucide-react";
import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import { LeadActivity } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface AddEmailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leadId: string;
  emailId?: string | null;
  onEmailAdded: () => void;
}

export default function AddEmailModal({
  open,
  onOpenChange,
  leadId,
  emailId,
  onEmailAdded,
}: AddEmailModalProps) {
  const isEditMode = emailId !== null && emailId !== undefined;

  // --- State Form ---
  const [currentUserEmail, setCurrentUserEmail] = useState("");
  const [to, setTo] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [cc, setCc] = useState("");
  const [bcc, setBcc] = useState("");
  const [subject, setSubject] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);

  // State Status
  const [emailStatus, setEmailStatus] = useState<"DRAFT" | "SENT">("DRAFT");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Cek apakah form harus dikunci (Read Only)
  const isReadOnly = isEditMode && emailStatus === "SENT";

  // 1. Decode Token
  useEffect(() => {
    if (open) {
      const token = sessionStorage.getItem("token");
      if (token) {
        try {
          const base64Url = token.split(".")[1];
          const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
          const jsonPayload = decodeURIComponent(
            window
              .atob(base64)
              .split("")
              .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
              .join(""),
          );
          const decoded = JSON.parse(jsonPayload);
          setCurrentUserEmail(decoded.email || "User");
        } catch (e) {
          console.error("Gagal decode token", e);
        }
      }
    }
  }, [open]);

  // 2. Fetch Data
  useEffect(() => {
    const initData = async () => {
      setError("");

      if (isEditMode && emailId && open) {
        setLoading(true);
        try {
          const data = (await fetcher(
            `${API_URL}/leads/${leadId}/emails/${emailId}`,
          )) as LeadActivity;
          const meta = data.meta || {};

          // --- FIX UTAMA: Ambil Title (Schema Baru) ---
          // Fallback ke content (Legacy), lalu string kosong (Safety)
          setSubject(data.title || data.content || "");

          setTo(meta.to || "");
          setCc(meta.cc || "");
          setBcc(meta.bcc || "");
          setReplyTo(meta.replyTo || "");
          setMessageBody(meta.messageBody || "");

          setEmailStatus(meta.status || "SENT");

          setAttachment(null);
        } catch (err) {
          toast.error(
            <span className="text-sm text-gray-600">
              <span className="font-bold text-gray-950">Notification : </span>
              <span className="font-normal">Failed to load Email data.</span>
            </span>,
          );
        } finally {
          setLoading(false);
        }
      } else if (!isEditMode && open) {
        // Reset Form Baru
        setSubject("");
        setCc("");
        setBcc("");
        setReplyTo("");
        setMessageBody("");
        setAttachment(null);
        setEmailStatus("DRAFT");

        try {
          const leadRes = await fetcher(`${API_URL}/leads/${leadId}`);
          // Handle struktur response yang mungkin berbeda (array vs object)
          const leadData = leadRes.lead ? leadRes.lead : leadRes;
          const leadEmail = leadData.email;

          if (leadEmail) setTo(leadEmail);
          else setTo("");
        } catch (e) {
          setTo("");
        }
      }
    };

    initData();
  }, [isEditMode, open, emailId, leadId]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttachment(e.target.files[0]);
    }
  };

  // Fungsi Submit Universal
  const handleAction = async (action: "SEND" | "DRAFT") => {
    setLoading(true);
    setError("");
    const token = sessionStorage.getItem("token");

    try {
      let url = isEditMode
        ? `${API_URL}/leads/${leadId}/emails/${emailId}`
        : `${API_URL}/leads/${leadId}/email`;

      const method = isEditMode ? "PATCH" : "POST";

      const formData = new FormData();
      // Field wajib
      formData.append("to", to);
      formData.append("subject", subject);

      // --- FIX UTAMA: Kirim 'title' eksplisit ---
      formData.append("title", subject);

      formData.append("message", messageBody);

      // Field opsional
      if (cc) formData.append("cc", cc);
      if (bcc) formData.append("bcc", bcc);
      if (replyTo) formData.append("replyTo", replyTo);
      if (attachment) formData.append("file", attachment);

      // FLAG PENTING: isDraft
      formData.append("isDraft", action === "DRAFT" ? "true" : "false");

      // (Legacy Support) Hapus jika backend sudah full title
      // formData.append('content', subject);

      const res = await fetch(url, {
        method: method,
        headers: { Authorization: `Bearer ${token}` },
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
        setLoading(false); // Matikan loading biar gak muter terus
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

      // 3. Cek Error Lainnya (Baru pakai throw untuk error tak terduga)
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          errData.message || errData.error || "Failed to process email"
        );
      }

      const responseData = await res.json();
      toast.success(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">
            {responseData.message || "Email processed successfully."}
          </span>
        </span>,
      );
      onEmailAdded();
      onOpenChange(false);
   } catch (err: any) {
      const msg = err instanceof Error ? err.message : "Error processing request";
      setError(msg);
      
      toast.error(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">{msg}</span>
        </span>
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isEditMode ? "View / Edit Email" : "Compose New Email"}
            {isReadOnly && (
              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full border">
                Sent
              </span>
            )}
            {isEditMode && !isReadOnly && (
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full border">
                Draft
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        {isReadOnly && (
          <div className="bg-[#5A4FB5]/10 border-l-4 border-[#5A4FB5] p-4 mb-2">
            <div className="flex">
              <div className="flex-shrink-0">
                <Lock className="h-5 w-5 text-[#5A4FB5]" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-[#5A4FB5] font-medium">
                  This email has been sent. You cannot edit the content or
                  resend it.
                </p>
              </div>
            </div>
          </div>
        )}

        <form className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-1.5">
              <Label className="flex items-center gap-2">From</Label>
              <Input
                value={`${currentUserEmail} (via CRM)`}
                disabled
                className="bg-gray-50 text-gray-500 italic"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="replyTo">
                Reply To{" "}
                <span className="text-gray-400 font-normal text-xs">
                  (Optional)
                </span>
              </Label>
              <Input
                id="replyTo"
                type="email"
                placeholder="Ex: personal@gmail.com"
                value={replyTo}
                onChange={(e) => setReplyTo(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="to">
              To <span className="text-red-500">*</span>
            </Label>
            <Input
              id="to"
              type="email"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              required
              disabled={loading || isReadOnly}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="cc">Cc</Label>
              <Input
                id="cc"
                type="email"
                value={cc}
                onChange={(e) => setCc(e.target.value)}
                disabled={loading || isReadOnly}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="bcc">Bcc</Label>
              <Input
                id="bcc"
                type="email"
                value={bcc}
                onChange={(e) => setBcc(e.target.value)}
                disabled={loading || isReadOnly}
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="subject">
              Subject <span className="text-red-500">*</span>
            </Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              disabled={loading || isReadOnly}
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="message">
              Message <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="message"
              value={messageBody}
              onChange={(e) => setMessageBody(e.target.value)}
              rows={8}
              className="resize-none"
              required
              disabled={loading || isReadOnly}
            />
          </div>

          {/* INPUT ATTACHMENT */}
          <div className="grid gap-1.5">
            <Label className="flex items-center gap-2">
              <Paperclip className="w-3.5 h-3.5" /> Attachment
            </Label>

            {!isReadOnly ? (
              <div className="flex items-center gap-2">
                <Input
                  id="file"
                  type="file"
                  onChange={handleFileChange}
                  disabled={loading}
                  className="cursor-pointer file:text-[#5A4FB5] file:font-semibold file:bg-[#5A4FB5]/10 file:rounded-md file:border-0 file:mr-4 file:py-1 file:px-2 hover:file:bg-[#5A4FB5]/20 transition-all"
                />
                {attachment && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-red-500"
                    onClick={() => {
                      setAttachment(null);
                      (
                        document.getElementById("file") as HTMLInputElement
                      ).value = "";
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-400 italic">
                Attachments cannot be edited on sent emails.
              </p>
            )}
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-md flex items-center gap-2">
              <Info className="w-4 h-4" />
              {error}
            </div>
          )}

          {/* TOMBOL AKSI */}
          <div className="flex gap-2 pt-4 border-t mt-2">
            <Button
              type="button"
              variant="brandInverse"
              className="flex-1"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Close
            </Button>

            {!isReadOnly && (
              <Button
                type="button"
                variant="brandInverse"
                className="flex-1 gap-2"
                disabled={loading}
                onClick={() => handleAction("DRAFT")}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Draft
              </Button>
            )}

            {!isReadOnly && (
              <Button
                type="button"
                variant="brand"
                className="flex-1 gap-2"
                disabled={loading}
                onClick={() => handleAction("SEND")}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Send Now
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
