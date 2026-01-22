"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Search, Loader2, X, Briefcase } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

// Ambil URL Backend dari env
const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Tipe Data Hasil Search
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
  const [isFocused, setIsFocused] = useState(false);

  // Helper boolean untuk cek status aktif
  const isActive = isFocused || query.length > 0;

  useEffect(() => {
    setQuery("");
    setIsOpen(false);
    setResults(null);
  }, [pathname]);

  // 1. Debounce Logic & Fetching (Tidak Berubah)
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length >= 2) {
        setIsLoading(true);
        setIsOpen(true);
        try {
          const token = sessionStorage.getItem("token");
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

  // 2. Close dropdown saat klik di luar (Tidak Berubah)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setIsFocused(false); // Pastikan focus hilang saat klik luar
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 3. Handle Navigasi (Tidak Berubah)
  const handleSelect = (path: string) => {
    router.push(path);
    setIsOpen(false);
    setQuery("");
  };

  return (
    <div
      ref={containerRef}
      className="relative w-40 md:w-64 transition-all z-[50]"
    >
      {/* LOGIKA ICON "YOUTUBE STYLE":
        Hanya render icon jika sedang aktif (fokus atau ada isi)
      */}
      {/* LOGIKA ICON "YOUTUBE STYLE": 
          Hanya muncul jika aktif. Warna tetap UNGU.
      */}
      {isActive && (
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#CAA9FF] stroke-[2.5] animate-in fade-in duration-200" />
      )}

      <Input
        type="text"
        placeholder="Search"
        className={`pr-8 h-9 text-sm rounded-full transition-all duration-200 outline-none focus-visible:ring-0 
          ${
            isActive
              ? "pl-9 bg-white border-2 !border-[#CAA9FF] placeholder:text-gray-400 text-gray-900"
              : "pl-4 bg-[#5A4FB5]/5 border border-[#5A4FB5]/20 backdrop-blur-md placeholder:text-gray-400 text-gray-900"
          }
        `}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => {
          setIsFocused(true);
          if (query.length >= 2) setIsOpen(true);
        }}
        onBlur={() => {
          setTimeout(() => setIsFocused(false), 100);
        }}
      />

      {/* Loading Icon / Clear Icon (Tidak Berubah) */}
      {isLoading ? (
        <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-[#5A4FB5] animate-spin" />
      ) : query.length > 0 ? (
        <button
          onClick={() => {
            setQuery("");
            setIsOpen(false);
            // Tetap fokus agar style tidak kembali pudar setelah clear
            setIsFocused(true);
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A4FB5]/60 hover:text-[#5A4FB5]"
        >
          <X className="w-3 h-3" />
        </button>
      ) : null}

      {/* DROPDOWN HASIL SEARCH (Tidak Ada Perubahan di bagian ini) */}
      {isOpen && results && (
        <div className="absolute top-full mt-2 left-0 w-80 md:w-96 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden animate-in fade-in-0 zoom-in-95 duration-100 z-[9999]">
          {results.team.length === 0 &&
            results.leads.length === 0 &&
            !isLoading && (
              <div className="p-4 text-center text-sm text-gray-500">
                No results found for "{query}"
              </div>
            )}

          <div className="max-h-[70vh] overflow-y-auto">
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
                    <Avatar className="w-8 h-8 border border-[#5A4FB5]/20 shadow-sm">
                      <AvatarImage src={member.avatar || undefined} />
                      <AvatarFallback
                        variant="brandSoft"
                        className="text-xs font-bold"
                        name={member.name}
                      />
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 group-hover:text-[#5A4FB5] truncate">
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

            {results.team.length > 0 && results.leads.length > 0 && (
              <div className="h-px bg-gray-100 mx-2" />
            )}

            {results.leads.length > 0 && (
              <div className="p-2">
                <h3 className="text-xs font-semibold text-gray-500 px-2 mb-1 mt-1 uppercase tracking-wider">
                  Leads
                </h3>
                {results.leads.map((lead) => (
                  <button
                    key={lead.id}
                    onClick={() => handleSelect(`/leads/${lead.id}`)}
                    className="w-full flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg text-left transition-colors group"
                  >
                    <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[#5A4FB5]/10 text-[#5A4FB5] border border-[#5A4FB5]/20 shadow-sm">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 group-hover:text-[#5A4FB5] truncate">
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
