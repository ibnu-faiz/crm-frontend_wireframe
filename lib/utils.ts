import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getFullImageUrl = (path: string | null | undefined) => {
  if (!path) return undefined;

  // 1. Paksa jadi string & buang spasi kiri-kanan
  let targetPath = String(path).trim();

  // 2. Buang tanda kutip (" atau ') jika tidak sengaja tersimpan di database
  targetPath = targetPath.replace(/['"]/g, "");

  // 3. Cek apakah URL Absolute (Cloudinary / Google / Blob)
  // Kita pakai Regex biar lebih pintar mendeteksi http/https di awal
  if (/^(http|https|blob):/.test(targetPath)) {
    return targetPath;
  }

  // 4. Jika Localhost (File Lama), pastikan ada slash di depan
  const cleanPath = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
  
  return `${process.env.NEXT_PUBLIC_API_URL}${cleanPath}`;
};