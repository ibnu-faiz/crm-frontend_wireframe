import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Mail, MessageCircle } from "lucide-react";
import Link from "next/link";

export default function HelpPage() {
  return (
    <div className="p-6 max-w-7xl mx-auto pb-20 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Help Center</h1>
        <p className="text-sm text-gray-500">
          Find answers to common questions and contact support
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: FAQ (Lebar 2 kolom) */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-gray-200 shadow-sm bg-white">
            <CardContent className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Frequently Asked Questions
              </h3>
              <Accordion type="single" collapsible className="w-full">
                {/* FAQ 1 */}
                <AccordionItem value="faq-1" className="border-b-gray-100">
                  <AccordionTrigger className="text-gray-900 hover:no-underline hover:text-blue-600 text-left">
                    How do I change my profile picture?
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600">
                    Go to your{" "}
                    <Link
                      href="/profile"
                      className="text-blue-600 font-medium hover:underline"
                    >
                      Profile page
                    </Link>
                    , hover over your current avatar, click the{" "}
                    <strong>Pencil icon</strong>, and upload a new image. Please
                    ensure the file size is under 2MB.
                  </AccordionContent>
                </AccordionItem>

                {/* FAQ 2 */}
                <AccordionItem value="faq-2" className="border-b-gray-100">
                  <AccordionTrigger className="text-gray-900 hover:no-underline hover:text-blue-600 text-left">
                    I am not receiving email notifications
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600">
                    Email alerts are managed separately. Please visit the{" "}
                    <Link
                      href="/settings"
                      className="text-blue-600 font-medium hover:underline"
                    >
                      Settings page
                    </Link>{" "}
                    and ensure the "Email Notifications" toggles for your
                    desired activities are enabled.
                  </AccordionContent>
                </AccordionItem>

                {/* FAQ 3 (RALAT: Admin Only) */}
                <AccordionItem value="faq-3" className="border-b-0">
                  <AccordionTrigger className="text-gray-900 hover:no-underline hover:text-blue-600 text-left">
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
        <div className="space-y-4">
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
              support@crm-app.com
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
