"use client";

import { useState, useRef, useEffect } from "react";
import { X, Send, Bot, Loader2 } from "lucide-react";
import { SparklesIcon } from "@heroicons/react/24/solid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";

interface Message {
  id: number;
  role: "user" | "ai";
  text: string;
}

interface AIChatWidgetProps {
  isOpen: boolean;
  onClose: () => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function AIChatWidget({ isOpen, onClose }: AIChatWidgetProps) {
  const [messages, setMessages] = useState<Message[]>(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("chat_history");
      if (saved) {
        return JSON.parse(saved);
      }
    }
    // Default kalau tidak ada history
    return [
      {
        id: 1,
        role: "ai",
        text: "Hello! I am your CRM Assistant. Ask me anything about your leads or team.",
      },
    ];
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("User");

  useEffect(() => {
    // Cek apakah kode jalan di browser
    if (typeof window !== "undefined") {
      try {
        // Ambil data 'user' dari sessionStorage (Sesuai request kamu sebelumnya)
        // Pastikan saat LOGIN kamu sudah melakukan: sessionStorage.setItem("user", JSON.stringify(userData));
        const storedUser = sessionStorage.getItem("user");

        if (storedUser) {
          const userObj = JSON.parse(storedUser);

          // Pasang Nama (Jika ada, kalau null tetap "User")
          if (userObj.name) setUserName(userObj.name);

          // Pasang Avatar (Jika ada)
          if (userObj.avatar) setUserAvatar(userObj.avatar);
        }
      } catch (e) {
        console.error("Gagal memuat profil user:", e);
      }
    }
  }, []);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      // Set posisi scroll ke paling ujung tinggi elemen (scrollHeight)
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    // 1. Coba scroll langsung
    scrollToBottom();

    // 2. Trik "WhatsApp": Kasih delay sedikit (100ms)
    // Gunanya: Nunggu animasi widget "pop-up" selesai dulu, baru paksa scroll ke bawah lagi.
    // Tanpa ini, kadang pas baru dibuka dia nyangkut di atas.
    const timeoutId = setTimeout(() => {
      scrollToBottom();
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [messages, isOpen]);

  // 1. AMBIL DATA CRM (Konteks)
  // Pastikan URL API ini benar sesuai backend kamu
  const { data: leadsData } = useSWR<any>(`${API_URL}/leads`, fetcher, {
    refreshInterval: 5000, // Refresh data setiap 5 detik
    revalidateOnFocus: true, // Refresh pas user klik window
  });
  const { data: teamData } = useSWR<any>(`${API_URL}/team`, fetcher, {
    refreshInterval: 5000, // Refresh data setiap 5 detik
    revalidateOnFocus: true,
  });
  // Auto scroll ke bawah
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (messages.length > 0) {
      sessionStorage.setItem("chat_history", JSON.stringify(messages));
    }
  }, [messages]);

  // 2. FUNGSI CERDAS: UNWRAP DATA (Buka Bungkus Data)
  const getArrayFromData = (data: any): any[] => {
    if (!data) return [];

    // Kasus 1: Data langsung Array (Seperti Data Team kamu)
    if (Array.isArray(data)) return data;

    // Kasus 2: Data ada di properti 'leads' (Seperti Data Leads kamu)
    if (data.leads && Array.isArray(data.leads)) return data.leads;

    // Kasus 3: Data ada di properti 'data' (Format umum lain)
    if (data.data && Array.isArray(data.data)) return data.data;

    return [];
  };

