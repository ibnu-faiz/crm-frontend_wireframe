"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2 } from "lucide-react";
import { TrashIcon } from '@heroicons/react/24/solid';

interface DeleteAvatarDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isLoading: boolean; // Menggunakan nama prop yang sesuai dengan parent
}

export default function DeleteAvatarDialog({
  open,
  onOpenChange,
  onConfirm,
  isLoading,
}: DeleteAvatarDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md w-[90%] rounded-lg">
        <AlertDialogHeader className="flex flex-col items-center">
          {/* ICON SAMPAH MERAH BESAR */}
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <TrashIcon className="w-8 h-8 text-red-600" />
          </div>

          <AlertDialogTitle className="text-center text-xl">
            Delete Profile Photo?
          </AlertDialogTitle>

          <AlertDialogDescription className="text-center text-gray-500">
            Are you sure you want to delete your profile photo? This action cannot be undone and will restore the default avatar.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {/* FOOTER BUTTONS (SEJAJAR) */}
        <AlertDialogFooter className="flex flex-row gap-3 w-full sm:justify-center mt-4">
          <AlertDialogCancel
            disabled={isLoading}
            className="flex-1 mt-0 text-gray-700 border-gray-300 hover:bg-gray-50"
          >
            Cancel
          </AlertDialogCancel>

          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault(); // Mencegah modal tertutup otomatis saat loading
              onConfirm();
            }}
            disabled={isLoading}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white border-none"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              "Confirm"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}