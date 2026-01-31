"use client";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Paperclip, MoreHorizontal, ExternalLink } from "lucide-react";
import { DocumentIcon } from "@heroicons/react/24/solid";
import { LeadActivity } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getFullImageUrl } from "@/lib/utils";

// --- FUNGSI FIXER (Cukup buang localhost saja) ---
const fixAttachmentUrl = (url: string | null | undefined) => {
  if (!url) return undefined;
  
  const strUrl = String(url).trim();

  // Potong localhost jika ada URL Cloudinary
  if (strUrl.includes("res.cloudinary.com")) {
    const httpsIndex = strUrl.indexOf("https://res.cloudinary.com");
    if (httpsIndex !== -1) {
      return strUrl.substring(httpsIndex);
    }
  }

  return getFullImageUrl(strUrl);
};

// --- LOGIKA TIPE FILE ---
const isImage = (url: string) => /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
const isPdf = (url: string) => /\.(pdf)$/i.test(url);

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
            const rawAttachmentUrl = note.meta?.attachmentUrl;
            const noteText = note.description || note.content || "";
            const noteTitle = note.title || note.meta?.title || "Note";

            // 1. Bersihkan URL
            const fullAttachmentUrl = fixAttachmentUrl(rawAttachmentUrl);
            
            // 2. Encode URI (Standar)
            // Backend sudah kasih URL benar, kita cuma perlu encode spasi kalau backend masih kotor
            const safeLink = fullAttachmentUrl ? encodeURI(fullAttachmentUrl) : "#";

            // 3. Logic Preview Thumbnail
            let previewSrc = safeLink; 
            let showPreview = false;

            if (fullAttachmentUrl) {
               if (isImage(fullAttachmentUrl)) {
                 showPreview = true;
               } else if (isPdf(fullAttachmentUrl) && fullAttachmentUrl.includes("cloudinary")) {
                 // PDF -> JPG Thumbnail
                 const thumbUrl = fullAttachmentUrl.replace(/\.pdf$/i, ".jpg");
                 previewSrc = encodeURI(thumbUrl);
                 showPreview = true;
               }
            }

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
                              e.stopPropagation();
                              onDeleteNote(note.id);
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

                  {/* Attachment Area */}
                  {fullAttachmentUrl && (
                    <div className="mt-4 rounded-lg border border-gray-200 overflow-hidden bg-white">
                      {showPreview ? (
                        <div className="relative group">
                          {/* Label PDF */}
                          {isPdf(fullAttachmentUrl) && (
                            <div className="absolute top-2 left-2 bg-red-600 text-white text-[10px] px-2 py-0.5 rounded shadow z-10 font-bold uppercase tracking-wider">
                              PDF Document
                            </div>
                          )}

                          {/* Tombol Open */}
                          <a
                            href={safeLink}
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 z-20 cursor-pointer"
                            title="Open File"
                          >
                            <div className="bg-white text-gray-900 px-4 py-2 rounded-full shadow-lg font-medium flex items-center gap-2 transform translate-y-2 group-hover:translate-y-0 transition-all">
                              <ExternalLink className="w-4 h-4" /> Open File
                            </div>
                          </a>
                          
                          {/* Gambar Preview */}
                          <img
                            src={previewSrc}
                            alt="Attachment Preview"
                            className="w-full h-auto object-cover max-h-80 bg-gray-100"
                            onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      ) : (
                        // Tampilan File Non-Preview
                        <div className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 transition-colors group">
                           <a
                            href={safeLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 overflow-hidden"
                          >
                            <div className="p-2 bg-white rounded border border-gray-200">
                                <Paperclip className="w-4 h-4 text-gray-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-700 truncate group-hover:text-[#5A4FB5] transition-colors">
                              {getFileName(rawAttachmentUrl || "")}
                            </span>
                          </a>

                          <a 
                             href={safeLink}
                             target="_blank"
                             rel="noopener noreferrer"
                             className="p-2 text-gray-400 hover:text-[#5A4FB5] hover:bg-white rounded-full transition-all"
                             title="Open File"
                          >
                             <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                      )}
                      
                      {/* Footer kecil */}
                      {showPreview && (
                         <div className="px-3 py-2 bg-gray-50 border-t flex justify-between items-center text-xs text-gray-500">
                            <span className="truncate max-w-[200px]">{getFileName(rawAttachmentUrl || "")}</span>
                            <a 
                              href={safeLink} 
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 hover:text-[#5A4FB5] font-medium"
                            >
                               <ExternalLink className="w-3 h-3" /> Open
                            </a>
                         </div>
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