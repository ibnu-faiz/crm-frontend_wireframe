import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Mail, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Metadata } from "next"; 

export const metadata: Metadata = {
  title: "Help Center | CRM CMLABS",
  description: "Find answers to common questions and contact support.",
};

export default function HelpPage() {
  return (
    <div className="p-6 max-w-7xl mx-auto pb-20 min-h-screen">
      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Help Center</h1>
        <p className="text-sm text-gray-500">
          Find answers to common questions and contact support
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Left Column: FAQ (Lebar 2 kolom) */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-gray-200 shadow-sm bg-white">
            <CardContent className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Frequently Asked Questions
              </h3>
              <Accordion type="single" collapsible className="w-full">
                {/* FAQ 1: Profile Picture */}
                <AccordionItem value="faq-1" className="border-b-gray-100">
                  <AccordionTrigger className="text-gray-900 hover:no-underline hover:text-[#5A4FB5] text-left">
                    How do I change my profile picture?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600">
                    Go to your{" "}
                    <Link
                      href="/profile"
                      className="text-[#5A4FB5] font-medium hover:underline"
                    >
                      Profile page
                    </Link>
                    , hover over your current avatar, click the{" "}
                    <strong>Pencil icon</strong>, and upload a new image. Please
                    ensure the file size is under 2MB.
                  </AccordionContent>
                </AccordionItem>

                {/* FAQ 2: Notifications (UPDATED ke Profile) */}
                <AccordionItem value="faq-2" className="border-b-gray-100">
                  <AccordionTrigger className="text-gray-900 hover:no-underline hover:text-[#5A4FB5] text-left">
                    I am not receiving notifications
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600">
                    Notification preferences are located in your Profile. Go to{" "}
                    <Link
                      href="/profile?tab=notification"
                      className="text-[#5A4FB5] font-medium hover:underline"
                    >
                      Profile &gt; Notification
                    </Link>{" "}
                    tab and ensure the toggle alerts is turned on.
                  </AccordionContent>
                </AccordionItem>

                {/* FAQ 3: Change Password (NEW) */}
                <AccordionItem value="faq-3" className="border-b-gray-100">
                  <AccordionTrigger className="text-gray-900 hover:no-underline hover:text-[#5A4FB5] text-left">
                    How can I change my password?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600">
                    To update your password, visit the{" "}
                    <Link
                      href="/profile?tab=account"
                      className="text-[#5A4FB5] font-medium hover:underline"
                    >
                      Account tab
                    </Link>{" "}
                    in your Profile. You will need to enter your current
                    password to verify the change.
                  </AccordionContent>
                </AccordionItem>

                {/* FAQ 4: Edit Permissions (NEW) */}
                <AccordionItem value="faq-4" className="border-b-gray-100">
                  <AccordionTrigger className="text-gray-900 hover:no-underline hover:text-[#5A4FB5] text-left">
                    Why can't I edit or update a Lead?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600">
                    Edit access is restricted based on team assignment.
                    Generally, only the <strong>Lead Creator</strong>,{" "}
                    <strong>Assigned Team Members</strong>, or an{" "}
                    <strong>Admin</strong> can edit lead details.
                  </AccordionContent>
                </AccordionItem>

                {/* FAQ 5: Export Data (NEW) */}
                <AccordionItem value="faq-5" className="border-b-gray-100">
                  <AccordionTrigger className="text-gray-900 hover:no-underline hover:text-[#5A4FB5] text-left">
                    Can I export my leads data?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600">
                    Yes. Navigate to the Leads table and look for the{" "}
                    <strong>Report</strong> button in the top right corner. You
                    can download your data as a CSV or Excel file.
                  </AccordionContent>
                </AccordionItem>

                {/* FAQ 6: Delete Lead (Existing) */}
                <AccordionItem value="faq-6" className="border-b-0">
                  <AccordionTrigger className="text-gray-900 hover:no-underline hover:text-[#5A4FB5] text-left">
                    How can I delete a Lead?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600">
                    Currently, <strong>only Administrators</strong> have the
                    permission to delete leads permanently. If you need to
                    remove a record, please contact your workspace Admin.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Contact Cards (Lebar 1 kolom) */}
        <div className="space-y-3">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 mb-4">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-900">Email Support</h3>
            <p className="text-sm text-gray-500 mb-3">
              Response within 24 hours
            </p>
            <a
              href="mailto:support@crm-app.com"
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              support@crmcmlabs.com
            </a>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center text-green-600 mb-4">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-900">Live Chat</h3>
            <p className="text-sm text-gray-500 mb-3">
              Mon - Fri, 09:00 - 17:00
            </p>
            <button className="text-sm font-medium text-green-700 hover:text-green-800">
              Start Chat &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
