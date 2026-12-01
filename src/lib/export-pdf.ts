"use client";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { BusinessSettings, FinanceEntry, Invoice } from "@/types/database";
import { formatDateShort } from "./format";

function pdfNaira(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `NGN ${safe.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

async function loadLogoBase64(): Promise<string | null> {
  try {
    const res = await fetch("/images/logo.jpg");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function downloadInvoiceOrReceiptPdf(
  invoice: Invoice,
  settings: BusinessSettings,
  mode: "invoice" | "receipt"
) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const logoData = await loadLogoBase64();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Top forest green bar
  doc.setFillColor(21, 87, 36);
  doc.rect(0, 0, pageWidth, 10, "F");

  // Logo + Brand Header
  if (logoData) {
    doc.addImage(logoData, "JPEG", 40, 26, 56, 56);
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(21, 87, 36);
  doc.text(settings.business_name || "SallyDabs (Nature's Foods)", 108, 46);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(90, 80, 70);
  doc.text("100% Pure Organic Date Syrup & Date Powder (Dabino)", 108, 62);
  doc.text(`CEO: ${settings.ceo_name || "Salome Best (Sally)"}`, 108, 76);

  // Document badge on right
  const isReceipt = mode === "receipt";
  const docTitle = isReceipt ? "OFFICIAL RECEIPT" : "INVOICE";
  const docNum = isReceipt
    ? invoice.receipt_number || `RCP-${invoice.invoice_number.replace(/^INV-/, "")}`
    : invoice.invoice_number;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(isReceipt ? 21 : 200, isReceipt ? 87 : 125, isReceipt ? 36 : 32);
  doc.text(docTitle, pageWidth - 40, 48, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(40, 35, 30);
  doc.text(`No: ${docNum}`, pageWidth - 40, 64, { align: "right" });
  doc.text(`Date: ${formatDateShort(invoice.issue_date)}`, pageWidth - 40, 78, { align: "right" });
  if (!isReceipt && invoice.due_date) {
    doc.text(`Due: ${formatDateShort(invoice.due_date)}`, pageWidth - 40, 92, { align: "right" });
  }

  // Divider
  doc.setDrawColor(230, 220, 205);
  doc.line(40, 106, pageWidth - 40, 106);

  // Bill To
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(21, 87, 36);
  doc.text(isReceipt ? "RECEIVED FROM:" : "BILL TO:", 40, 128);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(31, 22, 16);
  doc.text(invoice.customer_name, 40, 144);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(80, 70, 60);
  let yCursor = 158;
  if (invoice.customer_phone) {
    doc.text(`Phone: ${invoice.customer_phone}`, 40, yCursor);
    yCursor += 14;
  }
  if (invoice.customer_email) {
    doc.text(`Email: ${invoice.customer_email}`, 40, yCursor);
    yCursor += 14;
  }
  if (invoice.customer_address) {
    doc.text(`Address: ${invoice.customer_address}`, 40, yCursor, { maxWidth: 260 });
    yCursor += 18;
  }

  // PAID stamp for receipt
  if (isReceipt || invoice.status === "paid") {
    doc.setDrawColor(21, 87, 36);
    doc.setLineWidth(1.8);
    doc.roundedRect(pageWidth - 155, 122, 115, 38, 6, 6, "S");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.setTextColor(21, 87, 36);
    doc.text("PAID IN FULL", pageWidth - 97.5, 146, { align: "center" });
    doc.setLineWidth(0.5);
  }

  // Items Table
  autoTable(doc, {
    startY: Math.max(yCursor + 12, 195),
    head: [["Description", "Qty", "Unit Price", "Line Total"]],
    body: (invoice.items || []).map((item) => [
      item.description,
      String(item.quantity),
      pdfNaira(item.unit_price),
      pdfNaira(item.total),
    ]),
    styles: {
      fontSize: 9.5,
      cellPadding: 8,
      textColor: [31, 22, 16],
    },
    headStyles: {
      fillColor: [21, 87, 36],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [253, 251, 247],
    },
    columnStyles: {
      1: { halign: "center", cellWidth: 50 },
      2: { halign: "right", cellWidth: 105 },
      3: { halign: "right", cellWidth: 110 },
    },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 360;
  let summaryY = finalY + 24;

  const rightLabelX = pageWidth - 190;
  const rightValueX = pageWidth - 40;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(70, 60, 50);

  doc.text("Subtotal:", rightLabelX, summaryY);
  doc.text(pdfNaira(invoice.subtotal_ngn), rightValueX, summaryY, { align: "right" });
  summaryY += 16;

  if (invoice.discount_ngn > 0) {
    doc.text("Discount:", rightLabelX, summaryY);
    doc.text(`-${pdfNaira(invoice.discount_ngn)}`, rightValueX, summaryY, { align: "right" });
    summaryY += 16;
  }

  if (invoice.delivery_fee_ngn > 0) {
    doc.text("Delivery Fee:", rightLabelX, summaryY);
    doc.text(pdfNaira(invoice.delivery_fee_ngn), rightValueX, summaryY, { align: "right" });
    summaryY += 16;
  }

  if (invoice.apply_vat && invoice.vat_ngn > 0) {
    doc.text("VAT (7.5%):", rightLabelX, summaryY);
    doc.text(pdfNaira(invoice.vat_ngn), rightValueX, summaryY, { align: "right" });
    summaryY += 16;
  }

  doc.setFillColor(244, 249, 244);
  doc.rect(rightLabelX - 10, summaryY - 12, 200, 24, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(21, 87, 36);
  doc.text(isReceipt ? "Amount Paid:" : "Total Due:", rightLabelX, summaryY + 4);
  doc.text(pdfNaira(invoice.total_ngn), rightValueX, summaryY + 4, { align: "right" });

  // Payment details & Notes on left
  let footY = finalY + 24;
  if (!isReceipt && settings.bank_name) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(21, 87, 36);
    doc.text("Payment Details:", 40, footY);
    footY += 14;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(60, 50, 40);
    doc.text(`Bank: ${settings.bank_name}`, 40, footY);
    footY += 13;
    doc.text(`Account Name: ${settings.account_name}`, 40, footY);
    footY += 13;
    doc.text(`Account Number: ${settings.account_number}`, 40, footY);
    footY += 18;
  } else if (isReceipt) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(21, 87, 36);
    doc.text("Payment Confirmation:", 40, footY);
    footY += 14;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(60, 50, 40);
    doc.text(`Method: ${invoice.payment_method || "Bank Transfer"}`, 40, footY);
    footY += 13;
    if (invoice.paid_at) {
      doc.text(`Paid On: ${formatDateShort(invoice.paid_at)}`, 40, footY);
      footY += 13;
    }
  }

  if (invoice.notes) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(100, 90, 80);
    doc.text(`Notes: ${invoice.notes}`, 40, Math.max(footY + 10, summaryY + 34), {
      maxWidth: pageWidth - 80,
    });
  }

  // Footer
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(130, 120, 110);
  doc.text(
    "Thank you for choosing SallyDabs (Nature's Foods) — 100% Pure Organic Date Syrup & Date Powder.",
    pageWidth / 2,
    pageHeight - 30,
    { align: "center" }
  );

  doc.save(`${docNum}.pdf`);
}

export async function exportFinancesToPdf(
  entries: FinanceEntry[],
  settings: BusinessSettings,
  periodLabel = "All Recorded Entries"
) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const logoData = await loadLogoBase64();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(21, 87, 36);
  doc.rect(0, 0, pageWidth, 10, "F");

  if (logoData) {
    doc.addImage(logoData, "JPEG", 40, 24, 48, 48);
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(21, 87, 36);
  doc.text(`${settings.business_name} — Financial Statement`, 100, 42);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(80, 70, 60);
  doc.text(`Period: ${periodLabel}  |  Generated: ${formatDateShort(new Date())}`, 100, 58);

  const totalIncome = entries
    .filter((e) => e.entry_type === "income")
    .reduce((acc, e) => acc + Number(e.amount_ngn || 0), 0);
  const totalExpenses = entries
    .filter((e) => e.entry_type === "expense")
    .reduce((acc, e) => acc + Number(e.amount_ngn || 0), 0);
  const netProfit = totalIncome - totalExpenses;

  // Summary boxes
  doc.setFillColor(244, 249, 244);
  doc.roundedRect(40, 86, 160, 46, 6, 6, "F");
  doc.setFontSize(8.5);
  doc.setTextColor(21, 87, 36);
  doc.text("TOTAL INCOME", 52, 103);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(pdfNaira(totalIncome), 52, 121);

  doc.setFillColor(254, 243, 242);
  doc.roundedRect(216, 86, 160, 46, 6, 6, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(180, 35, 24);
  doc.text("TOTAL EXPENSES", 228, 103);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(pdfNaira(totalExpenses), 228, 121);

  doc.setFillColor(253, 247, 236);
  doc.roundedRect(392, 86, 163, 46, 6, 6, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(160, 90, 10);
  doc.text("NET PROFIT", 404, 103);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(pdfNaira(netProfit), 404, 121);

  autoTable(doc, {
    startY: 148,
    head: [["Date", "Type", "Category", "Description", "Ref", "Amount"]],
    body: entries.map((e) => [
      e.entry_date,
      e.entry_type.toUpperCase(),
      e.category,
      e.description,
      e.reference || "—",
      pdfNaira(Number(e.amount_ngn || 0)),
    ]),
    styles: {
      fontSize: 8.5,
      cellPadding: 6,
      textColor: [31, 22, 16],
    },
    headStyles: {
      fillColor: [21, 87, 36],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [253, 251, 247],
    },
    columnStyles: {
      5: { halign: "right", cellWidth: 95 },
    },
  });

  doc.save(`sallydabs-finances-${new Date().toISOString().slice(0, 10)}.pdf`);
}
