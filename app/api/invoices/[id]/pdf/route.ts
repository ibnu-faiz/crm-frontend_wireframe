import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";
import { generateInvoiceHTML } from "@/lib/invoice-template";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolvedParams = await params;
    const invoiceId = resolvedParams.id;

    // Ambil Token & Lead ID dari URL
    const { searchParams } = new URL(req.url);
    const leadId = searchParams.get("leadId");
    const token = searchParams.get("token");

    if (!leadId || !token) {
      return NextResponse.json(
        { error: "Lead ID and Token required" },
        { status: 400 },
      );
    }

    // 1. Ambil Data dari Backend
    const res = await fetch(
      `${API_URL}/leads/${leadId}/invoices/${invoiceId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch invoice data" },
        { status: 404 },
      );
    }

    const invoiceData = await res.json();
    const htmlContent = generateInvoiceHTML(invoiceData);

    // 2. SETTING BROWSER (ANTI TYPESCRIPT ERROR)

    const chromiumAny = chromium as any;

    let executablePath = "";

    if (process.env.NODE_ENV === "production") {
      // Gunakan URL remote jika lokal binari gagal (opsional tapi lebih aman)
      executablePath = await chromium.executablePath();
    } else {
      executablePath =
        "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
    }

    const browser = await puppeteer.launch({
      args: [
        ...chromiumAny.args,
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
      ],
      defaultViewport: chromiumAny.defaultViewport || {
        width: 1920,
        height: 1080,
      },
      executablePath: executablePath,
      headless: chromiumAny.headless,
      ignoreHTTPSErrors: true,
    } as any);

    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "20px", right: "20px", bottom: "20px", left: "20px" },
    });

    await browser.close();

    // 3. Kirim PDF
    const filename = `Invoice-${invoiceData.title || invoiceId}.pdf`;
    return new NextResponse(pdfBuffer as any, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("PDF Error:", error);
    return NextResponse.json(
      {
        error: "Failed to generate PDF",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
