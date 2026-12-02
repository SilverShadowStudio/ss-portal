import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ZoneTitle, Field, DatePickerButton } from "@/components/admin/overheads/OverheadForm";
import { formatCurrency } from "@/lib/finance";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { friendlyDbError } from "@/lib/dbErrors";

/**
 * Income invoices raised OUTSIDE the portal (e.g. Xero). Written to `invoices`
 * with `type: 'external'` so they never double-count against portal-generated
 * invoices. They flow into Money in and, when paid, into cash-basis output VAT.
 *
 * This module exports:
 *   • IncomeInvoiceReviewDialog — the pre-filled review form + save (reused by
 *     the manual button and the bulk drop zone).
 *   • IncomeInvoiceUpload — the "New income invoice" manual entry button.
 *   • FormState / EMPTY_INCOME_FORM / mapInvoiceToForm — for the bulk flow.
 */

export type InvoiceKind = "deposit" | "balance" | "standalone";

export interface FormState {
  clientName: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  net: string;
  vatAmount: string;
  gross: string;
  currency: string;
  paid: "paid" | "unpaid";
  kind: InvoiceKind;
  lineItems: unknown;
  /** Linked client account ("" = not linked). */
  accountId: string;
  /** Shown in the linked client's portal. Enforced by RLS (invoices.client_visible). */
  clientVisible: boolean;
}

export const EMPTY_INCOME_FORM: FormState = {
  clientName: "",
  invoiceNumber: "",
  invoiceDate: "",
  dueDate: "",
  net: "",
  vatAmount: "",
  gross: "",
  currency: "GBP",
  paid: "paid",
  kind: "standalone",
  lineItems: null,
  accountId: "",
  clientVisible: true,
};

function num(v: unknown): number | undefined {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = parseFloat(v.replace(/[£$€,\s]/g, ""));
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}
function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}
function isoDate(v: unknown): string {
  const s = str(v);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "";
}

function invoiceKind(v: unknown, invoiceNumber: string): InvoiceKind {
  // The studio's numbering convention is deterministic and therefore
  // AUTHORITATIVE: -A = deposit, -B/-C/... = balance. It wins over the model's
  // reading of often-ambiguous invoice wording — which mislabelled KAT025-B as
  // "standalone" even with the -B right there. Only when the number carries no
  // A–Z suffix do we trust the parser's semantic guess.
  const suffix = invoiceNumber.trim().match(/-([A-Za-z])\d*$/)?.[1]?.toUpperCase();
  if (suffix === "A") return "deposit";
  if (suffix && suffix >= "B" && suffix <= "Z") return "balance";
  const k = str(v).toLowerCase();
  if (k === "deposit" || k === "balance" || k === "standalone") return k;
  return "standalone";
}

/** Due date from the printed terms when the parser gave no date:
 *  "Due on receipt" → the invoice date; "within 14 days" / "Net 14" → +14 days. */
