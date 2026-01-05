"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Search, Loader2, X, Briefcase, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

// Ambil URL Backend dari env
const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Tipe Data Hasil Search (Sesuai Controller Express)
interface SearchResult {
  team: { id: string; name: string; role: string; avatar?: string }[];
  leads: { id: string; title: string; company: string; status: string }[];
}

export default function GlobalSearch() {
  const router = useRouter();
  const pathname = usePathname();   
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery("");       // Kosongkan teks
    setIsOpen(false);   // Tutup dropdown
    setResults(null);   // Kosongkan hasil
  }, [pathname]);

  // 1. Debounce Logic & Fetching
  useEffect(() => {
    // Timer untuk menunggu user selesai mengetik (300ms)
    const timer = setTimeout(async () => {
      if (query.length >= 2) {
        setIsLoading(true);
        setIsOpen(true);
        try {
          // Ambil Token dari LocalStorage (Karena backend pakai authenticateToken)
          const token = localStorage.getItem("token");

          const res = await fetch(`${API_URL}/global-search?q=${query}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (res.ok) {
            const data = await res.json();
            setResults(data);
          }
        } catch (err) {
          console.error("Search error:", err);
        } finally {
          setIsLoading(false);
        }
      } else {
        setResults(null);
        setIsOpen(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // 2. Close dropdown saat klik di luar
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 3. Handle Navigasi
  const handleSelect = (path: string) => {
    router.push(path);
    setIsOpen(false);
    setQuery(""); // Reset search bar
  };

  return (
    <div ref={containerRef} className="relative w-40 md:w-64 transition-all z-[50]">
      {/* INPUT FIELD */}
      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
      <Input
        type="text"
        placeholder="Search..."
        className="pl-9 pr-8 bg-gray-50 border-gray-200 h-9 text-sm rounded-full focus-visible:ring-1 focus-visible:ring-gray-400 focus-visible:bg-white transition-all"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => {
          if (query.length >= 2) setIsOpen(true);
        }}
      />

      {/* Loading Icon / Clear Icon */}
      {isLoading ? (
        <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 animate-spin" />
      ) : query.length > 0 ? (
        <button
          onClick={() => {
            setQuery("");
            setIsOpen(false);
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <X className="w-3 h-3" />
        </button>
      ) : null}

      {/* DROPDOWN HASIL SEARCH */}
      {isOpen && results && (
        <div className="absolute top-full mt-2 left-0 w-80 md:w-96 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden animate-in fade-in-0 zoom-in-95 duration-100 z-[9999]">
          {/* EMPTY STATE */}
          {results.team.length === 0 &&
            results.leads.length === 0 &&
            !isLoading && (
              <div className="p-4 text-center text-sm text-gray-500">
                No results found for "{query}"
              </div>
            )}

          <div className="max-h-[70vh] overflow-y-auto">
            {/* GROUP: TEAM */}
            {results.team.length > 0 && (
              <div className="p-2">
                <h3 className="text-xs font-semibold text-gray-500 px-2 mb-1 uppercase tracking-wider">
                  Team Members
                </h3>
                {results.team.map((member) => (
                  <button
                    key={member.id}
                    onClick={() => handleSelect(`/team/${member.id}`)}
                    className="w-full flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg text-left transition-colors group"
                  >
                    <Avatar className="w-8 h-8">
                      {/* Tampilkan inisial jika tidak ada gambar */}
                      <AvatarFallback className="bg-blue-100 text-blue-700 text-xs font-bold">
                        {member.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 group-hover:text-blue-600 truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {member.role}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* DIVIDER (Jika ada hasil di kedua kategori) */}
            {results.team.length > 0 && results.leads.length > 0 && (
              <div className="h-px bg-gray-100 mx-2" />
            )}

            {/* GROUP: LEADS */}
            {results.leads.length > 0 && (
              <div className="p-2">
                <h3 className="text-xs font-semibold text-gray-500 px-2 mb-1 mt-1 uppercase tracking-wider">
                  Leads
                </h3>
                {results.leads.map((lead) => (
                  <button
                    key={lead.id}
                    // Sesuaikan URL ini dengan halaman detail lead kamu
                    onClick={() => handleSelect(`/leads/${lead.id}`)}
                    className="w-full flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg text-left transition-colors group"
                  >
                    <div className="w-8 h-8 flex items-center justify-center bg-orange-100 text-orange-600 rounded-full">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 group-hover:text-blue-600 truncate">
                        {lead.title}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {lead.company}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="text-[10px] h-5 px-1.5 text-gray-500 border-gray-200"
                    >
                      {lead.status}
                    </Badge>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
