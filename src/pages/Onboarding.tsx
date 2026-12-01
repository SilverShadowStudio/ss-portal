import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { OnboardingGuide, GUIDE_DETAILS } from "@/components/OnboardingGuide";
import { useNavigate } from "react-router-dom";
import { BrandLoader } from "@/components/ui/BrandLoader";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import SignaturePad, { type SignaturePadRef } from "@/components/SignaturePad";

// ── Date helpers ───────────────────────────────────────────────────────────────

function ordinalSuffix(n: number): string {
  if (n >= 11 && n <= 13) return "th";
  switch (n % 10) { case 1: return "st"; case 2: return "nd"; case 3: return "rd"; default: return "th"; }
}
function formatOrdinalDate(d: Date): string {
  const day = d.getDate();
  const month = d.toLocaleDateString("en-GB", { month: "long" });
  return `${day}${ordinalSuffix(day)} ${month} ${d.getFullYear()}`;
}

// ── FSA clause builder ─────────────────────────────────────────────────────────

function buildFsaClauses(rateStr: string): Array<{ title: string; body: string }> {
  return [
    { title: "1. Nature of Engagement", body: "The Contractor is engaged by the Client as an independent contractor to provide freelance services. Nothing in this Agreement shall be deemed to create an employment relationship, joint venture, agency or partnership. The Contractor is solely responsible for all taxes, national insurance, and any other statutory payments." },
    { title: "2. Scope of Services", body: "The Contractor shall provide CGI production services including 3D modelling, texturing, lighting, rendering, and post-production as directed per project brief. The Contractor shall report directly to the Production Director. Work is delivered via agreed file transfer to studio specifications. The Contractor is responsible for meeting agreed deadlines and quality standards. The Contractor shall deliver services with due care, skill and diligence and may not subcontract or substitute another party to perform the Services without prior written consent of the Client." },
    { title: "3. Term", body: "This Agreement shall commence on the date first above written and shall continue on a rolling monthly basis unless terminated earlier in accordance with the Termination clause." },
    { title: "4. Compensation", body: `The Contractor shall be paid ${rateStr}. At the end of each month the Client will raise a self-billed invoice on the Contractor's behalf for the work completed in that month, and will pay it within 14 days of the end of the month, by bank transfer or another payment method agreed with the Contractor (such as Paysend). The Contractor does not need to raise their own invoice. If the Client disputes any portion of an invoice, the Client shall pay the undisputed portion and notify the Contractor in writing. The disputed portion shall be paid within 30 days of dispute resolution.` },
    { title: "5. VAT and Self-Billing", body: "Where the Client operates a self-billing arrangement for the Contractor's fees, this clause constitutes a self-billing agreement between the Parties. The Client will issue self-billed invoices for the fees due to the Contractor, and the Contractor will accept them; the Contractor will not issue its own invoice for those fees, and the requirement in clause 4 for the Contractor to invoice is satisfied by the Client's self-billed invoice. The Contractor will notify the Client without delay if it becomes or ceases to be registered for VAT, if its VAT registration number changes, or if the country in which it is established changes. This self-billing arrangement takes effect on the date of this Agreement and expires on the earlier of the end of the engagement or twelve months from that date, and may be renewed by agreement. VAT is applied according to the Contractor's country of establishment and VAT status as recorded in the Contractor's profile: (a) where the Contractor is established in the United Kingdom and registered for VAT, self-billed invoices show UK VAT at the prevailing rate and carry the statement 'The VAT shown is your output tax due to HMRC', that VAT being the Contractor's output tax for which the Contractor remains responsible to HM Revenue and Customs; (b) where the Contractor is established in the United Kingdom and not registered for VAT, no UK VAT is shown; and (c) where the Contractor is established outside the United Kingdom, the Contractor's supplies are treated as outside the scope of UK VAT for the Contractor and, where the reverse charge applies, the Client accounts for any UK VAT due, so the Contractor does not charge UK VAT and remains responsible for any tax arising in its own country." },
    { title: "6. Confidentiality", body: "In this Agreement \"Confidential Information\" means any non-public information disclosed by or on behalf of the Client to the Contractor, in any form and whether before or after the date of this Agreement, that is either marked or identified as confidential or would reasonably be understood to be confidential given its nature or the circumstances of disclosure. It includes, without limitation, business plans, client identities, project briefs, designs, renders, drawings, models, technical methods, pricing, financial information, software, source files, and any analyses or derivatives prepared by the Contractor that contain or reflect such information. The Contractor shall (a) keep all Confidential Information strictly confidential; (b) use it solely to provide the Services; (c) protect it using at least a reasonable standard of care; (d) not copy or reduce it to writing except as reasonably necessary for the Services; and (e) disclose it only to those of its advisers or sub-contractors who need it for the Services and are bound by confidentiality obligations no less protective than these, remaining liable for their compliance. The Contractor shall promptly notify the Client on becoming aware of any unauthorised disclosure, loss or misuse of Confidential Information. These obligations do not apply to information the Contractor can demonstrate was lawfully in its possession before disclosure free of any obligation of confidence, is or becomes publicly available through no act or omission of the Contractor, is lawfully obtained from a third party not bound by any obligation of confidence, or is independently developed by the Contractor without reference to the Confidential Information; nor do they prevent disclosure required by law, regulation or court order, provided that the Contractor (where lawful and practicable) first notifies the Client. On termination of this Agreement, or on the Client's written request, the Contractor shall promptly return or destroy all Confidential Information in its possession or control and confirm compliance in writing, save that the Contractor may retain one copy solely for legal or regulatory compliance and copies held in routine electronic backups that are not practicable to delete, in each case subject to continuing confidentiality. The obligations in this clause survive termination and continue for five years from the date of disclosure of each item of Confidential Information, and for as long as the relevant information remains a trade secret." },
    { title: "7. Marketing and Portfolio Rights", body: "Neither Party shall use the name, trademarks, or logos of the other Party, or refer publicly to the existence or subject matter of the engagement, without the other Party's prior written consent, such consent not to be unreasonably withheld or delayed. In particular, the Contractor shall not display, publish or otherwise use any Deliverables or project materials in any portfolio, showreel, website or social media without the Client's prior written consent, given that such materials comprise the confidential work of the Client and its clients." },
    { title: "8. Data Protection", body: "The Contractor agrees to comply with all applicable UK data protection laws, including the UK GDPR. The Contractor must implement adequate measures to safeguard personal data and shall not share any such data with third parties." },
    { title: "9. Intellectual Property", body: "The Contractor assigns by present assignment of future rights all Intellectual Property Rights in the Deliverables to the Client with full title guarantee, including any renewals, reversions, extensions or revivals and including the right to take action for past acts of infringement. The Contractor unconditionally and irrevocably waives all moral rights in relation to the Deliverables. The Contractor agrees not to use, replicate, or derive from any proprietary internal tools, systems, or processes developed by the Client, including any elements of the Silvershadow Proprietary App System, either during or after the term of this Agreement." },
    { title: "10. Non-Solicitation", body: "The Contractor agrees not to directly solicit or accept work from any Client of Silvershadow Studio Limited or freelance contributor introduced by the Client for a period of 24 months following termination, without prior written consent." },
    { title: "11. Non-Disparagement", body: "The Contractor agrees not to make or publish any disparaging, defamatory, or negative statements about the Client, its directors, employees, services, or clients, whether during or after the term of this Agreement." },
    { title: "12. Termination", body: "This Agreement may be terminated by either party with 7 days' written notice. The Client may terminate the agreement immediately if the Contractor breaches confidentiality, fails to perform services to a reasonable standard, or acts in a manner that brings the Client into disrepute. Upon termination, the Contractor shall be entitled to payment for all approved work completed up to the termination date." },
    { title: "13. Entire Agreement", body: "This Agreement constitutes the entire agreement between the Parties and supersedes all prior oral or written understandings, including any prior non-disclosure or confidentiality agreement between the Parties relating to the same subject matter. Any changes must be made in writing and signed by both Parties." },
    { title: "14. Governing Law", body: "This Agreement shall be governed by the laws of England and Wales. Any disputes shall be subject to the exclusive jurisdiction of the courts of England." },
    { title: "15. Signatures", body: "IN WITNESS WHEREOF, the parties have executed this Agreement on the date first above written." },
  ];
}

