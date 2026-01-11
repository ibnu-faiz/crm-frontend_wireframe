import { NextRequest, NextResponse } from 'next/server';
import puppeteer from 'puppeteer';
// Pastikan path import ini sesuai dengan lokasi file Anda
import { generateInvoiceHTML } from '@/lib/invoice-template'; 

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function GET(
  req: NextRequest,
  // 👇 PERUBAHAN 1: Definisikan params sebagai Promise
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 👇 PERUBAHAN 2: Wajib await params sebelum dipakai
    const resolvedParams = await params;
    const invoiceId = resolvedParams.id;
    
    // Ambil leadId dan token dari URL Query Params
    const { searchParams } = new URL(req.url);
    const leadId = searchParams.get('leadId');
    const token = searchParams.get('token');

    // Validasi input
    if (!leadId || !token) {
      return NextResponse.json({ error: 'Lead ID and Token required' }, { status: 400 });
    }

    // 1. Fetch Data Invoice dari Backend (Server-to-Server)
    const res = await fetch(`${API_URL}/leads/${leadId}/invoices/${invoiceId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      }
    });

    if (!res.ok) {
      console.error("Backend Error:", await res.text());
      return NextResponse.json({ error: 'Failed to fetch invoice data from backend' }, { status: 404 });
    }

    const invoiceData = await res.json();

    // 2. Generate HTML dari Template
    const htmlContent = generateInvoiceHTML(invoiceData);

    // 3. Jalankan Puppeteer (Chrome Headless)
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    // Set konten HTML ke halaman browser virtual
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

    // Cetak ke PDF
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
    });

    await browser.close();

    // 4. Return PDF Stream ke Browser User
    // Gunakan nama file dari invoiceData (misal: INV-2025-001) atau fallback ke ID
    const filename = `Invoice-${invoiceData.title || invoiceData.content || invoiceId}.pdf`;

    return new NextResponse(pdfBuffer as any, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error) {
    console.error('PDF Generation Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate PDF. Make sure puppeteer is installed.' }, 
      { status: 500 }
    );
  }
}