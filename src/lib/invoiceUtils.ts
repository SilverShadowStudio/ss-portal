import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { supabase } from "@/integrations/supabase/client";

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unit_price: number;
}

export interface InvoiceForPdf {
  invoice_number: string | null;
  reference_number: string | null;
  amount: number;
  currency?: string | null;
  status: string;
  due_date: string | null;
  issued_at?: string | null;
  created_at: string;
  notes?: string | null;
  line_items: InvoiceLineItem[];
  client_company?: string | null;
  client_name?: string | null;
  client_address?: string | null;
  subtotal?: number | null;
  vat_rate?: number | null;
  vat_amount?: number | null;
}

// Currency is required on purpose: a default here (formerly "EUR") silently
// mislabels amounts whenever a caller forgets to pass one.
export function formatCurrency(amount: number, currency: string): string {
  try {
    const locale = currency === "GBP" ? "en-GB" : currency === "EUR" ? "en-IE" : "en-US";
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

// Canonical date shape portal-wide (Fred, 30 Jul 2026): "01 January 2000".
export function formatDate(d: string | Date | null | undefined): string {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

// Same canonical date + 24h time: "01 January 2000, 14:30". Composed from
// two calls because single-call toLocaleString joins with a locale-dependent
// separator (" at " on newer ICU) that varies across environments.
export function formatDateTime(d: string | Date | null | undefined): string {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  const time = date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return `${formatDate(date)}, ${time}`;
}

export function statusLabel(status: string) {
  const map: Record<string, string> = {
    draft: "Draft",
    sent: "Sent",
    paid: "Paid",
    overdue: "Overdue",
    pending: "Pending",
    cancelled: "Cancelled",
  };
  return map[status] || status;
}

export function statusBadgeClasses(status: string) {
  switch (status) {
    case "paid":
      return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400";
    case "sent":
      return "bg-blue-500/15 text-blue-600 dark:text-blue-400";
    case "overdue":
      return "bg-rose-500/15 text-rose-600 dark:text-rose-400";
    case "draft":
      return "bg-muted text-muted-foreground";
    case "cancelled":
      return "bg-muted text-muted-foreground line-through";
    default:
      return "bg-[#181613] text-gold-muted";
  }
}

export function lineItemsTotal(items: InvoiceLineItem[]) {
  return items.reduce((sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.unit_price) || 0), 0);
}

/**
 * @deprecated Client-side html2canvas rasteriser — produces a single
 * image-based page with no pagination (content past one A4 page is clipped)
 * and non-selectable text. Quotations now use the server-side
 * `download-quotation-pdf` edge function (native jsPDF text + real
 * pagination). Still used by InvoiceViewer; migrate invoices to a server-side
 * generator before removing this.
 */
export async function generateInvoicePdf(sourceElement: HTMLElement, fileName?: string) {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const previousHeight = sourceElement.style.height;
  const previousOverflow = sourceElement.style.overflow;
  sourceElement.style.height = "1123px";
  sourceElement.style.overflow = "hidden";

  const canvas = await html2canvas(sourceElement, {
    scale: 3,
    useCORS: true,
    backgroundColor: "#D9D3C4",
    width: sourceElement.scrollWidth,
    height: 1123,
  });

  sourceElement.style.height = previousHeight;
  sourceElement.style.overflow = previousOverflow;

  const doc = new jsPDF({ orientation: "portrait", format: "a4", unit: "pt" });
  const imageData = canvas.toDataURL("image/jpeg", 1.0);
  doc.addImage(imageData, "JPEG", 0, 0, 595.28, 841.89);

  doc.save(fileName || "invoice.pdf");

  return {
    blob: null,
    blobUrl: null,
    fileName: fileName || "invoice.pdf",
    openInNewTab: () => undefined,
  };
}

/** File the invoice's PDF to Dropbox (INV001_Receivable). Returns the Dropbox path. */
export async function fileInvoiceToDropbox(invoiceId: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke("dropbox-save-invoice-file", {
    body: { invoice_id: invoiceId },
  });
  if (error) throw error;
  if (!data?.success) throw new Error(data?.error || "Filing failed");
  return data.dropbox_path as string;
}

/** `prefer: "view"` opens the inline preview URL instead of the forced download
 *  (used to show an uploaded invoice's original in a new tab). */
export async function downloadInvoicePdfFromBackend(invoiceId: string, prefer: "download" | "view" = "download") {
  console.log("[invoice-download] opening diagnostic tab");
  const popup = window.open("", "_blank", "noopener,noreferrer");

  if (popup) {
    try {
      popup.document.title = "Preparing invoice PDF…";
    } catch {
      console.warn("[invoice-download] could not update popup title before navigation");
    }
  } else {
    console.warn("[invoice-download] popup was blocked before route call");
  }

  console.log("[invoice-download] invoking download-invoice-pdf", { invoiceId });
  const { data, error } = await supabase.functions.invoke("download-invoice-pdf", {
    body: { invoice_id: invoiceId },
  });

  if (error) {
    console.error("[invoice-download] route call failed", error);
    popup?.close();
    throw error;
  }

  console.log("[invoice-download] route response received", data);
  const openUrl = prefer === "view" ? (data?.url || data?.downloadUrl) : (data?.downloadUrl || data?.url);
  if (!openUrl) {
    console.error("[invoice-download] route returned no URL", data);
    popup?.close();
    throw new Error(data?.error || "No download URL returned");
  }

  console.log("[invoice-download] opening PDF URL in popup", { openUrl });
  if (popup) {
    popup.location.href = openUrl;
  } else {
    const fallbackPopup = window.open(openUrl, "_blank", "noopener,noreferrer");
    if (!fallbackPopup) {
      console.error("[invoice-download] popup blocked when opening final PDF URL", { openUrl });
      throw new Error("Popup blocked while opening the PDF");
    }
  }

  return {
    fileName: data.fileName as string | undefined,
    url: openUrl as string,
  };
}

/** Paid invoices read "PAID" in this green everywhere (client + admin). */
export const PAID_GREEN = "hsl(142 71% 45%)";

/** A document from an invoice's trail (e.g. the client's remittance advice),
 *  opened in a new tab. The tab is opened inside the click so Safari keeps it;
 *  the signed link is filled in once download-invoice-pdf has checked access. */
export async function openInvoiceTrailDocument(documentId: string) {
  const tab = window.open("", "_blank");
  if (tab) tab.opener = null;
  const { data, error } = await supabase.functions.invoke("download-invoice-pdf", {
    body: { invoice_document_id: documentId },
  });
  const url = data?.url || data?.downloadUrl;
  if (error || !url) {
    tab?.close();
    throw error ?? new Error(data?.error || "Document not available");
  }
  if (tab) tab.location.href = url;
  else window.open(url, "_blank", "noopener,noreferrer");
}

export interface InvoiceTrailDoc { id: string; invoice_id: string; kind: string; document_date: string | null }

/** Trail documents for a set of invoices, grouped by invoice (RLS-filtered). */
export async function loadInvoiceTrailDocs(invoiceIds: string[]): Promise<Record<string, InvoiceTrailDoc[]>> {
  if (!invoiceIds.length) return {};
  const { data } = await supabase.from("invoice_documents" as never)
    .select("id, invoice_id, kind, document_date").in("invoice_id", invoiceIds)
    .order("document_date", { ascending: true });
  const out: Record<string, InvoiceTrailDoc[]> = {};
  for (const d of (data ?? []) as InvoiceTrailDoc[]) (out[d.invoice_id] ??= []).push(d);
  return out;
}

export const TRAIL_DOC_LABEL: Record<string, string> = { remittance_advice: "Remittance advice" };

