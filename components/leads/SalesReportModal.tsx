import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  Calendar,
  Download,
} from "lucide-react";
import { DocumentTextIcon } from "@heroicons/react/24/solid";
import axios from "axios";
import * as XLSX from "xlsx-js-style";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Helper Format Rupiah
const formatIDR = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);

export default function SalesReportModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);

  // Filter State
  const [viewType, setViewType] = useState<"MONTHLY" | "QUARTERLY">("MONTHLY");
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [month, setMonth] = useState((new Date().getMonth() + 1).toString());
  const [quarter, setQuarter] = useState("1");

  // --- FUNGSI 1: FETCH DATA (DENGAN FIX AUTH 401) ---
  const fetchReport = async () => {
    setLoading(true);
    try {
      // AMBIL TOKEN DARI LOCAL STORAGE (Sesuaikan dengan cara Anda menyimpan token login)
      const token = localStorage.getItem("token"); // Atau "accessToken" / cookie

      const response = await axios.post(
        `${API_URL}/reports/sales`,
        {
          viewType,
          year: parseInt(year),
          month: parseInt(month),
          quarter: parseInt(quarter),
        },
        {
          // PENTING: HEADER AUTHENTICATION AGAR TIDAK 401
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setData(response.data.data);
        setSummary(response.data.summary);
      }
    } catch (error: any) {
      console.error("Failed to fetch report", error);
      if (error.response?.status === 401) {
        alert("Sesi habis atau Anda belum login. Silakan login ulang.");
      }
    } finally {
      setLoading(false);
    }
  };

 // --- FUNGSI EXPORT EXCEL FINAL ---
  const handleExportExcel = () => {
    if (data.length === 0) return;

    // ---------------------------------------------------------
    // 1. SIAPKAN DATA & HITUNG TOTAL
    // ---------------------------------------------------------
    let sumOngoing = 0;
    let sumWon = 0;
    let sumLost = 0;
    let grandTotal = 0; // Total dari semuanya

    const tableRows = data.map((item) => {
      let valOngoing = 0;
      let valWon = 0;
      let valLost = 0;
      const statusLower = item.status ? item.status.toLowerCase() : "";

      // Split Value Logic
      if (statusLower === 'won') {
        valWon = item.value;
        sumWon += item.value;
      } else if (statusLower === 'lost') {
        valLost = item.value;
        sumLost += item.value;
      } else {
        valOngoing = item.value;
        sumOngoing += item.value;
      }

      // Hitung Grand Total
      grandTotal += item.value;

      return [
        item.no,                // 0
        item.title,             // 1
        item.company,           // 2
        item.contacts,          // 3
        item.phone,             // 4
        item.email,             // 5
        item.sourceOrigin,      // 6
        item.sourceChannel,     // 7
        item.createdAt,         // 8
        item.dueDate,           // 9
        item.wonLostAt,         // 10
        item.status,            // 11
        valOngoing,             // 12: Ongoing
        valWon,                 // 13: Won
        valLost,                // 14: Lost
        item.value              // 15: TOTAL PER BARIS (New)
      ];
    });

    // ---------------------------------------------------------
    // 2. HEADER & JUDUL
    // ---------------------------------------------------------
   const shortYear = year.slice(-2);
    
    // Array for English Quarter Ranges
    const quarterRanges = [
        "JANUARY - MARCH",      // Q1
        "APRIL - JUNE",         // Q2
        "JULY - SEPTEMBER",     // Q3
        "OCTOBER - DECEMBER"    // Q4
    ];

    let sheetNameStr = "";
    let periodTitle = "";

    if (viewType === "MONTHLY") {
        // Monthly Logic (English)
        // Example: Jan 26
        const monthShort = new Date(0, parseInt(month) - 1).toLocaleString("en-US", { month: "short" });
        // Example: JANUARY
        const monthLong = new Date(0, parseInt(month) - 1).toLocaleString("en-US", { month: "long" });
        
        sheetNameStr = `${monthShort} ${shortYear}`;
        // Result: REPORT PERIOD: JANUARY 2026
        periodTitle = `REPORT PERIOD: ${monthLong.toUpperCase()} ${year}`;
    } else {
        // Quarterly Logic (English)
        sheetNameStr = `Q${quarter} ${shortYear}`;
        
        // Get the range text based on quarter index (0-3)
        const rangeText = quarterRanges[parseInt(quarter) - 1];
        
        // Result: REPORT PERIOD: QUARTER 1 (JANUARY - MARCH) 2026
        periodTitle = `REPORT PERIOD: QUARTER ${quarter} (${rangeText}) ${year}`;
    }

    // Header Rows
    const rowTitle = ["CUSTOMER RELATIONSHIP MANAGEMENT (CRM) LEADS REPORT"];
    const rowPeriod = [periodTitle];
    const rowSpacer = [""];

    // Header Utama
    const headerRow1 = [
        "No", "Title", "Company", 
        "Contact Details", "", "", 
        "Source Info", "",         
        "Key Dates", "", "",       
        "Status", 
        "Valuation Breakdown (Rp)", "", "", // Merge 3 Kolom
        "Total Value"                       // Kolom Baru
    ];

    // Sub Header
    const headerRow2 = [
        "", "", "",                         
        "Name", "Phone", "Email",           
        "Origin", "Channel",                
        "Created", "Due", "Closing",        
        "",                                 
        "Ongoing", "Won", "Lost",           
        "All Status"                        // Sub dari Total Value
    ];

    // Footer Total
    const totalRow = [
        "", "", "", "", "", "", "", "", "", "", "", "GRAND TOTAL", 
        sumOngoing, sumWon, sumLost, grandTotal
    ];

    const wsData = [
        rowTitle, rowPeriod, rowSpacer,
        headerRow1, headerRow2,
        ...tableRows,
        totalRow
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(wsData);

    // ---------------------------------------------------------
    // 3. MERGING
    // ---------------------------------------------------------
    // Kita sesuaikan range merge karena ada tambahan 1 kolom (Total) -> Kolom P (Index 15)
    worksheet['!merges'] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 15 } }, // Judul (A-P)
        { s: { r: 1, c: 0 }, e: { r: 1, c: 15 } }, // Periode (A-P)

        // Header Vertikal
        { s: { r: 3, c: 0 }, e: { r: 4, c: 0 } }, // No
        { s: { r: 3, c: 1 }, e: { r: 4, c: 1 } }, // Title
        { s: { r: 3, c: 2 }, e: { r: 4, c: 2 } }, // Company
        { s: { r: 3, c: 11 }, e: { r: 4, c: 11 } }, // Status
        { s: { r: 3, c: 15 }, e: { r: 4, c: 15 } }, // Total Value (Kolom Baru)

        // Header Horizontal
        { s: { r: 3, c: 3 }, e: { r: 3, c: 5 } }, // Contact
        { s: { r: 3, c: 6 }, e: { r: 3, c: 7 } }, // Source
        { s: { r: 3, c: 8 }, e: { r: 3, c: 10 } }, // Dates
        { s: { r: 3, c: 12 }, e: { r: 3, c: 14 } }, // Valuation Breakdown (Ongoing, Won, Lost)

        // Footer "GRAND TOTAL" (Merge A-L)
        { s: { r: wsData.length - 1, c: 0 }, e: { r: wsData.length - 1, c: 11 } }
    ];

    // ---------------------------------------------------------
    // 4. STYLING & FORMATTING (Rp & Strip)
    // ---------------------------------------------------------
    
    // Style Dasar
    const baseStyle = {
        font: { name: "Calibri", sz: 11 },
        alignment: { horizontal: "center", vertical: "center", wrapText: true },
        border: { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } }
    };

    // Format Khusus: "Rp" + Angka, jika 0 jadi "-"
    // Syntax Excel: Positif ; Negatif ; Nol
    const customFormatRp = '"Rp" #,##0;"Rp" -#,##0;"-"';

    const styleCurrency = {
        ...baseStyle,
        numFmt: customFormatRp 
    };

    const styleTotal = {
        ...styleCurrency,
        font: { bold: true },
        fill: { fgColor: { rgb: "EFEFEF" } },
        border: { top: { style: "double" }, bottom: { style: "double" }, left: { style: "thin" }, right: { style: "thin" } }
    };

    // Loop Apply Style
    const range = XLSX.utils.decode_range(worksheet["!ref"] || "A1");
    for (let R = range.s.r; R <= range.e.r; ++R) {
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const addr = XLSX.utils.encode_cell({ r: R, c: C });
        if (!worksheet[addr]) continue;

        // Judul
        if (R === 0 || R === 1) {
            worksheet[addr].s = { font: { bold: true, sz: 14 }, alignment: { horizontal: "center", vertical: "center" } };
        }
        // Header
        else if (R === 3 || R === 4) {
            worksheet[addr].s = {
                ...baseStyle,
                font: { bold: true, color: { rgb: "000000" } },
                fill: { fgColor: { rgb: "EFEFEF" } }
            };
        }
        // Footer Total
        else if (R === wsData.length - 1) {
            worksheet[addr].s = styleTotal;
            if (C === 11) { // Teks "GRAND TOTAL"
                 worksheet[addr].s = { 
                     ...styleTotal, 
                     alignment: { horizontal: "right", vertical: "center" },
                     numFmt: undefined 
                 };
            }
        }
        // Data Body
        else {
            // Kolom 12, 13, 14, 15 adalah Uang
            if (C >= 12) {
                worksheet[addr].s = styleCurrency;
            } else {
                worksheet[addr].s = baseStyle;
            }
        }
      }
    }

    // Lebar Kolom
    worksheet["!cols"] = [
      { wch: 5 }, { wch: 30 }, { wch: 20 }, // No, Title, Company
      { wch: 20 }, { wch: 15 }, { wch: 25 }, // Contact Details
      { wch: 15 }, { wch: 15 }, // Source
      { wch: 12 }, { wch: 12 }, { wch: 12 }, // Dates
      { wch: 15 }, // Status
      { wch: 18 }, { wch: 18 }, { wch: 18 }, // Breakdown (Ongoing, Won, Lost)
      { wch: 20 }  // Total Value
    ];

    // ---------------------------------------------------------
    // 5. SAVE
    // ---------------------------------------------------------
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, `Leads ${sheetNameStr}`);

    let exporterName = "User";
    try {
        const userStr = localStorage.getItem("user");
        if (userStr) {
            const userObj = JSON.parse(userStr);
            exporterName = userObj.name ? userObj.name.replace(/\s+/g, "_") : "User";
        }
    } catch {}

    const fileName = `Leads_Report_${sheetNameStr.replace(/\s+/g, "_")}_by_${exporterName}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  // Auto fetch saat filter berubah
  useEffect(() => {
    if (isOpen) fetchReport();
  }, [isOpen, viewType, year, month, quarter]);

 return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[90vw] w-full h-[90vh] flex flex-col p-0 overflow-hidden sm:max-w-[1200px] border-none shadow-2xl">
        
        {/* HEADER */}
        <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white z-10 shrink-0">
          <div>
            <DialogTitle className="text-xl font-bold flex items-center gap-2 text-gray-900">
              <div className="p-2 bg-[#5A4FB5]/10 rounded-lg">
                <DocumentTextIcon className="w-5 h-5 text-[#5A4FB5]" />
              </div>
              Leads Report
            </DialogTitle>
            <p className="text-sm text-gray-500 mt-1">
              Preview & Export Performance Data
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filter Group (Toggle) */}
            <div className="bg-gray-100/50 border border-gray-200 rounded-lg p-1 flex">
              <button
                onClick={() => setViewType("MONTHLY")}
                className={`px-4 py-1.5 text-sm rounded-md transition-all font-medium ${
                  viewType === "MONTHLY"
                    ? "bg-[#5A4FB5] text-white shadow-sm"
                    : "text-gray-500 hover:bg-gray-200/50 hover:text-gray-900"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setViewType("QUARTERLY")}
                className={`px-4 py-1.5 text-sm rounded-md transition-all font-medium ${
                  viewType === "QUARTERLY"
                    ? "bg-[#5A4FB5] text-white shadow-sm"
                    : "text-gray-500 hover:bg-gray-200/50 hover:text-gray-900"
                }`}
              >
                Quarterly
              </button>
            </div>

            {/* Year Selector */}
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger className="w-[90px] bg-white border-gray-200 focus:border-[#5A4FB5] focus:ring-[#5A4FB5]/20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2025">2025</SelectItem>
                <SelectItem value="2026">2026</SelectItem>
              </SelectContent>
            </Select>

            {/* Month/Quarter Selector */}
            {viewType === "MONTHLY" ? (
              <Select value={month} onValueChange={setMonth}>
                <SelectTrigger className="w-[140px] bg-white border-gray-200 focus:border-[#5A4FB5] focus:ring-[#5A4FB5]/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => (
                    <SelectItem key={i + 1} value={(i + 1).toString()}>
                      {new Date(0, i).toLocaleString("en-US", {
                        month: "long",
                      })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Select value={quarter} onValueChange={setQuarter}>
                <SelectTrigger className="w-[130px] bg-white border-gray-200 focus:border-[#5A4FB5] focus:ring-[#5A4FB5]/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Q1 (Jan-Mar)</SelectItem>
                  <SelectItem value="2">Q2 (Apr-Jun)</SelectItem>
                  <SelectItem value="3">Q3 (Jul-Sep)</SelectItem>
                  <SelectItem value="4">Q4 (Oct-Dec)</SelectItem>
                </SelectContent>
              </Select>
            )}

            <div className="h-8 w-[1px] bg-gray-200 mx-2"></div>

            {/* TOMBOL REFRESH */}
            <Button
              variant="ghost"
              size="icon"
              onClick={fetchReport}
              title="Refresh Data"
              className="text-gray-400 hover:text-[#5A4FB5] hover:bg-[#5A4FB5]/10"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Calendar className="w-4 h-4" />
              )}
            </Button>

            {/* --- TOMBOL EXPORT EXCEL (Brand Variant) --- */}
            <Button
              variant="brand" // Menggunakan variant Brand (Ungu Solid)
              className="gap-2 ml-2 shadow-md shadow-[#5A4FB5]/20"
              onClick={handleExportExcel}
              disabled={loading || data.length === 0}
            >
              <Download className="w-4 h-4" />
              Download Excel
            </Button>
          </div>
        </div>

        {/* PREVIEW AREA */}
        <div className="flex-1 overflow-auto p-6 bg-gray-50/30 custom-scrollbar">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-3">
              <div className="p-4 bg-white rounded-full shadow-sm">
                 <Loader2 className="w-8 h-8 animate-spin text-[#5A4FB5]" />
              </div>
              <p className="text-sm font-medium">Retrieving report data...</p>
            </div>
          ) : (
            <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm bg-white">
              <table className="w-full text-sm text-left">
                {/* Table Header: Brand Color Soft */}
                <thead className="bg-[#5A4FB5]/5 text-[#5A4FB5] font-semibold border-b border-gray-100">
                  <tr>
                    <th className="p-4 w-16 text-center">No</th>
                    <th className="p-4">Title</th>
                    <th className="p-4">Company</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-12 text-center text-gray-400">
                        <div className="flex flex-col items-center justify-center gap-2">
                           <DocumentTextIcon className="w-10 h-10 opacity-20" />
                           <p>No data found for this period.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    data.map((item, idx) => (
                      <tr key={idx} className="hover:bg-[#5A4FB5]/5 transition-colors group">
                        <td className="p-4 text-center text-gray-400 group-hover:text-[#5A4FB5]">
                          {item.no}
                        </td>
                        <td className="p-4 font-medium text-gray-900">{item.title}</td>
                        <td className="p-4 text-gray-500">{item.company}</td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                              item.status === "WON"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : item.status === "LOST"
                                ? "bg-red-50 text-red-700 border-red-200"
                                : "bg-[#5A4FB5]/10 text-[#5A4FB5] border-[#5A4FB5]/20" // Default/Open pakai Brand Color
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="p-4 text-right font-medium text-gray-900">
                          {formatIDR(item.value)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* FOOTER: SUMMARY CARDS */}
        {summary && (
          <div className="p-6 bg-white border-t border-gray-100 grid grid-cols-1 md:grid-cols-4 gap-4 shrink-0 z-10">
            {/* Card 1: Volume */}
            <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Total Leads
              </p>
              <div className="text-2xl font-bold text-gray-900 mt-1">
                {summary.totalLeads}
              </div>
              <div className="text-xs text-gray-400 mt-1">
                Leads in this period
              </div>
            </div>

            {/* Card 2: Status Breakdown */}
            <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Conversion
              </p>
              <div className="flex items-center gap-3 mt-2 text-sm font-medium">
                <div className="text-emerald-600">
                  Won: {summary.countWon}
                </div>
                <div className="text-red-600">
                  Lost: {summary.countLost}
                </div>
                {/* On Going pakai warna Brand */}
                <div className="text-[#5A4FB5]">
                  Ongoing: {summary.countOpen}
                </div>
              </div>
            </div>

            {/* Card 3: Pipeline Value */}
            <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Pipeline Value
              </p>
              <div className="text-xl font-bold text-gray-900 mt-1">
                {formatIDR(summary.totalValuePipeline)}
              </div>
              <div className="text-xs text-gray-400 mt-1">
                Potential value
              </div>
            </div>

            {/* Card 4: Real Revenue (Highlight Brand Color) */}
            <div className="bg-[#5A4FB5]/5 p-4 rounded-xl border border-[#5A4FB5]/20 relative overflow-hidden">
               {/* Hiasan background */}
               <div className="absolute -right-2 -top-2 w-16 h-16 bg-[#5A4FB5]/10 rounded-full blur-xl"></div>
              
              <p className="text-[10px] font-bold text-[#5A4FB5] uppercase tracking-wider relative z-10">
                Real Revenue (Won)
              </p>
              <div className="text-xl font-bold text-[#5A4FB5] mt-1 relative z-10">
                {formatIDR(summary.totalRevenue)}
              </div>
              <div className="text-xs text-[#5A4FB5]/70 mt-1 relative z-10">
                 Secured income
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
