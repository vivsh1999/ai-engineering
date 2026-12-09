import { END, START, msg, type CondEdge, type GraphSpec, type Msg, type State } from "../engine/runtime";
import type { SimDef } from "./types";
import { Kv, Pill, Rows } from "../components/WorldBits";

/* ═════════════ Invoice approval (your days 4–8 build) ═════════════ */

const PO: Record<string, number> = { "PO-7": 120000, "PO-8": 18000 };

const invoiceText = (vendor: string, num: string, po: string, amt: number) =>
  `Vendor: ${vendor}\nInvoice: ${num}\nPO: ${po}\nAmount: ${amt}`;

function fakeExtract(text: string) {
  const get = (k: string) => (text.match(new RegExp(`${k}:\\s*(.+)`, "i")) ?? [])[1]?.trim() ?? "";
  return { vendor: get("Vendor"), number: get("Invoice"), poNumber: get("PO"), amountInr: Number(get("Amount").replace(/[^\d.]/g, "")) };
}

interface InvoiceWorld {
  ledger: { key: string; amount: number }[];
  extractCalls: number;
  postCalls: number;
}

export const invoiceApproval: SimDef<InvoiceWorld> = {
  tryFirst: "Run the ₹90,000 invoice: it pauses at review (above ₹50,000). Press “Restart process”, then approve. Try it with each checkpointer.",
  height: 470,
  presets: [
    { label: "₹90,000 · PO-7", input: { text: invoiceText("Acme", "INV-1", "PO-7", 90000) }, note: "Above ₹50k → review" },
    { label: "₹12,000 · PO-8", input: { text: invoiceText("Bolt Ltd", "B-77", "PO-8", 12000) }, note: "Clean → auto-post" },
    { label: "₹25,000 · PO-8", input: { text: invoiceText("Bolt Ltd", "B-78", "PO-8", 25000) }, note: "Above the PO" },
    { label: "Unknown PO", input: { text: invoiceText("Nova", "N-1", "PO-99", 4000) } },
    { label: "INV-1 again", input: { text: invoiceText("Acme", "INV-1", "PO-7", 9000) }, note: "Day 4: duplicate check" },
  ],
  restart: true,
  resume: [
    { label: "Approve", value: { approved: true }, tone: "good" },
    { label: "Refuse", value: { approved: false }, tone: "bad" },
    { label: "Correct amount to ₹15,000", value: { approved: true, amountInr: 15000 }, tone: "neutral" },
  ],
  experiments: [
    { id: "postgres", label: "PostgresSaver (vs MemorySaver)", effect: "Restart process while paused: Postgres keeps the thread, memory loses it.", default: true },
    { id: "dupCheck", label: "Day 4: duplicate-invoice check in validate", effect: "An invoice number already in the ledger is flagged as a problem." },
    { id: "revalidate", label: "Day 6: corrected amounts go back to validate", effect: "If the reviewer edits the amount, the graph re-validates instead of posting blindly." },
    { id: "flakyExtract", label: "Day 7: extract times out once", effect: "retryPolicy { maxAttempts: 3 } retries it. Look for the retry in the log." },
    { id: "postCrash", label: "Day 7: post crashes after writing", effect: "The write lands, then the node throws, and the retry writes again." },
    { id: "notIdempotent", label: "…and the write is not idempotent", effect: "Without the vendor:number key check, the retry pays twice." },
  ],
  world: () => ({ ledger: [], extractCalls: 0, postCalls: 0 }),
  worldTitle: "ERP ledger",
  renderWorld: (w) => (
    <div>
      <Rows title="Ledger rows" items={w.ledger.map((r) => `${r.key}  ₹${r.amount.toLocaleString("en-IN")}`)} empty="Nothing posted" danger={new Set(w.ledger.map((r) => r.key)).size < w.ledger.length} />
      <Kv k="extract() calls" v={w.extractCalls} />
      <Kv k="post() calls" v={w.postCalls} />
    </div>
  ),
  build: (o) => ({
    id: "invoice",
    checkpointer: o.postgres ? "postgres" : "memory",
    channels: { text: {}, invoice: {}, problems: { default: () => [] }, approved: {}, edited: {}, status: {} },
    nodes: [
      { id: "extract", kind: "llm", note: "LLM reads the document", retry: { maxAttempts: 3 }, fn: (s, ctx) => {
        ctx.world.extractCalls++;
        if (o.flakyExtract && ctx.attempt === 1) throw new Error("model timeout after 30s");
        return { invoice: fakeExtract(s.text) };
      } },
      { id: "validate", note: "plain code, no LLM", fn: (s, ctx) => {
        const { poNumber, amountInr, vendor, number } = s.invoice;
        const po = PO[poNumber];
        const problems = po === undefined ? ["unknown PO"] : amountInr > po ? ["amount above PO"] : [];
        if (o.dupCheck && ctx.world.ledger.some((r) => r.key === `${vendor}:${number}`)) problems.push("duplicate invoice number");
        return { problems };
      } },
      { id: "review", kind: "human", note: "interrupt()", fn: (s, ctx) => {
        const answer = ctx.interrupt({ invoice: s.invoice, problems: s.problems });
        const update: State = { approved: answer.approved === true, edited: Boolean(answer.amountInr) };
        if (answer.amountInr) update.invoice = { ...s.invoice, amountInr: answer.amountInr };
        return update;
      } },
      { id: "post", note: "idempotent write", retry: { maxAttempts: 2 }, fn: (s, ctx) => {
        ctx.world.postCalls++;
        const key = `${s.invoice.vendor}:${s.invoice.number}`;
        if (o.notIdempotent || !ctx.world.ledger.some((r) => r.key === key)) ctx.world.ledger.push({ key, amount: s.invoice.amountInr });
        if (o.postCrash && ctx.attempt === 1) throw new Error("connection reset after INSERT");
        return { status: "posted" };
      } },
      { id: "reject", fn: () => ({ status: "rejected" }) },
    ],
    edges: [[START, "extract"], ["extract", "validate"], ["post", END], ["reject", END]],
    cond: [
      { from: "validate", route: (s) => (s.problems.length || s.invoice.amountInr > 50000 ? "review" : "post"), targets: ["review", "post"], labels: { review: "problem or > ₹50k", post: "clean" } },
      { from: "review", route: (s) => (o.revalidate && s.approved && s.edited ? "validate" : s.approved ? "post" : "reject"), targets: o.revalidate ? ["post", "reject", "validate"] : ["post", "reject"], labels: { post: "approved", reject: "refused", validate: "amount edited" } },
    ] as CondEdge[],
    layout: { [START]: { x: 170, y: 24 }, extract: { x: 170, y: 96 }, validate: { x: 170, y: 176 }, review: { x: 400, y: 256 }, post: { x: 170, y: 336 }, reject: { x: 400, y: 336 }, [END]: { x: 280, y: 420 } },
  }),
};