function dueFromTerms(terms: string, invoiceDate: string): string {
  if (!invoiceDate) return "";
  const t = terms.toLowerCase();
  if (/receipt|immediate/.test(t)) return invoiceDate;
  const days = t.match(/(?:within|net)\s*(\d{1,3})\s*(?:days?)?/)?.[1];
  if (!days) return "";
  const d = new Date(`${invoiceDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + Number(days));
  return d.toISOString().slice(0, 10);
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Map parse-document's INVOICE_SCHEMA output to the review form.
 *  The form records what THIS invoice bills: on a deposit / balance invoice the
 *  printed totals are the whole job, so the amount due (e.g. the 50%
 *  downpayment) replaces them, with net and VAT apportioned at the invoice's
 *  own ratio — that is the figure the bank payment will match. */
export function mapInvoiceToForm(data: Record<string, unknown>): FormState {
  let net = num(data.net_total);
  let vat = num(data.vat_amount);
  let gross = num(data.gross_total);
  const due = num(data.amount_due);
  if (due != null && due > 0 && gross != null && gross > 0 && Math.abs(due - gross) > 0.009) {
    const ratio = net != null ? net / gross : 1 / (1 + (num(data.vat_rate) ?? 20) / 100);
    net = round2(due * ratio);
    vat = round2(due - net);
    gross = due;
  }
  const invoiceNumber = str(data.invoice_number);
  const invoiceDate = isoDate(data.invoice_date);
  return {
    clientName: str(data.client_company) || str(data.client_name),
    invoiceNumber,
    invoiceDate,
    dueDate: isoDate(data.due_date) || dueFromTerms(str(data.due_terms), invoiceDate),
    net: net != null ? String(net) : "",
    vatAmount: vat != null ? String(vat) : "",
    gross: gross != null ? String(gross) : "",
    currency: str(data.currency) || "GBP",
    paid: "paid",
    kind: invoiceKind(data.invoice_kind, invoiceNumber),
    lineItems: data.line_items ?? null,
    accountId: "",
    clientVisible: true,
  };
}

interface ClientAccount { id: string; company_name: string | null; client_code: string | null }

async function loadClientAccounts(): Promise<ClientAccount[]> {
  const { data, error } = await supabase.from("accounts").select("id, company_name, client_code")
    .neq("account_type", "team").is("archived_at", null).order("company_name");
  if (error) console.warn("[income-invoice] client accounts failed to load", error.message);
  return (data ?? []) as ClientAccount[];
}

const LEGAL_FORM = /\b(limited|ltd|plc|llc|inc|sarl|sas|sa|gmbh|studios?|designs?)\b\.?/gi;
function normCompany(s: string | null | undefined): string {
  return (s ?? "").toLowerCase().replace(LEGAL_FORM, " ").replace(/[^a-z0-9]+/g, " ").trim();
}

/** Suggest the client account for an uploaded invoice: the invoice-number
 *  prefix against client_code first (MAY009-A → MAY), then the company name.
 *  Returns "" unless exactly one account matches. */
export function suggestAccountId(accounts: ClientAccount[], invoiceNumber: string, clientName: string): string {
  const prefix = invoiceNumber.trim().match(/^([A-Za-z]{2,4})\s*-?\d/)?.[1]?.toUpperCase();
  if (prefix) {
    const byCode = accounts.filter((a) => (a.client_code ?? "").toUpperCase() === prefix);
    if (byCode.length === 1) return byCode[0].id;
  }
  const name = normCompany(clientName);
  if (name) {
    const byName = accounts.filter((a) => normCompany(a.company_name) === name);
    if (byName.length === 1) return byName[0].id;
  }
  return "";
}

interface ReviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: FormState;
  sourceFile: File | null;
  onSaved: () => void;
  /** e.g. "2 of 7" — shows the bulk-review position in the header. */
  queueLabel?: string | null;
  /** When set, the dialog edits this existing invoice (update) and offers Delete. */
  editId?: string | null;
  onDeleted?: () => void;
}

/** The pre-filled income-invoice review form. Resets from `initial` on open or
 *  whenever `initial` changes (so a bulk queue can advance it in place). */
export function IncomeInvoiceReviewDialog({ open, onOpenChange, initial, sourceFile, onSaved, queueLabel, editId, onDeleted }: ReviewProps) {
  const [form, setForm] = useState<FormState>(initial);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [accounts, setAccounts] = useState<ClientAccount[]>([]);
  const [invoiceDateOpen, setInvoiceDateOpen] = useState(false);
  const [dueDateOpen, setDueDateOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewMime, setPreviewMime] = useState("");
  const { toast } = useToast();

  // The document itself, above the form: the dropped file, or — when editing —
  // the stored original (income-invoices is admin-readable).
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let objectUrl: string | null = null;
    setPreviewUrl(null);
    if (sourceFile) {
      objectUrl = URL.createObjectURL(sourceFile);
      setPreviewMime(sourceFile.type);
      setPreviewUrl(objectUrl);
    } else if (editId) {
      (async () => {
        const { data: files } = await supabase.storage.from("income-invoices").list("", { search: editId, limit: 10 });
        const orig = files?.find((f) => f.name.startsWith(editId));
        if (!orig || cancelled) return;
        const { data } = await supabase.storage.from("income-invoices").createSignedUrl(orig.name, 600);
        if (cancelled || !data?.signedUrl) return;
        setPreviewMime(/\.(png|jpe?g)$/i.test(orig.name) ? "image/*" : "application/pdf");
        setPreviewUrl(data.signedUrl);
      })();
    }
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [open, sourceFile, editId]);

  useEffect(() => { if (open) setForm(initial); }, [open, initial]);

  // Client accounts for the link picker (team accounts excluded). Retried —
  // a failed load (e.g. mid token refresh) must not leave the link empty.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      for (let attempt = 0; attempt < 3 && !cancelled; attempt++) {
        const list = await loadClientAccounts();
        if (cancelled) return;
        if (list.length) { setAccounts(list); return; }
        await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
      }
    })();
    return () => { cancelled = true; };
  }, [open]);

  // New invoices: pre-select the matching account once accounts have loaded.
  useEffect(() => {
    if (!open || editId || !accounts.length) return;
    setForm((f) => f.accountId ? f : { ...f, accountId: suggestAccountId(accounts, f.invoiceNumber, f.clientName) });
  }, [open, editId, accounts, initial]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSave() {
    const gross = num(form.gross);
    if (gross == null) { toast({ title: "Gross amount is required", variant: "destructive" }); return; }
    setSaving(true);
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) { setSaving(false); toast({ title: "Not signed in", variant: "destructive" }); return; }

    // Link automatically: if no account is chosen, resolve it now from the
    // invoice code / client name (the database trigger is the last safety net).
    let accountId = form.accountId;
    if (!accountId && !editId) {
      const list = accounts.length ? accounts : await loadClientAccounts();
      accountId = suggestAccountId(list, form.invoiceNumber, form.clientName);
    }

    // Edit mode: update the existing invoice and finish (no dup check, no filing).
    if (editId) {
      const paid = form.paid === "paid";
      const invoiceDate = form.invoiceDate || null;
      const { error } = await supabase.from("invoices").update({
        status: paid ? "paid" : "sent",
        amount: gross,
        subtotal: num(form.net) ?? null,
        vat_amount: num(form.vatAmount) ?? null,
        invoice_number: form.invoiceNumber || null,
        reference_number: form.invoiceNumber.trim() || `EXT-${editId.slice(0, 8).toUpperCase()}`,
        issued_at: invoiceDate,
        due_date: form.dueDate || null,
        paid_at: paid ? invoiceDate : null,
        currency: form.currency || "GBP",
        notes: form.clientName || null,
        invoice_kind: form.kind,
        account_id: accountId || null,
        client_visible: form.clientVisible,
      } as never).eq("id", editId);
      setSaving(false);
      if (error) { toast({ title: "Couldn't update the invoice", description: friendlyDbError(error.message), variant: "destructive" }); return; }
      toast({ title: "Invoice updated" });
      onSaved();
      onOpenChange(false);
      return;
    }

    // Duplicate guard — match on invoice number, then client name + gross.
    let existing: { invoice_number: string | null } | null = null;
    if (form.invoiceNumber.trim()) {
      const { data } = await supabase.from("invoices").select("invoice_number").eq("invoice_number", form.invoiceNumber.trim()).limit(1);
      if (data && data.length) existing = data[0] as { invoice_number: string | null };
    }
    if (!existing && form.clientName.trim()) {
      const { data } = await supabase.from("invoices").select("invoice_number").ilike("notes", `%${form.clientName.trim()}%`).eq("amount", gross).limit(1);
      if (data && data.length) existing = data[0] as { invoice_number: string | null };
    }
    if (existing) {
      const label = existing.invoice_number ? ` (${existing.invoice_number})` : "";
      const ok = window.confirm(`Possible duplicate: an invoice${label} for ${form.currency} ${gross.toFixed(2)} is already recorded. Add this one anyway?`);
      if (!ok) { setSaving(false); return; }
    }

    const paid = form.paid === "paid";
    const invoiceDate = form.invoiceDate || null;
    const { data: inserted, error } = await supabase.from("invoices").insert({
      user_id: userId,
      type: "external",
      // reference_number is NOT NULL — use the client's invoice number, or a
      // generated internal reference when the invoice has none.
      reference_number: form.invoiceNumber.trim() || `EXT-${Date.now().toString(36).toUpperCase()}`,
      status: paid ? "paid" : "sent",
      amount: gross,
      subtotal: num(form.net) ?? null,
      vat_amount: num(form.vatAmount) ?? null,
      invoice_number: form.invoiceNumber || null,
      issued_at: invoiceDate,
      due_date: form.dueDate || null,
      paid_at: paid ? invoiceDate : null,
      currency: form.currency || "GBP",
      notes: form.clientName || null,
      invoice_kind: form.kind,
      line_items: form.lineItems ?? null,
      account_id: accountId || null,
      client_visible: form.clientVisible,
    } as never).select("id").single();
    if (error || !inserted) {
      setSaving(false);
      toast({ title: "Couldn't save the income invoice", description: friendlyDbError(error?.message), variant: "destructive" });
      return;
    }

    // File the original to Dropbox (policy: no P&L entry without a file).
    const invoiceId = (inserted as { id: string }).id;
    if (sourceFile) {
      const ext = sourceFile.name.match(/\.[a-z0-9]+$/i)?.[0]?.toLowerCase() ?? ".pdf";
      const { error: upErr } = await supabase.storage.from("income-invoices").upload(`${invoiceId}${ext}`, sourceFile, { contentType: sourceFile.type, upsert: true });
      if (upErr) {
        toast({ title: "Recorded, but the file didn't upload", description: upErr.message, variant: "destructive" });
      } else {
        const { data: filed, error: fileErr } = await supabase.functions.invoke("dropbox-save-invoice-file", { body: { invoice_id: invoiceId } });
        if (fileErr || (filed as { success?: boolean })?.success === false) {
          toast({ title: "Recorded, but filing to Dropbox failed", description: "Use “File to Dropbox” on the invoice to retry.", variant: "destructive" });
        } else {
          toast({ title: "Income invoice added & filed to Dropbox" });
        }
      }
    } else {
      toast({ title: "Income invoice added", description: "No file attached — it will show as “Not filed”." });
    }
    setSaving(false);
    onSaved();
    onOpenChange(false);
  }

  async function handleDelete() {
    if (!editId) return;
    if (!window.confirm("Delete this income invoice? This removes it from your Ledger. This cannot be undone.")) return;
    setDeleting(true);
    // Best-effort remove the stored original (we don't track the extension).
    await Promise.all(["pdf", "png", "jpg", "jpeg"].map((ext) => supabase.storage.from("income-invoices").remove([`${editId}.${ext}`]).catch(() => {})));
    const { error } = await supabase.from("invoices").delete().eq("id", editId);
    setDeleting(false);
    if (error) { toast({ title: "Couldn't delete the invoice", description: friendlyDbError(error.message), variant: "destructive" }); return; }
    toast({ title: "Invoice deleted" });
    (onDeleted ?? onSaved)();
    onOpenChange(false);
  }

  const ccy = form.currency || "GBP";
  const netN = num(form.net) ?? 0;
  const vatN = num(form.vatAmount) ?? 0;
  const grossN = num(form.gross);
  const sumOff = grossN != null && (form.net !== "" || form.vatAmount !== "") && Math.abs(netN + vatN - grossN) > 0.009;
  const isImage = /^image\//.test(previewMime);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Same page-as-modal as "Record an expense": panel → zone → tile. */}
      <DialogContent className="ssr-panel--dialog max-w-[720px] max-h-[90vh] overflow-y-auto" hideClose>
        <DialogHeader className="mb-5 block space-y-0 text-left">
          <p className="text-[9px] uppercase tracking-[0.28em] text-foreground/40">
            {editId ? "Edit income invoice" : "New income invoice"}
            {queueLabel && <span className="ml-2 text-[#C9A96A]">· reviewing {queueLabel}</span>}
          </p>
          <DialogTitle className="mt-2 font-serif font-normal text-2xl">
            {editId ? form.invoiceNumber || "Income invoice" : "Record an income invoice"}
          </DialogTitle>
        </DialogHeader>

        {previewUrl && (
          <div className="mb-4 overflow-hidden rounded-xl bg-black/25">
            {isImage ? (
              <img src={previewUrl} alt="Invoice" className="max-h-[38vh] w-full object-contain" />
            ) : (
              <iframe src={previewUrl} title="Invoice" className="h-[38vh] w-full" />
            )}
          </div>
        )}

        <div>
          {/* ── Zone 1 ─────────────────────────────────────────────────── */}
          <div className="ssr-zone">
            <ZoneTitle>Who it's for</ZoneTitle>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <Field label="Client account">
                <Select value={form.accountId || "none"} onValueChange={(v) => set("accountId", v === "none" ? "" : v)}>
                  <SelectTrigger className="ssr-field"><SelectValue placeholder="Not linked" /></SelectTrigger>
                  <SelectContent className="z-[200]">
                    <SelectItem value="none">Not linked</SelectItem>
                    {accounts.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {(a.company_name ?? "—")}{a.client_code ? ` · ${a.client_code}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Name on the invoice">
                <Input value={form.clientName} onChange={(e) => set("clientName", e.target.value)} className="ssr-field" />
              </Field>
            </div>

            <div className="mt-4 border-t border-white/[0.07] pt-4">
              <div className="flex items-center gap-3">
                <Switch
                  id="client-visible"
                  checked={form.clientVisible}
                  onCheckedChange={(v) => set("clientVisible", v)}
                />
                <Label htmlFor="client-visible" className="cursor-pointer text-[13px]">
                  Visible to client
                </Label>
                <span className="ml-auto text-[11px] text-foreground/33">
                  {!form.clientVisible
                    ? "Hidden · admins only"
                    : !form.accountId
                      ? "Shows in their portal once it's linked to their account"
                      : "In their portal · no email or notification is sent"}
                </span>
              </div>
            </div>
          </div>

          {/* ── Zone 2 ─────────────────────────────────────────────────── */}
          <div className="ssr-zone">
            <ZoneTitle>The money</ZoneTitle>
            <div className="grid grid-cols-4 gap-x-6 gap-y-4">
              <Field label="Currency">
                <Select value={form.currency} onValueChange={(v) => set("currency", v)}>
                  <SelectTrigger className="ssr-field"><SelectValue /></SelectTrigger>
                  <SelectContent className="z-[200]">
                    <SelectItem value="GBP">GBP — £</SelectItem>
                    <SelectItem value="EUR">EUR — €</SelectItem>
                    <SelectItem value="USD">USD — $</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Net">
                <Input inputMode="decimal" value={form.net} onChange={(e) => set("net", e.target.value)} className="ssr-field" />
              </Field>
              <Field label="VAT">
                <Input inputMode="decimal" value={form.vatAmount} onChange={(e) => set("vatAmount", e.target.value)} className="ssr-field" />
              </Field>
              <Field label="Gross">
                <Input inputMode="decimal" value={form.gross} onChange={(e) => set("gross", e.target.value)} className="ssr-field" />
              </Field>
            </div>

            {/* Tier 3 — what THIS invoice bills (a deposit or balance, not the job total). */}
            <div className="ssr-tile mt-5 flex items-baseline justify-between gap-4 px-5 py-4">
              <div>
                <span className="text-[9px] uppercase tracking-[0.28em] text-foreground/40">Amount due on this invoice</span>
                <p className={`mt-1 text-[10.5px] ${sumOff ? "text-[#ecd39c]" : "text-foreground/34"}`}>
                  {sumOff
                    ? `Net ${formatCurrency(netN, ccy)} + VAT ${formatCurrency(vatN, ccy)} doesn't add up to the gross`
                    : `Net ${formatCurrency(netN, ccy)} + VAT ${formatCurrency(vatN, ccy)}`}
                </p>
              </div>
              <span className="font-serif text-2xl text-strong tabular-nums">
                {grossN != null ? formatCurrency(grossN, ccy) : "—"}
              </span>
            </div>
          </div>

          {/* ── Zone 3 ─────────────────────────────────────────────────── */}
          <div className="ssr-zone">
            <ZoneTitle>The paperwork</ZoneTitle>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <Field label="Invoice number">
                <Input value={form.invoiceNumber} onChange={(e) => set("invoiceNumber", e.target.value)} className="ssr-field" />
              </Field>
              <Field label="Kind">
                <Select value={form.kind} onValueChange={(v) => set("kind", v as InvoiceKind)}>
                  <SelectTrigger className="ssr-field"><SelectValue /></SelectTrigger>
                  <SelectContent className="z-[200]">
                    <SelectItem value="deposit">Deposit / downpayment</SelectItem>
                    <SelectItem value="balance">Balance</SelectItem>
                    <SelectItem value="standalone">Standalone (full)</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Invoice date">
                <DatePickerButton
                  value={form.invoiceDate}
                  open={invoiceDateOpen}
                  onOpenChange={setInvoiceDateOpen}
                  onSelect={(iso) => set("invoiceDate", iso)}
                  placeholder="Pick a date"
                />
              </Field>
              <Field label="Due date">
                <DatePickerButton
                  value={form.dueDate}
                  open={dueDateOpen}
                  onOpenChange={setDueDateOpen}
                  onSelect={(iso) => set("dueDate", iso)}
                  placeholder="—"
                  clearable
                />
              </Field>
              <Field label="Status">
                <Select value={form.paid} onValueChange={(v) => set("paid", v as FormState["paid"])}>
                  <SelectTrigger className="ssr-field"><SelectValue /></SelectTrigger>
                  <SelectContent className="z-[200]">
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="unpaid">Unpaid</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </div>
        </div>

        {/* Actions — text CTAs, as on "Record an expense" */}
        <div className="mt-6 flex items-center justify-between gap-6">
          {editId ? (
            <button type="button" onClick={handleDelete} disabled={deleting || saving} className="text-sm text-destructive/80 hover:text-destructive transition-colors disabled:opacity-40">
              {deleting ? "Deleting…" : "Delete"}
            </button>
          ) : <span />}
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => onOpenChange(false)} disabled={saving} className="text-sm text-recessive hover:text-standard transition-colors">
              Cancel
            </button>
            <button type="button" onClick={handleSave} disabled={saving} className="text-sm text-gold hover:underline underline-offset-4 disabled:opacity-50">
              {saving ? "Saving…" : editId ? "Save changes" : "Save income invoice"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Manual "New income invoice" entry — opens the review form blank. */
export function IncomeInvoiceUpload({ onSaved }: { onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="text-sm text-gold hover:underline underline-offset-4">
        New income invoice
      </button>
      <IncomeInvoiceReviewDialog open={open} onOpenChange={setOpen} initial={EMPTY_INCOME_FORM} sourceFile={null} onSaved={onSaved} />
    </>
  );
}
