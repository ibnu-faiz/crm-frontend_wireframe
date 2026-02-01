import { NextRequest, NextResponse } from 'next/server';
import puppeteer from 'puppeteer-core';
import { generateInvoiceHTML } from '@/lib/invoice-template'; 

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const BROWSERLESS_TOKEN = process.env.BROWSERLESS_TOKEN;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let browser;
  try {
    const resolvedParams = await params;
    const invoiceId = resolvedParams.id;
    
    const { searchParams } = new URL(req.url);
    const leadId = searchParams.get('leadId');
    const token = searchParams.get('token');

    if (!leadId || !token) {
      return NextResponse.json({ error: 'Lead ID and Token required' }, { status: 400 });
    }

    // 1. Ambil Data dari Backend
    const res = await fetch(`${API_URL}/leads/${leadId}/invoices/${invoiceId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      }
    });

    if (!res.ok) {
      return NextResponse.json({ error: 'Failed to fetch invoice data' }, { status: 404 });
    }

    const invoiceData = await res.json();
    const htmlContent = generateInvoiceHTML(invoiceData);

    // ==================================================
    // 2. KONEKSI KE REMOTE BROWSER (PASTI JALAN)
    // ==================================================
    browser = await puppeteer.connect({
      browserWSEndpoint: `wss://chrome.browserless.io?token=${BROWSERLESS_TOKEN}`,
    });

    const page = await browser.newPage();
    
    // Set konten HTML ke browser remote
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

    // Generate PDF
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
    });

    // ⚠️ PENTING: Selalu tutup browser agar kuota tidak tersedot
    await browser.close();
    browser = null;

    // 3. Return PDF ke User
    const filename = `Invoice-${invoiceData.title || invoiceId}.pdf`;
    return new NextResponse(pdfBuffer as any, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error) {
    console.error('PDF Generation Error:', error);
    // Tutup browser jika terjadi error di tengah jalan
    if (browser) await (browser as any).close();
    
    return NextResponse.json(
      { error: 'Failed to generate PDF', details: error instanceof Error ? error.message : String(error) }, 
      { status: 500 }
    );
  }
}