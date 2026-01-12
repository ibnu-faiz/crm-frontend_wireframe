// src/app/layout.tsx
import type { Metadata } from "next";
import { Poppins } from "next/font/google"; // Pastikan import Poppins
import "./globals.css";
import AuthProvider from "@/components/providers/AuthProvider";

const poppins = Poppins({ 
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: 'swap',
});

export const metadata: Metadata = {
  title: "CRM CMLABS",
  description: "App Description",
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
          
          /* 👇 PASANG GRADIENT DISINI */
          bg-brand-gradient dark:bg-brand-gradient-dark
          
          /* Agar gambar tidak berulang dan diam saat scroll */
          bg-no-repeat bg-cover bg-fixed
        `}
        suppressHydrationWarning={true}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}