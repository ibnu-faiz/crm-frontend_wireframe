// components/leads/DeleteActivityModal.tsx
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

interface ConfirmDeleteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  loading: boolean;
  title?: string;
  description?: string;
}

export function DeleteActivityModal({
  open,
  onOpenChange,
  onConfirm,
  loading,
  title = "Are you sure?",
  description = "This action cannot be undone. This will permanently delete the item.",
}: ConfirmDeleteModalProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader className="flex flex-col items-center">
          {/* ICON SAMPAH MERAH */}
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <TrashIcon className="w-8 h-8 text-red-600" />
          </div>

          <AlertDialogTitle className="text-center text-xl">
            {title}
          </AlertDialogTitle>
          
          <AlertDialogDescription className="text-center">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {/* FOOTER BUTTONS */}
        <AlertDialogFooter className="flex-row gap-2 sm:gap-2 w-full">
          <AlertDialogCancel 
            disabled={loading} 
            className="flex-1 mt-0" // mt-0 penting agar tidak ada margin atas default di mobile
          >
            Cancel
          </AlertDialogCancel>
          
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault(); // Mencegah modal auto-close biar loading jalan dulu
              onConfirm();
            }}
            disabled={loading}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white"
          >
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Confirm
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}