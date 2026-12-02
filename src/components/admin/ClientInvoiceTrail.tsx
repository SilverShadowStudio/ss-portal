import { useEffect, useMemo, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { SortableTh } from "@/components/ui/SortableTh";
import { useTableSort, type SortableColumn } from "@/hooks/useTableSort";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  formatCurrency, formatDate, PAID_GREEN, downloadInvoicePdfFromBackend,
  loadInvoiceTrailDocs, openInvoiceTrailDocument, TRAIL_DOC_LABEL, type InvoiceTrailDoc,
} from "@/lib/invoiceUtils";

/**
 * The admin side of a client's invoice trail: every invoice on the account
 * (portal-generated and uploaded), with its status, the bank payment that
 * settled it, the documents attached to it (remittance advices) and whether
 * the client can see it. Clients see the same invoices on their Documents
 * page, minus any marked hidden (enforced by RLS on invoices.client_visible).
 */

interface TrailInvoice {
  id: string;
  invoice_number: string | null;
  reference_number: string | null;
  type: string | null;
  invoice_kind: string | null;
  amount: number;
  currency: string | null;
  status: string;
  issued_at: string | null;
  created_at: string;
  due_date: string | null;
  paid_at: string | null;
  client_visible: boolean | null;
}

interface Payment { invoice_id: string; paid_on: string | null; amount: number }

const STATUS_LABEL: Record<string, string> = {
  draft: "Draft", sent: "Outstanding", partially_paid: "Part paid", overdue: "Overdue",
  pending: "Pending", cancelled: "Cancelled",
};

function stage(r: TrailInvoice): string {
  const s = r.type === "external" ? r.invoice_kind : r.type;
  return s === "deposit" ? "Deposit" : s === "balance" ? "Balance" : "Full";
}