// ── Types ──────────────────────────────────────────────────────────────────────

interface FormData {
  firstName: string; lastName: string; email: string; role: string;
  flatNumber: string; houseNumber: string; streetName: string;
  city: string; postcode: string; country: string;
  rateAmount: string; rateCurrency: string; ratePeriod: string;
  bankName: string; accountHolder: string; sortCode: string; accountNumber: string;
  paymentMethod: string; iban: string; swift: string; paysendLast4: string;
}

// How the freelancer is paid. A UK account, any other bank (IBAN/SWIFT), or
// Paysend — where the card is already saved as a recipient, so only its last
// four digits are kept here to recognise it.
type PaymentMethod = "uk_bank" | "international_bank" | "paysend";
const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "uk_bank", label: "UK bank account" },
  { value: "international_bank", label: "Bank outside the UK" },
  { value: "paysend", label: "Paysend" },
];
const PAYMENT_FIELDS: Record<PaymentMethod, (keyof FormData)[]> = {
  uk_bank: ["bankName", "accountHolder", "sortCode", "accountNumber"],
  international_bank: ["bankName", "accountHolder", "iban", "swift"],
  paysend: ["accountHolder", "paysendLast4"],
};
const BANK_FIELDS: (keyof FormData)[] = ["bankName", "accountHolder", "sortCode", "accountNumber", "iban", "swift", "paysendLast4"];
function methodOf(form: FormData): PaymentMethod {
  if (form.paymentMethod === "uk_bank" || form.paymentMethod === "international_bank" || form.paymentMethod === "paysend") return form.paymentMethod;
  return form.country && form.country !== "United Kingdom" ? "international_bank" : "uk_bank";
}
function requiredFor(form: FormData): (keyof FormData)[] {
  // The rate isn't the member's to fill (it's set by the studio) — a missing one
  // gets its own message rather than "complete all required fields".
  return [...REQUIRED_FIELDS.filter((f) => !BANK_FIELDS.includes(f) && f !== "rateAmount"), ...PAYMENT_FIELDS[methodOf(form)]];
}
function paymentLabel(form: FormData, field: keyof FormData): string {
  if (field === "accountHolder" && methodOf(form) === "paysend") return "Name on card";
  return FIELD_LABELS[field];
}
/** The payment fields for the backend: only the chosen method's, the rest cleared. */
function paymentPayload(form: FormData) {
  const m = methodOf(form);
  const keep = (f: keyof FormData) => (PAYMENT_FIELDS[m].includes(f) ? form[f].trim() : "");
  return {
    paymentMethod: m,
    bankName: keep("bankName"), accountHolder: keep("accountHolder"),
    sortCode: keep("sortCode"), accountNumber: keep("accountNumber"),
    iban: keep("iban").replace(/\s+/g, " "), swift: keep("swift").toUpperCase(),
    paysendLast4: keep("paysendLast4"),
  };
}

