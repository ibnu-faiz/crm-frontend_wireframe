// src/components/providers/AuthProvider.tsx
'use client'; // 👈 Wajib pakai ini karena OAuth butuh browser API

import { GoogleOAuthProvider } from '@react-oauth/google';

export default function AuthProvider({ 
  children 
}: { 
  children: React.ReactNode 
}) {
  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!}>
      {children}
    </GoogleOAuthProvider>
  );
}