export function ClientInvoiceTrail({ accountId }: { accountId: string }) {
  const { toast } = useToast();
  const [rows, setRows] = useState<TrailInvoice[]>([]);
  const [payments, setPayments] = useState<Record<string, Payment[]>>({});
  const [docs, setDocs] = useState<Record<string, InvoiceTrailDoc[]>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("invoices")
      .select("id, invoice_number, reference_number, type, invoice_kind, amount, currency, status, issued_at, created_at, due_date, paid_at, client_visible")
      .eq("account_id", accountId)
      .order("issued_at", { ascending: false, nullsFirst: false });
    const list = (data ?? []) as unknown as TrailInvoice[];
    setRows(list);
    const ids = list.map((r) => r.id);
    if (ids.length) {
      const { data: pays } = await supabase.from("invoice_payments" as never)
        .select("invoice_id, paid_on, amount").in("invoice_id", ids);
      const byInv: Record<string, Payment[]> = {};
      for (const p of (pays ?? []) as Payment[]) (byInv[p.invoice_id] ??= []).push(p);
      setPayments(byInv);
      setDocs(await loadInvoiceTrailDocs(ids));
    }
    setLoading(false);
  }

  useEffect(() => { void load(); }, [accountId]); // eslint-disable-line react-hooks/exhaustive-deps

  const paidOn = (r: TrailInvoice) => payments[r.id]?.[0]?.paid_on ?? (r.status === "paid" ? r.paid_at : null);

  const columns = useMemo<SortableColumn<TrailInvoice>[]>(() => [
    { id: "number", accessor: (r) => r.invoice_number ?? r.reference_number ?? "", type: "text" },
    { id: "stage", accessor: (r) => stage(r), type: "text" },
    { id: "issued", accessor: (r) => r.issued_at ?? r.created_at, type: "date" },
    { id: "due", accessor: (r) => r.due_date, type: "date" },
    { id: "amount", accessor: (r) => Number(r.amount), type: "number" },
    { id: "status", accessor: (r) => r.status, type: "text" },
    { id: "paid", accessor: (r) => paidOn(r), type: "date" },
    { id: "visible", accessor: (r) => (r.client_visible === false ? "Hidden" : "Visible"), type: "text" },
  ], [payments]); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.invoice_number, r.reference_number, stage(r), STATUS_LABEL[r.status] ?? r.status]
        .some((v) => (v ?? "").toLowerCase().includes(q)));
  }, [rows, search]);

  const { sortedRows, sortKey, sortDir, toggle } = useTableSort(filtered, columns, { key: "issued", dir: "desc" });

  async function setVisible(r: TrailInvoice, visible: boolean) {
    const { error } = await supabase.from("invoices").update({ client_visible: visible } as never).eq("id", r.id);
    if (error) { toast({ title: "Couldn't change visibility", variant: "destructive" }); return; }
    setRows((list) => list.map((x) => (x.id === r.id ? { ...x, client_visible: visible } : x)));
    toast({ title: visible ? "Now visible to the client" : "Hidden from the client", description: "No email or notification was sent." });
  }

  const open = (fn: () => Promise<unknown>) => fn().catch(() => toast({ title: "Couldn't open the document", variant: "destructive" }));
  const th = (id: string, label: string, className?: string) => (
    <SortableTh id={id} label={label} className={className} activeKey={sortKey} dir={sortDir} onClick={toggle} />
  );

  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">
          Invoices
        </h2>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search number, stage or status"
          className="h-8 max-w-[260px] text-sm"
        />
      </div>
      <div className="overflow-hidden rounded-sm border border-border/40">
        <Table>
          <TableHeader>
            <TableRow className="border-divider">
              {th("number", "Invoice")}
              {th("stage", "Stage")}
              {th("issued", "Issued")}
              {th("due", "Due")}
              {th("amount", "Amount", "text-right")}
              {th("status", "Status")}
              {th("paid", "Paid on")}
              <TableHead className="text-[9px] font-normal uppercase tracking-[0.28em] text-foreground/40">Documents</TableHead>
              {th("visible", "Client sees it")}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={9} className="py-10 text-center text-recessive">Loading…</TableCell></TableRow>
            ) : sortedRows.length === 0 ? (
              <TableRow><TableCell colSpan={9} className="py-10 text-center text-recessive">{rows.length ? "No invoice matches." : "No invoices on this account yet."}</TableCell></TableRow>
            ) : sortedRows.map((r) => {
              const paid = paidOn(r);
              return (
                <TableRow key={r.id} className="border-divider">
                  <TableCell className="text-sm">
                    <button type="button" onClick={() => open(() => downloadInvoicePdfFromBackend(r.id, "view"))} className="text-strong hover:text-gold transition-colors">
                      {r.invoice_number ?? r.reference_number ?? "—"}
                    </button>
                  </TableCell>
                  <TableCell className="text-sm text-standard">{stage(r)}</TableCell>
                  <TableCell className="text-sm text-recessive">{formatDate(r.issued_at ?? r.created_at)}</TableCell>
                  <TableCell className="text-sm text-recessive">{r.due_date ? formatDate(r.due_date) : "—"}</TableCell>
                  <TableCell className="text-sm text-strong text-right tabular-nums">{formatCurrency(Number(r.amount), r.currency ?? "GBP")}</TableCell>
                  <TableCell>
                    {r.status === "paid"
                      ? <span className="text-xs tracking-[0.12em]" style={{ color: PAID_GREEN }}>PAID</span>
                      : <span className="text-xs text-standard">{STATUS_LABEL[r.status] ?? r.status}</span>}
                  </TableCell>
                  <TableCell className="text-sm text-recessive" title={payments[r.id]?.length ? "Matched to the bank payment" : undefined}>
                    {paid ? formatDate(paid) : "—"}
                    {payments[r.id]?.length ? <span className="ml-1.5 text-[9px] uppercase tracking-[0.2em] text-foreground/35">bank</span> : null}
                  </TableCell>
                  <TableCell className="text-sm">
                    {(docs[r.id] ?? []).length === 0 ? <span className="text-recessive">—</span> : (docs[r.id] ?? []).map((d) => (
                      <button key={d.id} type="button" onClick={() => open(() => openInvoiceTrailDocument(d.id))} className="mr-3 text-standard hover:text-gold transition-colors">
                        {TRAIL_DOC_LABEL[d.kind] ?? "Document"}
                      </button>
                    ))}
                  </TableCell>
                  <TableCell className="text-sm">
                    <button
                      type="button"
                      onClick={() => setVisible(r, r.client_visible === false)}
                      className={r.client_visible === false ? "text-foreground/40 hover:text-gold transition-colors" : "text-standard hover:text-gold transition-colors"}
                      title={r.client_visible === false ? "Show it in the client's portal" : "Hide it from the client's portal"}
                    >
                      {r.client_visible === false ? "Hidden" : "Visible"}
                    </button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
