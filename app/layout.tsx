// src/app/layout.tsx
import type { Metadata } from "next";
import { Poppins } from "next/font/google"; 
import "./globals.css";
import AuthProvider from "@/components/providers/AuthProvider";
import AuthGuard from "@/components/auth/AuthGuard"; 

const poppins = Poppins({ 
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: 'swap',
});

export const metadata: Metadata = {
  title: "CRM CMLABS",
  description: "Web application for managing customer relationships.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body 
        className={`
          ${poppins.className} 
          min-h-screen w-full
          bg-brand-gradient dark:bg-brand-gradient-dark
          bg-no-repeat bg-cover bg-fixed
        `}
        suppressHydrationWarning={true}
      >
        <AuthProvider>
          <AuthGuard>
            {children}
          </AuthGuard>
        </AuthProvider>
      </body>
    </html>
  );
}