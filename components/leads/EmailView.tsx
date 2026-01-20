"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  MoreHorizontal,
  Calendar,
  Paperclip,
  CornerUpLeft,
} from "lucide-react";
import { EnvelopeIcon } from "@heroicons/react/24/solid";
import { LeadActivity } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

// --- Helper Functions ---
const formatCreationDate = (isoString?: string) => {
  if (!isoString) return "-";
  return new Date(isoString).toLocaleString("en-US", {
    dateStyle: "short",
    timeStyle: "short",
  });
};

const getFileName = (url: string) => {
  if (!url) return "attachment";
  try {
    return decodeURIComponent(url.split("/").pop() || "attachment");
  } catch (e) {
    return url.split("/").pop() || "attachment";
  }
};
// ---

interface EmailViewProps {
  emails: LeadActivity[] | undefined;
  error: any;
  onEditEmail: (emailId: string) => void;
  onDeleteEmail: (emailId: string) => void;
}

export default function EmailView({
  emails,
  error,
  onEditEmail,
  onDeleteEmail,
}: EmailViewProps) {
  const searchParams = useSearchParams();
  const highlightId = searchParams.get("highlight");

  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (highlightId && itemRefs.current[highlightId]) {
      setTimeout(() => {
        itemRefs.current[highlightId]?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 300);
    }
  }, [highlightId, emails]);

  if (error) {
    return (
      <div className="text-red-500 p-4">
        Failed to load Emails {(error as any).info?.error}
      </div>
    );
  }

  if (!emails || emails.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-gray-200 rounded-lg bg-gray-50/50">
        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
          <EnvelopeIcon className="w-6 h-6 text-gray-400" />
        </div>
        <p className="text-gray-900 font-medium">No emails logged yet</p>
        <p className="text-sm text-gray-500 mt-1 max-w-xs">
          Sent emails and drafts will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="space-y-3">
        {emails.map((email) => {
          // Ambil Data
          const { to, cc, bcc, replyTo, messageBody, attachmentUrl, status } =
            email.meta || {};

          const subject = email.title || email.content || "(No Subject)";
          const isDraft = status === "DRAFT";
          const isHighlighted = highlightId === email.id;

          return (
            <div
              key={email.id}
              ref={(el) => {
                itemRefs.current[email.id] = el;
              }}
            >
              <Card
                className={`hover:shadow-md transition-all duration-300 py-0 mt-1 mx-1 overflow-hidden ${
                  isHighlighted
                    ? "bg-[#CAA9FF]/15 shadow-sm" // Highlight: Background Ungu + Ring Ungu Solid
                    : "" // Normal: Putih + Ring Abu
                }`}
              >
                <CardContent className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback variant="brandSoft">
                          <EnvelopeIcon className="w-5 h-5" />
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                          <span>Status:</span>
                          <span
                            className={
                              isDraft
                                ? "text-gray-500 font-bold"
                                : "text-green-700 font-semibold"
                            }
                          >
                            {isDraft ? "Draft" : "Sent"}
                          </span>

                          {isHighlighted && (
                            <span className="ml-2 text-[10px] bg-[#CAA9FF]/30 text-[#5A4FB5] px-2 py-0.5 rounded-full font-bold animate-pulse">
                              This
                            </span>
                          )}
                        </h4>
                        <p className="text-sm text-gray-500">
                          Created by {email.createdBy?.name || "System"}
                        </p>
                      </div>
                    </div>

                    {/* Actions Menu */}
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Calendar className="w-4 h-4 text-[#5A4FB5]" />
                        <span>{formatCreationDate(email.createdAt)}</span>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="brandGhost"
                            size="icon"
                            className="h-8 w-8"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => onEditEmail(email.id)}
                          >
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteEmail(email.id);
                            }}
                            className="text-red-500 focus:text-red-600 focus:bg-red-50"
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Email Detail Box (Style Ungu Muda) */}
                  <div className="grid grid-cols-1 gap-2 mb-4 p-4 bg-[#CAA9FF]/10 rounded-lg border border-[#CAA9FF]/20 text-sm">
                    <div className="grid grid-cols-[80px_1fr] gap-2">
                      <span className="text-gray-500 font-medium">
                        Subject:
                      </span>
                      <span className="font-bold text-gray-900">{subject}</span>
                    </div>
                    <div className="grid grid-cols-[80px_1fr] gap-2 items-center">
                      <span className="text-gray-500">To:</span>
                      <span className="text-gray-700 font-medium">
                        {to || "-"}
                      </span>
                    </div>

                    {replyTo && (
                      <div className="grid grid-cols-[80px_1fr] gap-2 items-center">
                        <span className="text-gray-500 flex items-center gap-1">
                          <CornerUpLeft className="w-3 h-3" /> Reply:
                        </span>
                        <span className="text-[#5A4FB5] underline truncate">
                          {replyTo}
                        </span>
                      </div>
                    )}
                    {cc && (
                      <div className="grid grid-cols-[80px_1fr] gap-2 items-center">
                        <span className="text-gray-500">Cc:</span>
                        <span className="text-gray-600">{cc}</span>
                      </div>
                    )}
                    {bcc && (
                      <div className="grid grid-cols-[80px_1fr] gap-2 items-center">
                        <span className="text-gray-500">Bcc:</span>
                        <span className="text-gray-600">{bcc}</span>
                      </div>
                    )}
                  </div>

                  {/* Message Body */}
                  <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed px-1">
                    {messageBody || (
                      <span className="text-gray-400 italic">(No content)</span>
                    )}
                  </div>

                  {/* Attachment */}
                  {attachmentUrl && (
                    <div className="mt-5 pt-4 border-t border-gray-100">
                      <a
                        href={attachmentUrl}
                        target="_blank"
                        className="flex items-center gap-2 p-2 bg-gray-50 rounded border hover:bg-[#CAA9FF]/20 hover:border-[#CAA9FF]/30 transition-colors w-fit text-[#5A4FB5] text-sm"
                      >
                        <Paperclip className="w-4 h-4" />
                        <span className="underline font-medium">
                          {getFileName(attachmentUrl)}
                        </span>
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>
    </div>
  );
}