type Touched = Partial<Record<keyof FormData, boolean>>;

const REQUIRED_FIELDS: (keyof FormData)[] = [
  "firstName", "lastName", "email",
  "houseNumber", "streetName", "city", "postcode", "country",
  "rateAmount",
  "bankName", "accountHolder", "sortCode", "accountNumber",
];

const FIELD_LABELS: Record<keyof FormData, string> = {
  firstName: "First name", lastName: "Last name", email: "Email address", role: "Role / title",
  flatNumber: "Flat / apartment number", houseNumber: "House / building number",
  streetName: "Street name", city: "City", postcode: "Postcode", country: "Country",
  rateAmount: "Rate amount", rateCurrency: "Currency", ratePeriod: "Period",
  bankName: "Bank name", accountHolder: "Account holder name",
  sortCode: "Sort code", accountNumber: "Account number",
  paymentMethod: "Paid by", iban: "IBAN or account number", swift: "SWIFT / BIC",
  paysendLast4: "Card — last 4 digits",
};

// ── Address builder ────────────────────────────────────────────────────────────

function buildAddress(form: FormData): string {
  const flat   = form.flatNumber.trim() ? `Flat ${form.flatNumber.trim()}` : "";
  const street = [flat, `${form.houseNumber} ${form.streetName}`.trim()].filter(Boolean).join(", ");
  const parts  = [street, form.city.trim(), form.postcode.trim(), form.country.trim()].filter(Boolean);
  return parts.length > 1 ? parts.join(", ") : "—";
}

// ── Countries ──────────────────────────────────────────────────────────────────

const COUNTRIES = [
  "Afghanistan","Albania","Algeria","Andorra","Angola","Argentina","Armenia","Australia",
  "Austria","Azerbaijan","Bahrain","Bangladesh","Belarus","Belgium","Bolivia",
  "Bosnia and Herzegovina","Botswana","Brazil","Bulgaria","Cambodia","Cameroon","Canada",
  "Chile","China","Colombia","Costa Rica","Croatia","Cuba","Cyprus","Czech Republic",
  "Denmark","Dominican Republic","Ecuador","Egypt","Estonia","Ethiopia","Finland","France",
  "Georgia","Germany","Ghana","Greece","Guatemala","Hungary","Iceland","India","Indonesia",
  "Iran","Iraq","Ireland","Israel","Italy","Jamaica","Japan","Jordan","Kazakhstan","Kenya",
  "Kuwait","Latvia","Lebanon","Libya","Lithuania","Luxembourg","Malaysia","Malta","Mexico",
  "Moldova","Monaco","Morocco","Netherlands","New Zealand","Nigeria","North Macedonia",
  "Norway","Oman","Pakistan","Panama","Peru","Philippines","Poland","Portugal","Qatar",
  "Romania","Russia","Saudi Arabia","Serbia","Singapore","Slovakia","Slovenia",
  "South Africa","South Korea","Spain","Sri Lanka","Sweden","Switzerland","Taiwan",
  "Tanzania","Thailand","Tunisia","Turkey","Ukraine","United Arab Emirates",
  "United Kingdom","United States","Uruguay","Uzbekistan","Venezuela","Vietnam","Zimbabwe",
];

// ── Country combobox ───────────────────────────────────────────────────────────