  const formatStatus = (status: string) => {
    if (!status) return "Unknown";
    // 1. Ganti underscore (_) jadi spasi
    // 2. Ubah jadi huruf kecil semua dulu
    // 3. Ubah huruf pertama setiap kata jadi Besar
    return status
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  // 3. GENERATE CONTEXT STRING
  const generateContextString = () => {
    const leads = getArrayFromData(leadsData);
    const team = getArrayFromData(teamData);

    if (leads.length === 0 && team.length === 0) {
      return "Data CRM saat ini kosong.";
    }

    // --- FORMAT DATA LEADS ---
    const leadsList = leads
      .map((l: any, index: number) => {
        const title = l.title || "Tanpa Judul";
        const company = l.company || "Tanpa PT";

        // 👇 PANGGIL FUNGSI PERCANTIK STATUS DI SINI
        const rawStatus = l.status || "UNKNOWN";
        const cleanStatus = formatStatus(rawStatus); // Hasil: "Contact Made"

        // Format Uang
        const value = l.value
          ? `Rp ${Number(l.value).toLocaleString("id-ID")}`
          : "Rp 0";

        // Kita kirim versi status yang sudah bersih ke AI
        return `${index + 1}. Status: "${cleanStatus}" | Project: ${title} (${company}) | Nilai: ${value}`;
      })
      .join("\n");

    // --- FORMAT DATA TEAM ---
    const teamList = team
      .map((t: any) => {
        return `- ${t.name} (${t.role})`;
      })
      .join("\n");

    return `
      DATA REAL-TIME CRM:
      
      DAFTAR LEADS:
      ${leadsList}
      
      DAFTAR TIM:
      ${teamList}
    `;
  };

  const getFullImageUrl = (path: string | null | undefined) => {
    if (!path) return undefined;
    if (path.startsWith("http")) return path;
    // Gabungkan URL Backend + Path Gambar
    return `${process.env.NEXT_PUBLIC_API_URL}${path}`;
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    // 1. AMBIL TOKEN DARI SESSION STORAGE
    // Karena kamu bilang pindah ke sessionStorage, ambil dari sini
    const token =
      typeof window !== "undefined" ? sessionStorage.getItem("token") : null;

    if (!token) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: "ai",
          text: "⚠️ Akses Ditolak: Kamu harus login dulu.",
        },
      ]);
      return;
    }

    const userMessage = input;
    setInput("");

    // Tampilkan pesan user di layar
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), role: "user", text: userMessage },
    ]);
    setLoading(true);

    try {
      // 2. SIAPKAN DATA KONTEKS (Biar AI Pintar)
      // Kita "bungkus" data CRM + Pertanyaan User jadi satu paket
      const contextData = generateContextString();

      const combinedMessage = `
      [DATA CRM]:
      ${contextData}

      [PERTANYAAN USER]:
      ${userMessage}
      
      Tolong jawab pertanyaan user berdasarkan data CRM di atas.
      `;

      // 3. KIRIM KE BACKEND KAMU SENDIRI (Bukan ke Groq)
      // Sesuaikan URL ini dengan route di backend kamu (misal: /api/chat atau /api/ai/chat)
      const res = await fetch(`${API_URL}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // <-- Kirim Token di sini
        },
        // Backend kamu minta body: { message: "..." }
        body: JSON.stringify({
          message: combinedMessage,
        }),
      });

      if (!res.ok) {
        throw new Error(`Gagal menghubungi server (${res.status})`);
      }

      const data = await res.json();

      // Ambil balasan dari backend (controller kamu return { reply: text })
      const aiReply = data.reply || "Maaf, tidak ada respon.";

      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "ai", text: aiReply },
      ]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "ai",
          text: "⚠️ Maaf, AI sedang sibuk atau terjadi kesalahan jaringan.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 w-[350px] md:w-[400px] shadow-2xl animate-in slide-in-from-bottom-10 fade-in duration-300">
      <Card className="flex flex-col h-[500px] border-none bg-white overflow-hidden shadow-2xl rounded-2xl p-0">
        {/* Header - Brand Color */}
        <div className="bg-[#5A4FB5] text-white p-4 flex justify-between items-center relative overflow-hidden shrink-0">
          {/* Hiasan Background Header */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl pointer-events-none"></div>

          <div className="flex items-center gap-3 relative z-10">
            <div className="relative">
              {/* Sparkles tetap kuning agar kontras dan terlihat "Magical" */}
              <SparklesIcon className="w-6 h-6 text-yellow-300 animate-pulse" />
              <div className="absolute inset-0 bg-yellow-300 blur-lg opacity-40 animate-pulse"></div>
            </div>
            <div>
              <h3 className="font-bold text-lg tracking-tight">AI Assistant</h3>
              <p className="text-[10px] text-white/80 font-medium">
                Powered by CRM Intelligence
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white hover:bg-white/20 rounded-full p-1.5 transition-all duration-200 relative z-10 hover:rotate-90 transform"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Area */}
        {/* Tambahkan 'custom-scrollbar' agar scrollbar-nya ungu tipis */}
        <div
          className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50 custom-scrollbar"
          ref={scrollRef}
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${
                msg.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              {/* Avatar Box */}
              <Avatar
                className={`w-8 h-8 shadow-sm flex-shrink-0 ${
                  msg.role === "ai" ? "ring-1 ring-[#5A4FB5]/20" : ""
                }`}
              >
                {msg.role === "ai" ? (
                  /* LOGIC AI */
                  <AvatarFallback className="bg-white text-[#5A4FB5] flex items-center justify-center">
                    <Bot className="w-5 h-5" />
                  </AvatarFallback>
                ) : (
                  /* LOGIC USER */
                  <>
                    <AvatarImage
                      src={userAvatar ? getFullImageUrl(userAvatar) : undefined}
                      className="object-cover"
                    />
                    <AvatarFallback
                      variant="brandSoft" // Style Brand
                      name={userName} // Inisial dari State userName
                      className="text-xs font-bold"
                    />
                  </>
                )}
              </Avatar>
              {/* Message Bubble */}
              <div
                className={`p-3 rounded-2xl text-sm max-w-[80%] leading-relaxed shadow-sm ${
                  msg.role === "user"
                    ? "bg-[#5A4FB5] text-white rounded-tr-none" // User: Brand Color
                    : "bg-white text-gray-700 border border-gray-100 rounded-tl-none" // Bot: White
                }`}
              >
                {msg.text.split("\n").map((line, i) => (
                  <span key={i}>
                    {line}
                    <br />
                  </span>
                ))}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 animate-pulse">
              <div className="w-8 h-8 rounded-full bg-white text-[#5A4FB5] ring-1 ring-[#5A4FB5]/20 flex items-center justify-center shadow-sm">
                <Bot className="w-5 h-5" />
              </div>
              <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-[#5A4FB5] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 bg-[#5A4FB5] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 bg-[#5A4FB5] rounded-full animate-bounce"></span>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-3 border-t border-gray-100 bg-white shrink-0">
          <form onSubmit={handleSend} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about leads..."
              // Focus ring warna Brand
              className="flex-1 border-gray-200 focus-visible:ring-[#5A4FB5] focus-visible:border-[#5A4FB5] bg-gray-50 focus:bg-white transition-all"
              disabled={loading}
            />
            <Button
              type="submit"
              size="icon"
              // Tombol Send warna Brand
              className="bg-[#5A4FB5] hover:bg-[#483D96] shrink-0 text-white shadow-md shadow-[#5A4FB5]/20 transition-all"
              disabled={loading || !input.trim()}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
