"use client";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Paperclip, MoreHorizontal } from "lucide-react";
import { DocumentIcon } from "@heroicons/react/24/solid";
import { LeadActivity } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";

const isImage = (url: string) => {
  if (!url) return false;
  return /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
};

const getFileName = (url: string) => {
  if (!url) return "attachment";
  try {
    return decodeURIComponent(url.split("/").pop() || "attachment");
  } catch (e) {
    return url.split("/").pop() || "attachment";
  }
};

interface NotesViewProps {
  notes: LeadActivity[] | undefined;
  error: any;
  onEditNote: (noteId: string) => void;
  onDeleteNote: (noteId: string) => void;
}

export default function NotesView({
  notes,
  error,
  onEditNote,
  onDeleteNote,
}: NotesViewProps) {
  if (error) {
    return (
      <div className="text-red-500 p-4">
        Failed to load Notes {(error as any).info?.error}
      </div>
    );
  }
  if (!notes || notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-gray-200 rounded-lg bg-gray-50/50">
        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
          <DocumentIcon className="w-6 h-6 text-gray-400" />
        </div>
        <p className="text-gray-900 font-medium">No notes added yet</p>
        <p className="text-sm text-gray-500 mt-1 max-w-xs">
          Notes will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="space-y-3">
        {notes && notes.length > 0 ? (
          notes.map((note) => {
            const attachmentUrl = note.meta?.attachmentUrl;
            const noteText = note.description || note.content || "";

            // 1. Ambil Title Dinamis
            // Prioritas: note.title (root) -> note.meta.title -> Default 'Note'
            const noteTitle = note.title || note.meta?.title || "Note";

            return (
              <Card
                key={note.id}
                className="hover:shadow-md transition-shadow py-0 mt-1 mx-1"
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    {/* Header */}
                    <div className="flex items-start gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback variant="brandSoft">
                          <DocumentIcon className="w-5 h-5" />
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        {/* 2. Tampilkan Title Dinamis */}
                        <h4 className="font-semibold text-gray-900">
                          {noteTitle}
                        </h4>
                        <p className="text-sm text-gray-500">
                          Note by {note.createdBy?.name || "User"}
                        </p>
                      </div>
                    </div>
                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Calendar className="w-4 h-4 text-[#5A4FB5]" />
                        <span>
                          {new Date(note.createdAt).toLocaleString("en-US", {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </span>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="brandGhost" size="icon">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onEditNote(note.id)}>
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation(); // 1. Mencegah event bubbling (opsional tapi disarankan)
                              onDeleteNote(note.id); // 2. Panggil props dari Bapaknya
                            }}
                            className="text-red-500 focus:text-red-600 focus:bg-red-50"
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Content */}
                  <p className="text-gray-800 bg-yellow-50 p-3 rounded-md border border-yellow-100 leading-relaxed whitespace-pre-wrap">
                    {noteText}
                  </p>

                  {/* Attachment */}
                  {attachmentUrl && (
                    <div className="mt-4 rounded-lg border overflow-hidden">
                      {isImage(attachmentUrl) ? (
                        <a
                          href={attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Image
                            src={attachmentUrl}
                            alt="Attachment"
                            width={800}
                            height={400}
                            className="w-full h-auto object-cover max-h-96"
                            unoptimized
                          />
                        </a>
                      ) : (
                        <a
                          href={attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 transition-colors"
                        >
                          <Paperclip className="w-4 h-4 text-gray-600 flex-shrink-0" />
                          <span className="text-sm font-medium text-blue-600 hover:underline truncate">
                            {getFileName(attachmentUrl)}
                          </span>
                        </a>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        ) : (
          <p className="text-gray-500 text-center p-4">There is no Note</p>
        )}
      </div>
    </div>
  );
}
