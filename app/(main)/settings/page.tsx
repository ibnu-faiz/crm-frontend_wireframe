"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card"; // CardHeader/Title dihapus biar lebih clean sesuai style dashboard
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Save, Mail } from "lucide-react";

export default function SettingsPage() {
  // State khusus untuk Email Preferences
  const [emailPrefs, setEmailPrefs] = useState({
    emailOnAssign: true,    // Kirim email kalau ditugaskan lead
    emailOnDealWon: true,   // Kirim email kalau deal berhasil (WON)
    emailOnInvoice: false,  // Kirim email kalau ada invoice baru
    marketingEmails: false, // Kirim email newsletter/update sistem
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = (key: keyof typeof emailPrefs) => {
    setEmailPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    // Simulasi API call ke backend untuk update user preferences
    setTimeout(() => {
      setIsLoading(false);
      toast.success("Preferensi email berhasil disimpan!");
    }, 800);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto pb-20 bg-gray-50 min-h-screen">
      
      {/* HEADER (Sesuai format Dashboard/Profile) */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500">Manage system configurations and email preferences</p>
      </div>

      <div className="space-y-6">
        {/* Email Notification Section */}
        <Card className="border-gray-200 shadow-sm bg-white">
          <CardContent className="p-6 space-y-6">
            
            <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-2">
                <Mail className="w-5 h-5 text-gray-500" />
                <h3 className="font-semibold text-gray-900">Email Notifications</h3>
            </div>

            {/* List Toggles */}
            <div className="grid gap-6">
                {/* Item 1 */}
                <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label className="text-base text-gray-900">Assignment Alerts</Label>
                        <p className="text-sm text-gray-500">
                            Terima email instan saat Admin menugaskan Lead baru kepada Anda.
                        </p>
                    </div>
                    <Switch 
                        checked={emailPrefs.emailOnAssign}
                        onCheckedChange={() => handleToggle("emailOnAssign")}
                    />
                </div>

                {/* Item 2 */}
                <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label className="text-base text-gray-900">Deal Status Updates</Label>
                        <p className="text-sm text-gray-500">
                            Kirim email ringkasan saat status deal berubah menjadi WON/LOST.
                        </p>
                    </div>
                    <Switch 
                        checked={emailPrefs.emailOnDealWon}
                        onCheckedChange={() => handleToggle("emailOnDealWon")}
                    />
                </div>

                {/* Item 3 */}
                <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label className="text-base text-gray-900">Invoice & Billing</Label>
                        <p className="text-sm text-gray-500">
                            Salinan invoice akan dikirim ke email Anda saat dibuat.
                        </p>
                    </div>
                    <Switch 
                        checked={emailPrefs.emailOnInvoice}
                        onCheckedChange={() => handleToggle("emailOnInvoice")}
                    />
                </div>
            </div>

            {/* Save Button Area */}
            <div className="pt-6 flex justify-end">
                <Button 
                    onClick={handleSave} 
                    disabled={isLoading} 
                    className="bg-gray-900 hover:bg-gray-800 text-white"
                >
                    {isLoading ? "Saving..." : (
                        <>
                            <Save className="w-4 h-4 mr-2" /> Save Changes
                        </>
                    )}
                </Button>
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}