function CountryCombobox({ value, onChange, onBlur, hasError }: {
  value: string; onChange: (v: string) => void; onBlur: () => void; hasError: boolean;
}) {
  const [query, setQuery]   = useState(value);
  const [open, setOpen]     = useState(false);

  useEffect(() => { setQuery(value); }, [value]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter((c) => c.toLowerCase().includes(q));
  }, [query]);

  const handleSelect = (country: string) => { onChange(country); setQuery(country); setOpen(false); onBlur(); };
  const handleInputBlur = () => {
    setTimeout(() => {
      setOpen(false);
      if (!COUNTRIES.includes(query)) setQuery(value);
      onBlur();
    }, 150);
  };

  const borderClass = hasError ? "border-destructive focus:border-destructive" : "border-border focus:border-gold";

  return (
    <div className="relative">
      <input
        type="text" value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => { setQuery(e.target.value); if (!e.target.value) onChange(""); setOpen(true); }}
        onBlur={handleInputBlur}
        placeholder="Search country…" autoComplete="off"
        className={`w-full border-0 border-b bg-transparent py-3 text-foreground focus:outline-none transition-colors text-sm ${borderClass}`}
      />
      {open && filtered.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 max-h-52 overflow-y-auto border border-border bg-background">
          {filtered.map((country) => (
            <button
              key={country} type="button"
              onMouseDown={(e) => { e.preventDefault(); handleSelect(country); }}
              className={`w-full text-left px-4 py-2 font-sans transition-colors hover:bg-muted/30 ${country === value ? "text-gold" : "text-foreground/70 hover:text-foreground"}`}
              style={{ fontSize: 12 }}
            >
              {country}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Shared button styles ────────────────────────────────────────────────────────

const SIGN_BTN = "font-sans uppercase text-background bg-foreground/85 hover:bg-foreground rounded-none inline-flex items-center justify-center transition-opacity duration-300 disabled:opacity-50 disabled:cursor-not-allowed";
const SIGN_BTN_STYLE = { fontSize: "11px", letterSpacing: "0.28em", fontWeight: 500, height: "46px", paddingLeft: "40px", paddingRight: "40px" } as const;
const BACK_BTN = "uppercase text-foreground/45 hover:text-foreground/75 transition-opacity duration-300";
const BACK_BTN_STYLE = { fontSize: "10px", letterSpacing: "0.3em" } as const;

// ── FSA page ───────────────────────────────────────────────────────────────────

function FsaPage({ form, today, onBack, signing, onSign }: {
  form: FormData; today: Date; onBack: () => void; signing: boolean;
  onSign: (sigDataUrl: string) => void;
}) {
  const [accepted, setAccepted]   = useState(false);
  const [showError, setShowError] = useState(false);
  const [sigEmpty, setSigEmpty]   = useState(true);
  const [showSigError, setShowSigError] = useState(false);
  const checkboxRef = useRef<HTMLDivElement>(null);
  const sigPadRef   = useRef<SignaturePadRef>(null);
  const fullName = [form.firstName, form.lastName].filter(Boolean).join(" ") || "—";
  const address  = buildAddress(form);
  const dateStr  = formatOrdinalDate(today);
  const rateNum  = parseFloat(form.rateAmount.replace(/[^0-9.]/g, ""));
  const rateStr  = !isNaN(rateNum) && rateNum > 0 ? `${rateNum.toFixed(2)} ${form.rateCurrency} per ${form.ratePeriod.toLowerCase()}` : "— per —";
  const clauses  = buildFsaClauses(rateStr);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); }, []);

  const handleSign = () => {
    let hasError = false;
    if (!accepted) { setShowError(true); checkboxRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); hasError = true; }
    if (sigEmpty) { setShowSigError(true); hasError = true; }
    if (hasError) return;
    onSign(sigPadRef.current?.toDataURL() ?? "");
  };

  return (
    <div className="min-h-screen bg-background">
      <article className="mx-auto w-full px-6 animate-fade-in" style={{ maxWidth: "680px", paddingTop: "160px", paddingBottom: "180px" }}>
        <header>
          <p className="uppercase text-foreground/50" style={{ fontSize: "10px", letterSpacing: "0.3em", marginBottom: "40px" }}>FSA-2.1</p>
          <h1 className="font-serif font-normal text-foreground/90" style={{ fontSize: "46px", letterSpacing: "-0.005em", lineHeight: 1.05 }}>Freelance Services &amp; Confidentiality Agreement</h1>
          <p className="uppercase text-foreground/45" style={{ fontSize: "10px", letterSpacing: "0.3em", marginTop: "40px" }}>{dateStr}</p>
        </header>
        <section style={{ marginTop: "72px" }}>
          <p className="uppercase text-foreground/45" style={{ fontSize: "10px", letterSpacing: "0.3em", marginBottom: "22px" }}>Parties</p>
          <div className="text-foreground/85" style={{ fontSize: "15px", lineHeight: 1.9 }}>
            <p style={{ marginBottom: "20px" }}>This Freelance Services Agreement is made on {dateStr} by and between:</p>
            <p style={{ marginBottom: "8px" }}><span className="text-foreground/55">Client:</span> Silvershadow Studio Limited, 332 Ladbroke Grove, London, W10 5AD. Company No: 9178937. VAT Number: GB 232 8467 02. ("Client")</p>
            <p style={{ marginBottom: "8px" }} className="text-foreground/45">and</p>
            <p><span className="text-foreground/55">Contractor:</span> {fullName}, {address}. ("Contractor")</p>
          </div>
        </section>
        {clauses.map((clause) => (
          <section key={clause.title} style={{ marginTop: "64px" }}>
            <h3 className="font-sans uppercase text-foreground/75" style={{ fontSize: "12px", letterSpacing: "0.22em", fontWeight: 500, marginBottom: "24px" }}>{clause.title}</h3>
            {clause.title !== "15. Signatures" && (
              <p className="text-foreground/70" style={{ fontSize: "15px", lineHeight: 1.9 }}>{clause.body}</p>
            )}
          </section>
        ))}

        <div style={{ marginTop: "128px" }}>
          <div className="h-px w-full bg-foreground/[0.06]" />

          {/* Signature pad */}
          <div style={{ marginTop: "64px" }}>
            <p className="uppercase text-foreground/45" style={{ fontSize: "10px", letterSpacing: "0.3em", marginBottom: "16px" }}>Your signature *</p>
            <SignaturePad
              ref={sigPadRef}
              onEnd={() => { setSigEmpty(sigPadRef.current?.isEmpty() ?? true); setShowSigError(false); }}
            />
            <div className="flex items-center justify-between mt-2">
              <button
                type="button"
                onClick={() => { sigPadRef.current?.clear(); setSigEmpty(true); }}
                className="text-[10px] uppercase tracking-[0.18em] text-foreground/40 hover:text-foreground/70 transition-colors"
              >
                Clear
              </button>
              {showSigError && sigEmpty && (
                <p className="text-foreground/55 uppercase" style={{ fontSize: "10px", letterSpacing: "0.22em" }}>Signature is required.</p>
              )}
            </div>
          </div>

          <div ref={checkboxRef} style={{ marginTop: "40px" }}>
            <label className="flex items-start gap-5 cursor-pointer">
              <Checkbox
                checked={accepted}
                onCheckedChange={(v) => { setAccepted(v === true); if (v === true) setShowError(false); }}
                className="mt-[6px] h-[14px] w-[14px] shrink-0 rounded-none border-foreground/40 data-[state=checked]:bg-foreground/85 data-[state=checked]:border-foreground/85 data-[state=checked]:text-background"
              />
              <span className="text-foreground/85" style={{ fontSize: "15px", lineHeight: 1.75 }}>
                I have read and agree to the Freelance Services & Confidentiality Agreement above. I understand that by clicking Sign Agreement, a PDF of the signed agreement will be generated and stored as a record of my acceptance.
              </span>
            </label>
            {showError && !accepted && (
              <p className="text-foreground/55 uppercase" style={{ fontSize: "10px", letterSpacing: "0.22em", marginTop: "18px", marginLeft: "34px" }}>Acceptance is required to proceed.</p>
            )}
          </div>

          <div style={{ marginTop: "56px" }}>
            <button onClick={handleSign} disabled={signing} className={SIGN_BTN} style={SIGN_BTN_STYLE}>
              {signing ? <><BrandLoader size="sm" className="h-3 w-3 mr-2" />Signing…</> : "Sign Agreement"}
            </button>
            <p className="text-foreground/45" style={{ marginTop: "32px", fontSize: "12px", lineHeight: 1.75, maxWidth: "52ch" }}>
              On acceptance, a binding PDF of the agreement will be generated, timestamped, and stored in your Documents.
            </p>
          </div>
          <div style={{ marginTop: "64px" }}>
            <button onClick={onBack} className={BACK_BTN} style={BACK_BTN_STYLE}>Back to details</button>
          </div>
        </div>
      </article>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function Onboarding() {
  const navigate  = useNavigate();
  const { toast } = useToast();
  const { user, refreshProfileStatus } = useAuth();
  const today = useMemo(() => new Date(), []);

  const [page, setPage]       = useState<1 | 2>(1);
  const [signing, setSigning] = useState(false);

  // Address, rate and bank details are a lot to do in one sitting, often on a
  // phone in a second language. Closing the tab used to cost the lot — which is
  // how "later" becomes "never".
  const DRAFT_KEY = `ssr:onboarding:${user?.id ?? "anon"}`;
  const [form, setForm] = useState<FormData>(() => {
    const blank: FormData = {
      firstName: "", lastName: "", email: user?.email ?? "",
      role: "",
      flatNumber: "", houseNumber: "", streetName: "", city: "", postcode: "", country: "",
      rateAmount: "10", rateCurrency: "USD", ratePeriod: "hour",
      bankName: "", accountHolder: "", sortCode: "", accountNumber: "",
      paymentMethod: "", iban: "", swift: "", paysendLast4: "",
    };
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      // The email is always the session's, never the draft's — it's what the
      // worked days and invoices are matched on.
      if (raw) return { ...blank, ...JSON.parse(raw), email: user?.email ?? "" };
    } catch { /* no draft, or unreadable — start blank */ }
    return blank;
  });
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [touched, setTouched] = useState<Touched>({});
  // Pre-signed members proofread & confirm instead of signing (their paper
  // agreement is already on file). Employees additionally have no rate/earnings.
  const [preSignedMode, setPreSignedMode] = useState(false);
  const [isEmployee, setIsEmployee] = useState(false);
  const [confirming, setConfirming] = useState(false);

  // Prefill from the invite (accounts.team_role/position) and, for a pre-signed
  // member, from their existing profile. The role is shown, never chosen.
  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: memberData }, { data: profileData }] = await Promise.all([
        supabase.from("account_members").select("accounts(team_role, employment_type, position, team_rate_amount, team_rate_currency, team_rate_period)").eq("user_id", user.id).maybeSingle(),
        supabase.from("freelancer_profiles").select("first_name, last_name, email, role, onboarding_confirmed, flat_number, house_number, street_name, city, postcode, country, bank_name, account_holder, sort_code, account_number, payment_method, iban, swift, paysend_card_last4, day_rate, rate_currency, rate_period").eq("user_id", user.id).maybeSingle(),
      ]);
      const acct = (memberData as { accounts?: { team_role?: string | null; employment_type?: string | null; position?: string | null; team_rate_amount?: number | null; team_rate_currency?: string | null; team_rate_period?: string | null } } | null)?.accounts;
      const preset = acct?.team_role || acct?.position || null;
      // Always the studio's value — never a role left over in a saved draft.
      setForm((f) => ({ ...f, role: preset ?? (profileData as { role?: string | null } | null)?.role ?? "" }));
      setIsEmployee(acct?.employment_type === "employee");
      const p = profileData as Record<string, any> | null;
      // The rate is the studio's too (Fred, 1 Dec 2026): the account's rate, else
      // the one already on the profile — never a member's typing or a draft.
      const studioRate = acct?.team_rate_amount != null
        ? { amount: String(acct.team_rate_amount), currency: acct.team_rate_currency || "GBP", period: acct.team_rate_period || "day" }
        : p?.day_rate != null ? { amount: String(p.day_rate), currency: p.rate_currency || "GBP", period: p.rate_period || "day" } : null;
      setForm((f) => ({ ...f, rateAmount: studioRate?.amount ?? "", rateCurrency: studioRate?.currency ?? "GBP", ratePeriod: studioRate?.period ?? "day" }));
      if (p && p.onboarding_confirmed === false) {
        setPreSignedMode(true);
        setForm((f) => ({
          ...f,
          firstName: p.first_name ?? f.firstName,
          lastName: p.last_name ?? f.lastName,
          email: p.email ?? f.email,
          role: preset ?? p.role ?? "",
          flatNumber: p.flat_number ?? f.flatNumber,
          houseNumber: p.house_number ?? f.houseNumber,
          streetName: p.street_name ?? f.streetName,
          city: p.city ?? f.city,
          postcode: p.postcode ?? f.postcode,
          country: p.country ?? f.country,
          bankName: p.bank_name ?? f.bankName,
          accountHolder: p.account_holder ?? f.accountHolder,
          sortCode: p.sort_code ?? f.sortCode,
          accountNumber: p.account_number ?? f.accountNumber,
          paymentMethod: p.payment_method ?? f.paymentMethod,
          iban: p.iban ?? f.iban,
          swift: p.swift ?? f.swift,
          paysendLast4: p.paysend_card_last4 ?? f.paysendLast4,
          // Before the payment choice existed, people abroad typed their IBAN into
          // "account number" and SWIFT into "sort code" — carry them across.
          ...(!p.payment_method && p.country && p.country !== "United Kingdom" && !p.iban && !p.swift
            ? { iban: p.account_number ?? "", swift: p.sort_code ?? "" } : {}),
        }));
      }
    })();
  }, [user]);

  const showError = (field: keyof FormData) =>
    !!touched[field] && requiredFor(form).includes(field) && !form[field].trim();

  const handleBlur   = (field: keyof FormData) => setTouched((p) => ({ ...p, [field]: true }));
  const handleChange = (field: keyof FormData, value: string) => setForm((p) => ({ ...p, [field]: value }));

  /** Keep the draft on this device. Deliberately NOT the server: bank details
   *  and an address have no business being stored half-entered against an
   *  account that hasn't finished being set up. */
  const saveDraft = useCallback(() => {
    try {
      const { email: _drop, ...rest } = form;
      localStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
      setSavedAt(new Date());
    } catch { /* private browsing — the button just does nothing visible */ }
  }, [form, DRAFT_KEY]);

  // Also saved quietly as he types, so closing the tab without pressing
  // anything still costs him nothing.
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const { email: _drop, ...rest } = form;
        if (Object.values(rest).some((v) => String(v).trim())) localStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
      } catch { /* ignore */ }
    }, 800);
    return () => clearTimeout(t);
  }, [form, DRAFT_KEY]);

  const borderFor = (field: keyof FormData) =>
    showError(field) ? "border-[#F0544C]/60" : "border-white/10";

  // A field you can see the edges of. The old underline-only treatment left the
  // form looking like unstyled text on a dark page — the empty boxes in Fred's
  // screenshot are simply invisible inputs.
  const FIELD_BASE =
    "w-full rounded-md border bg-black/25 px-3.5 py-2.5 text-sm text-strong placeholder:text-white/25 " +
    "transition-colors focus:outline-none focus:border-[#C9A96A]/50";
  const inputClass  = (field: keyof FormData) => `${FIELD_BASE} ${borderFor(field)}`;
  const selectClass = (field: keyof FormData) => `${FIELD_BASE} appearance-none cursor-pointer ${borderFor(field)}`;

  function handleNext() {
    const required = requiredFor(form);
    const allTouched = required.reduce((a, f) => ({ ...a, [f]: true }), {} as Touched);
    setTouched(allTouched);
    const missing = required.filter((f) => !form[f].trim());
    if (missing.length > 0) {
      toast({ title: "Please complete all required fields", variant: "destructive" });
      const el = document.querySelector(`[data-field="${missing[0]}"]`) as HTMLElement | null;
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (methodOf(form) === "paysend" && !/^\d{4}$/.test(form.paysendLast4.trim())) {
      toast({ title: "Enter the last 4 digits of your card", variant: "destructive" });
      return;
    }
    const rateNum = parseFloat(form.rateAmount.replace(/[^0-9.]/g, ""));
    if (!isEmployee && (isNaN(rateNum) || rateNum <= 0)) { toast({ title: "Your rate hasn't been set yet", description: "Silver Shadow Studio will set it, then you can continue.", variant: "destructive" }); return; }
    setPage(2);
  }

  // Pre-signed members: proofread → confirm (no signature), then enter the portal.
  async function handleConfirm() {
    const required = requiredFor(form).filter((f) => !(isEmployee && f === "rateAmount"));
    const allTouched = required.reduce((a, f) => ({ ...a, [f]: true }), {} as Touched);
    setTouched(allTouched);
    const missing = required.filter((f) => !form[f].trim());
    if (missing.length > 0) {
      toast({ title: "Please complete all required fields", variant: "destructive" });
      const el = document.querySelector(`[data-field="${missing[0]}"]`) as HTMLElement | null;
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (methodOf(form) === "paysend" && !/^\d{4}$/.test(form.paysendLast4.trim())) {
      toast({ title: "Enter the last 4 digits of your card", variant: "destructive" });
      return;
    }
    const rateNum = parseFloat(form.rateAmount.replace(/[^0-9.]/g, ""));
    if (!isEmployee && (isNaN(rateNum) || rateNum <= 0)) { toast({ title: "Your rate hasn't been set yet", description: "Silver Shadow Studio will set it, then you can continue.", variant: "destructive" }); return; }
    setConfirming(true);
    try {
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      const { error } = await supabase.functions.invoke("complete-team-onboarding", {
        body: {
          role:          form.role.trim(),
          rateAmount:    isNaN(rateNum) ? 0 : rateNum,
          rateCurrency:  form.rateCurrency,
          ratePeriod:    form.ratePeriod,
          flatNumber:    form.flatNumber.trim() || undefined,
          houseNumber:   form.houseNumber.trim(),
          streetName:    form.streetName.trim(),
          city:          form.city.trim(),
          postcode:      form.postcode.trim(),
          country:       form.country.trim(),
          ...paymentPayload(form),
        },
      });
      if (error) throw error;
      await refreshProfileStatus();
      toast({ title: "You're all set" });
      navigate(isEmployee ? "/documents" : "/earnings");
    } catch (err: any) {
      toast({ title: "Could not save your details", description: err.message, variant: "destructive" });
    } finally {
      setConfirming(false);
    }
  }

  async function handleSign(sigDataUrl: string) {
    setSigning(true);
    try {
      const rateNum = parseFloat(form.rateAmount.replace(/[^0-9.]/g, ""));
      const { error } = await supabase.functions.invoke("sign-freelancer-documents", {
        body: {
          firstName:     form.firstName.trim(),
          lastName:      form.lastName.trim(),
          email:         form.email.trim(),
          role:          form.role.trim(),
          rateAmount:    rateNum,
          rateCurrency:  form.rateCurrency,
          ratePeriod:    form.ratePeriod,
          flatNumber:    form.flatNumber.trim() || undefined,
          houseNumber:   form.houseNumber.trim(),
          streetName:    form.streetName.trim(),
          city:          form.city.trim(),
          postcode:      form.postcode.trim(),
          country:       form.country.trim(),
          ...paymentPayload(form),
          signature_image_base64: sigDataUrl || undefined,
        },
      });
      if (error) throw error;
      await refreshProfileStatus();
      toast({ title: "Agreement signed" });
      navigate("/documents");
    } catch (err: any) {
      toast({ title: "Signing failed", description: err.message, variant: "destructive" });
    } finally {
      setSigning(false);
    }
  }

  if (page === 2) return <FsaPage form={form} today={today} onBack={() => setPage(1)} signing={signing} onSign={handleSign} />;

  // ── Page 1: form ──────────────────────────────────────────────────────────────

  return (
    <div className="ssr-shell min-h-screen">
      <OnboardingGuide copy={GUIDE_DETAILS} />
      {/* The same 16px frame a normal panel page has — grey showing as a thin
          border, not a wide margin. There's no sidebar here, so it's 16 on all
          four sides rather than the usual three. */}
      <div style={{ padding: 16 }}>
        {/* The panel is capped and centred rather than full-width with the
            content floating inside it — so the 34px .ssr-panel already keeps
            IS the gap between its edge and each section, left and right.
            672px of content (max-w-2xl) + 34 either side. */}
        <div
          className="ssr-panel ssr-panel--team min-h-[calc(100vh-32px)]"
          // The margins must be inline: .ssr-panel sets margin-left: 0 in the
          // stylesheet and outranks Tailwind's mx-auto, which pinned the panel
          // to the left however it was classed.
          style={{ maxWidth: 740, marginLeft: "auto", marginRight: "auto" }}
        >
      <div>
        <div className="mb-12 animate-fade-in">
          <div className="mb-4 flex items-center gap-3">
            <div className="h-px w-12 bg-gold-muted" />
            <span className="text-label-gold">{preSignedMode ? "Confirm" : "Join the studio"}</span>
          </div>
          <h1 className="text-3xl font-normal tracking-[-0.01em] text-strong">
            {preSignedMode ? "Confirm your details" : "Tell us who you are"}
          </h1>
          <p className="mt-3 text-sm text-recessive">
            {preSignedMode
              ? "Your agreement is already signed — check everything is right and confirm."
              : "Once, and about five minutes. This is what lets the studio pay you correctly and raise your invoices for you."}
          </p>
        </div>

        <div className="space-y-14 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          {/* 01 Personal Details */}
          <section className="ssr-zone">
            <div className="mb-7 flex items-center gap-3 border-b border-white/[0.07] pb-3"><div className="h-px w-6 bg-gold-muted" /><span className="text-label">01 — Personal Details</span></div>
            <div className="space-y-7">
              {(["firstName", "lastName", "email"] as const).map((field) => (
                <div key={field} className="space-y-1.5" data-field={field}>
                  <label className="text-[9px] uppercase tracking-[0.2em] text-white/40">
                    {FIELD_LABELS[field]}{REQUIRED_FIELDS.includes(field) && <span className="ml-1 text-gold">*</span>}
                  </label>
                  <input
                    type={field === "email" ? "email" : "text"} value={form[field]}
                    onChange={(e) => handleChange(field, e.target.value)} onBlur={() => handleBlur(field)}
                    readOnly={field === "email"}
                    className={inputClass(field) + (field === "email" ? " opacity-50 cursor-default" : "")}
                  />
                  {field === "email" && (
                    <p className="font-sans text-foreground/35" style={{ fontSize: 10 }}>
                      This is the address we invited you on — your worked days and invoices are matched to it.
                    </p>
                  )}
                  {showError(field) && <p className="font-sans text-destructive" style={{ fontSize: 10 }}>Required</p>}
                </div>
              ))}
              <div className="space-y-1.5" data-field="role">
                <label className="text-[9px] uppercase tracking-[0.2em] text-white/40">
                  {FIELD_LABELS.role}{REQUIRED_FIELDS.includes("role") && <span className="ml-1 text-gold">*</span>}
                </label>
                {/* Set by the studio — a member never chooses their own role. */}
                <p className={`w-full rounded-md border border-white/[0.06] bg-black/15 px-3.5 py-2.5 text-sm ${form.role ? "text-white/60" : "text-white/30"}`}>{form.role || "Set by Silver Shadow Studio"}</p>
              </div>
            </div>
          </section>

          {/* 02 Address */}
          <section className="ssr-zone">
            <div className="mb-7 flex items-center gap-3 border-b border-white/[0.07] pb-3"><div className="h-px w-6 bg-gold-muted" /><span className="text-label">02 — Address</span></div>
            <div className="space-y-7">
              {(["flatNumber", "houseNumber", "streetName", "city", "postcode"] as const).map((field) => (
                <div key={field} className="space-y-1.5" data-field={field}>
                  <label className="text-[9px] uppercase tracking-[0.2em] text-white/40">
                    {FIELD_LABELS[field]}{REQUIRED_FIELDS.includes(field) && <span className="ml-1 text-gold">*</span>}
                  </label>
                  <input type="text" value={form[field]} onChange={(e) => handleChange(field, e.target.value)} onBlur={() => handleBlur(field)} className={inputClass(field)} />
                  {showError(field) && <p className="font-sans text-destructive" style={{ fontSize: 10 }}>Required</p>}
                </div>
              ))}
              <div className="space-y-1.5" data-field="country">
                <label className="text-[9px] uppercase tracking-[0.2em] text-white/40">{FIELD_LABELS.country} <span className="text-gold">*</span></label>
                <CountryCombobox value={form.country} onChange={(v) => handleChange("country", v)} onBlur={() => handleBlur("country")} hasError={showError("country")} />
                {showError("country") && <p className="font-sans text-destructive" style={{ fontSize: 10 }}>Required</p>}
              </div>
            </div>
          </section>

          {/* 03 Rate — employees are salaried, no per-work rate */}
          {!isEmployee && (
          <section className="ssr-zone">
            <div className="mb-7 flex items-center gap-3 border-b border-white/[0.07] pb-3"><div className="h-px w-6 bg-gold-muted" /><span className="text-label">03 — Rate</span></div>
            <div className="space-y-1.5" data-field="rateAmount">
              <label className="text-[9px] uppercase tracking-[0.2em] text-white/40">Your rate</label>
              {(() => {
                const n = parseFloat(form.rateAmount);
                return !isNaN(n) && n > 0 ? (
                  <p className="font-serif text-xl text-white/90">{n.toFixed(2)} {form.rateCurrency} <span className="font-sans text-sm text-white/50">per {form.ratePeriod}</span></p>
                ) : (
                  <p className="font-sans text-sm text-white/60">Not set yet. Silver Shadow Studio will set your rate, then you can continue.</p>
                );
              })()}
              <p className="font-sans text-white/35" style={{ fontSize: 10 }}>Set by Silver Shadow Studio. If it doesn't look right, tell us before signing.</p>
            </div>
          </section>
          )}

          {/* 04 Bank Details */}
          <section className="ssr-zone">
            <div className="mb-7 flex items-center gap-3 border-b border-white/[0.07] pb-3"><div className="h-px w-6 bg-gold-muted" /><span className="text-label">04 — Bank Details</span></div>
            <div className="space-y-7">
              <div className="space-y-2.5">
                <label className="text-[9px] uppercase tracking-[0.2em] text-white/40">How would you like to be paid? <span className="text-gold">*</span></label>
                <div className="flex flex-wrap gap-2">
                  {PAYMENT_METHODS.map((m) => {
                    const active = methodOf(form) === m.value;
                    return (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => handleChange("paymentMethod", m.value)}
                        className={`rounded-sm px-3.5 py-2 text-[10px] uppercase tracking-[0.18em] transition-colors ${active ? "bg-[rgba(211,180,124,0.2)] text-[#ecd39c]" : "bg-white/[0.04] text-white/50 hover:text-white/80"}`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
                {methodOf(form) === "paysend" && (
                  <p className="font-sans text-white/45" style={{ fontSize: 11, lineHeight: 1.6 }}>
                    We'll keep paying you through Paysend, to the card you've already received payments on. For your security we only keep the last four digits here, so we can recognise it.
                  </p>
                )}
                {methodOf(form) === "international_bank" && (
                  <p className="font-sans text-white/45" style={{ fontSize: 11, lineHeight: 1.6 }}>
                    Your bank's details for international transfers. The IBAN, or your account number if your country doesn't use IBANs.
                  </p>
                )}
              </div>
              {PAYMENT_FIELDS[methodOf(form)].map((field) => (
                <div key={field} className="space-y-1.5" data-field={field}>
                  <label className="text-[9px] uppercase tracking-[0.2em] text-white/40">{paymentLabel(form, field)} <span className="text-gold">*</span></label>
                  <input
                    type="text"
                    value={form[field]}
                    onChange={(e) => handleChange(field, field === "paysendLast4" ? e.target.value.replace(/\D/g, "").slice(0, 4) : e.target.value)}
                    onBlur={() => handleBlur(field)}
                    inputMode={field === "paysendLast4" ? "numeric" : undefined}
                    maxLength={field === "paysendLast4" ? 4 : undefined}
                    placeholder={field === "paysendLast4" ? "1234" : undefined}
                    className={inputClass(field)}
                  />
                  {showError(field) && <p className="font-sans text-destructive" style={{ fontSize: 10 }}>Required</p>}
                </div>
              ))}
            </div>
          </section>

          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={saveDraft}
              className="text-[10px] uppercase tracking-[0.18em] text-white/40 transition-colors hover:text-[#ecd39c]"
            >
              Save and come back later
            </button>
            {savedAt && (
              <span className="text-[10px] text-white/30">
                Saved · {savedAt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
          </div>

          {preSignedMode ? (
            <button onClick={handleConfirm} disabled={confirming} className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#C9A96A] text-[#1a1013] py-4 font-sans font-medium uppercase hover:bg-[#ecd39c] transition-colors disabled:opacity-50" style={{ fontSize: 10, letterSpacing: "0.22em" }}>
              {confirming ? <><BrandLoader size="sm" className="h-3 w-3 mr-2" />Saving…</> : "Confirm & Enter Portal"}
            </button>
          ) : (
            <button onClick={handleNext} className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#C9A96A] text-[#1a1013] py-4 font-sans font-medium uppercase hover:bg-[#ecd39c] transition-colors" style={{ fontSize: 10, letterSpacing: "0.22em" }}>
              Next — Review Agreements
            </button>
          )}
        </div>
      </div>
        </div>
      </div>
    </div>
  );
}
