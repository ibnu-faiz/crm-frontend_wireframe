// src/components/auth/AuthGuard.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import UniversalSkeleton from "@/components/skeletons/UniversalSkeleton"; 

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    // 👇 GANTI DISINI: Ambil dari sessionStorage
    // Agar saat browser diclose, token hilang (user logout)
    const token = sessionStorage.getItem("token");

    // Daftar halaman yang BOLEH diakses tanpa login
    const publicPaths = ["/login", "/register", "/forgot-password"];
    const isPublicPath = publicPaths.includes(pathname);

    if (!token && !isPublicPath) {
      // Kasus A: Gak punya token, mau masuk dalam -> TENDANG KE LOGIN
      router.push("/login");
    } else if (token && isPublicPath) {
      // Kasus B: Punya token, mau ke halaman Login -> TENDANG KE DASHBOARD
      router.push("/dashboard"); // Atau "/"
    } else {
      // Kasus C: Aman -> Izinkan render
      setIsAuthorized(true);
    }
  }, [router, pathname]);

  // Tampilkan Skeleton saat sedang mengecek
  if (!isAuthorized) {
    return <UniversalSkeleton />;
  }

  return <>{children}</>;
}