'use client';

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { DocumentIcon, DocumentCurrencyDollarIcon, PhoneIcon, EnvelopeIcon, VideoCameraIcon } from '@heroicons/react/24/solid';

interface AddActivityTimelineModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Fungsi untuk membuka modal lain
  onOpenNote: () => void;
  onOpenMeeting: () => void;
  onOpenCall: () => void;
  onOpenEmail: () => void;
  onOpenInvoice: () => void;
}

export default function AddActivityTimelineModal({
  open,
  onOpenChange,
  onOpenNote,
  onOpenMeeting,
  onOpenCall,
  onOpenEmail,
  onOpenInvoice,
}: AddActivityTimelineModalProps) {

  // Helper untuk memilih aksi: Tutup modal ini dulu, baru buka modal target
  const handleSelect = (openTargetModal: () => void) => {
    onOpenChange(false); // Tutup menu pilihan
    // Beri sedikit jeda agar transisi modal mulus (opsional, tapi disarankan)
    setTimeout(() => {
      openTargetModal();
    }, 150);
  };

 return (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-lg p-0 overflow-hidden border-0 shadow-2xl bg-white rounded-2xl">
      
      {/* HEADER */}
      <div className="bg-gray-50/50 p-6 border-b border-gray-100 text-center">
        <DialogTitle className="text-xl font-bold text-gray-900">
          Create New Activity
        </DialogTitle>
        <p className="text-sm text-gray-500 mt-1">
          Select an activity type to proceed.
        </p>
      </div>

      <div className="p-6 bg-white">
        {/* GRID LAYOUT */}
        <div className="grid grid-cols-6 gap-4">
          
          {/* --- BARIS 1: KOMUNIKASI (3 Item) --- */}
          
          {/* 1. Meeting */}
          <Button
            variant="brandInverse"
            onClick={() => handleSelect(onOpenMeeting)}
            className="col-span-2 h-32 flex flex-col items-center justify-center gap-3 rounded-2xl shadow-sm hover:shadow-md transition-all"
          >
            <VideoCameraIcon className="w-8 h-8" />
            <span className="text-sm font-bold">Meeting</span>
          </Button>

          {/* 2. Call */}
          <Button
            variant="brandInverse"
            onClick={() => handleSelect(onOpenCall)}
            className="col-span-2 h-32 flex flex-col items-center justify-center gap-3 rounded-2xl shadow-sm hover:shadow-md transition-all"
          >
            <PhoneIcon className="w-8 h-8" />
            <span className="text-sm font-bold">Call</span>
          </Button>

          {/* 3. Email */}
          <Button
            variant="brandInverse"
            onClick={() => handleSelect(onOpenEmail)}
            className="col-span-2 h-32 flex flex-col items-center justify-center gap-3 rounded-2xl shadow-sm hover:shadow-md transition-all"
          >
            <EnvelopeIcon className="w-8 h-8" />
            <span className="text-sm font-bold">Email</span>
          </Button>


          {/* --- BARIS 2: ADMINISTRASI (2 Item Lebih Lebar) --- */}

          {/* 4. Note */}
          <Button
            variant="brandInverse"
            onClick={() => handleSelect(onOpenNote)}
            className="col-span-3 h-24 flex flex-row items-center justify-start gap-4 px-6 rounded-2xl shadow-sm hover:shadow-md transition-all"
          >
            <div className="p-2 rounded-lg bg-white/20">
              <DocumentIcon className="w-6 h-6" />
            </div>
            <div className="flex flex-col items-start">
              <span className="font-bold">Add Note</span>
              <span className="text-[10px] opacity-80 font-normal">Quick details</span>
            </div>
          </Button>

          {/* 5. Invoice */}
          <Button
            variant="brandInverse"
            onClick={() => handleSelect(onOpenInvoice)}
            className="col-span-3 h-24 flex flex-row items-center justify-start gap-4 px-6 rounded-2xl shadow-sm hover:shadow-md transition-all"
          >
            <div className="p-2 rounded-lg bg-white/20">
              <DocumentCurrencyDollarIcon className="w-6 h-6" />
            </div>
            <div className="flex flex-col items-start">
              <span className="font-bold">Invoice</span>
              <span className="text-[10px] opacity-80 font-normal">Create bill</span>
            </div>
          </Button>

        </div>
      </div>
      
      {/* FOOTER: Cancel Button */}
      <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-center">
        <Button 
          variant="brand" 
          onClick={() => onOpenChange(false)}
          className="w-full sm:w-auto rounded-full"
        >
          Cancel
        </Button>
      </div>

    </DialogContent>
  </Dialog>
);
}