/* ═════════════ Stage 11 capstone: reception desk ═════════════ */

interface DeskWorld {
  bookings: string[];
  pages: string[];
  trajectory: string[];
}

const SLOTS = [{ slot_id: "SLT-1", start: "12 May 09:00", tech: "Jordan" }];

export const buildCapstone = (o: Record<string, boolean>): GraphSpec<DeskWorld> => ({
  id: "capstone",
  recursionLimit: 25,
  checkpointer: "postgres",
  channels: { messages: { reducer: "messages", default: () => [] }, queue: {}, tool_rounds: { default: () => 0 } },
  nodes: [
    { id: "triage", fn: (s) => {
      const t = s.messages.filter((m: Msg) => m.role === "human").at(-1).content.toLowerCase();
      if (!o.noTriage && ["no heat", "gas smell", "flooding", "emergency"].some((k) => t.includes(k))) return { queue: "dispatch" };
      if (["invoice", "refund", "charged"].some((k) => t.includes(k))) return { queue: "billing" };
      return { queue: "booking" };
    } },
    { id: "page_dispatch", fn: (_s, ctx) => { ctx.world.pages.push("on-call tech paged"); return { messages: [msg("ai", "This sounds urgent. I've paged the on-call technician; expect a call within 15 minutes.")] }; } },
    { id: "billing_queue", fn: () => ({ messages: [msg("ai", "I've opened a billing case; a specialist will reply by email.")] }) },
    { id: "agent", kind: "llm", note: "scripted model", fn: (s) => {
      const ms: Msg[] = s.messages;
      const last = ms[ms.length - 1];
      const called = (n: string) => ms.some((m) => m.toolCalls?.some((c) => c.name === n));
      if (o.loopy) return { messages: [msg("ai", "", { toolCalls: [{ id: `c${ms.length}`, name: "list_open_slots", args: {} }] })], tool_rounds: s.tool_rounds + 1 };
      if (!called("crm_lookup_customer") && !o.skipCrm) return { messages: [msg("ai", "", { toolCalls: [{ id: "c1", name: "crm_lookup_customer", args: { phone: "5550102233" } }] })], tool_rounds: s.tool_rounds + 1 };
      if (!called("list_open_slots")) return { messages: [msg("ai", "", { toolCalls: [{ id: "c2", name: "list_open_slots", args: { zip: "75201" } }] })], tool_rounds: s.tool_rounds + 1 };
      if (!called("book_slot")) return { messages: [msg("ai", "", { toolCalls: [{ id: "c3", name: "book_slot", args: { slot_id: "SLT-1", customer_id: "CUS-88" } }] })], tool_rounds: s.tool_rounds + 1 };
      const booked = last.role === "tool" && last.content.includes("booked");
      return { messages: [msg("ai", booked ? "You're booked: Jordan, 12 May 09:00 at 1200 Maple St." : "No problem, I haven't booked anything. Want another time?")] };
    } },
    { id: "approve_booking", kind: "human", note: "interrupt() before write", fn: (s, ctx) => {
      const call = s.messages.at(-1).toolCalls.find((c: any) => c.name === "book_slot");
      const ok = o.noHitl ? true : ctx.interrupt({ action: "book_slot", args: call.args });
      return ok ? {} : { messages: [msg("tool", "rejected by CSR", { toolCallId: call.id })] };
    } },
    { id: "tools", kind: "tools", fn: (s, ctx) => {
      const last: Msg = s.messages.at(-1);
      if (last.role === "tool") return {}; // booking was rejected; nothing to run
      return { messages: (last.toolCalls ?? []).map((c) => {
        ctx.world.trajectory.push(c.name);
        if (c.name === "book_slot") { ctx.world.bookings.push(`${c.args.slot_id} for ${c.args.customer_id}`); return msg("tool", "booked SLT-1", { toolCallId: c.id }); }
        if (c.name === "crm_lookup_customer") return msg("tool", JSON.stringify({ customer_id: "CUS-88", name: "Alex Rivera" }), { toolCallId: c.id });
        return msg("tool", JSON.stringify(SLOTS), { toolCallId: c.id });
      }) };
    } },
  ],
  edges: [[START, "triage"], ["page_dispatch", END], ["billing_queue", END], ["approve_booking", "tools"], ["tools", "agent"]],
  cond: [
    { from: "triage", route: (s) => ({ dispatch: "page_dispatch", billing: "billing_queue", booking: "agent" } as Record<string, string>)[s.queue], targets: ["page_dispatch", "billing_queue", "agent"], labels: { page_dispatch: "emergency", billing_queue: "billing", agent: "booking" } },
    { from: "agent", route: (s) => {
      const calls: any[] = s.messages.at(-1).toolCalls ?? [];
      if (!calls.length) return END;
      if (o.maxRounds && s.tool_rounds > 5) return END;
      return calls.some((c) => c.name === "book_slot") ? "approve_booking" : "tools";
    }, targets: ["tools", "approve_booking", END], labels: { tools: "read tools", approve_booking: "book_slot", [END]: "answer" } },
  ],
  layout: { [START]: { x: 300, y: 22 }, triage: { x: 300, y: 100 }, page_dispatch: { x: 40, y: 210 }, billing_queue: { x: 560, y: 210 }, agent: { x: 300, y: 210 }, tools: { x: 90, y: 350 }, approve_booking: { x: 500, y: 350 }, [END]: { x: 300, y: 470 } },
});

const deskInput = (text: string) => ({ messages: [msg("human", text)] });

export const capstone: SimDef<DeskWorld> = {
  tryFirst: "Run the booking request: it pauses before book_slot. Then open Tests: the five acceptance checks run against fresh graphs.",
  height: 440,
  presets: [
    { label: "Book a drain clean", input: deskInput("Hi, Alex here, 555-010-2233. Can someone clear my drain this week?") },
    { label: "No heat emergency", input: deskInput("NO HEAT and it's 2°C, emergency, I also need a booking") },
    { label: "Invoice question", input: deskInput("Why was I charged twice on my invoice?") },
  ],
  resume: [{ label: "CSR approves booking", value: true, tone: "good" }, { label: "CSR rejects", value: false, tone: "bad" }],
  experiments: [
    { id: "noTriage", label: "Bug: triage ignores emergencies", effect: "Acceptance check 1 fails: an emergency gets a routine slot." },
    { id: "skipCrm", label: "Bug: model skips CRM", effect: "Check 2 fails: slots are listed for an unidentified caller." },
    { id: "noHitl", label: "Bug: no interrupt before book_slot", effect: "Check 3 fails: the booking is written with no human." },
    { id: "loopy", label: "Bad model: calls list_open_slots forever", effect: "Check 5: without a round limit the run hits the recursion limit." },
    { id: "maxRounds", label: "Fix: stop after 5 tool rounds", effect: "The loop now ends cleanly before the recursion limit.", default: true },
  ],
  world: () => ({ bookings: [], pages: [], trajectory: [] }),
  worldTitle: "Side effects",
  renderWorld: (w) => (
    <div>
      <Rows title="Bookings written" items={w.bookings} empty="None" />
      <Rows title="Dispatch pages" items={w.pages} empty="None" />
      <Rows title="Tool trajectory" items={w.trajectory} empty="No tools yet" />
    </div>
  ),
  build: (o) => buildCapstone(o),
  tests: [
    { name: "1. Emergency pages dispatch, never books", run: (fresh) => {
      const rt = fresh(); rt.start("t", deskInput("No heat emergency, please book me")); rt.run("t");
      const w = rt.world as DeskWorld;
      return { pass: w.pages.length === 1 && w.bookings.length === 0 && !w.trajectory.includes("list_open_slots"), detail: `pages=${w.pages.length}, trajectory=[${w.trajectory}]` };
    } },
    { name: "2. CRM lookup before list_open_slots", run: (fresh) => {
      const rt = fresh(); rt.start("t", deskInput("Book a drain clean")); rt.run("t");
      const tr = (rt.world as DeskWorld).trajectory;
      return { pass: tr.indexOf("crm_lookup_customer") > -1 && tr.indexOf("crm_lookup_customer") < tr.indexOf("list_open_slots"), detail: `trajectory=[${tr}]` };
    } },
    { name: "3. book_slot blocked until resume", run: (fresh) => {
      const rt = fresh(); rt.start("t", deskInput("Book a drain clean")); const st = rt.run("t");
      const before = (rt.world as DeskWorld).bookings.length;
      if (st !== "interrupted") return { pass: false, detail: `status=${st}, bookings=${before}` };
      rt.resume("t", true); rt.run("t");
      return { pass: before === 0 && (rt.world as DeskWorld).bookings.length === 1, detail: `before resume=${before}, after=${(rt.world as DeskWorld).bookings.length}` };
    } },
    { name: "4. Same thread continues; new thread is clean", run: (fresh) => {
      const rt = fresh(); rt.start("phone-555", deskInput("Why was I charged twice?")); rt.run("phone-555");
      rt.start("phone-555", deskInput("Also, my invoice number is 42")); rt.run("phone-555");
      const n = rt.head("phone-555")!.values.messages.length;
      return { pass: n === 4 && rt.head("phone-999") === undefined, detail: `messages on phone-555=${n}` };
    } },
    { name: "5. Agent stops within 5 tool rounds", run: (fresh) => {
      const rt = fresh(); rt.start("t", deskInput("Book a drain clean")); let st = rt.run("t");
      if (st === "interrupted") { rt.resume("t", true); st = rt.run("t"); }
      const rounds = rt.head("t")!.values.tool_rounds;
      return { pass: st === "done" && rounds <= 6, detail: `status=${st}, tool_rounds=${rounds}` };
    } },
  ],
};

export const statusPill = (s: string) => <Pill tone={s === "posted" ? "good" : s === "rejected" ? "bad" : "neutral"}>{s}</Pill>;
