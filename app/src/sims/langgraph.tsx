import { Command, END, START, msg, type GraphSpec, type Msg, type State } from "../engine/runtime";
import type { SimDef } from "./types";
import { Kv, Pill, Rows } from "../components/WorldBits";

const col = (ids: string[], x = 280, y0 = 30, gap = 78) =>
  Object.fromEntries(ids.map((id, i) => [id, { x, y: y0 + i * gap }]));

/* ───────────── Stage 1: lead intake ───────────── */
export const leadIntake: SimDef = {
  tryFirst: "Press Run with the messy Dallas lead, then step through to watch each node return only the keys it changed.",
  presets: [
    { label: "Messy Dallas lead", input: { raw_phone: "  (555) 010-2233 ", raw_email: "  Alex.Owner@Example.COM ", zip_code: "75201" } },
    { label: "Seattle lead", input: { raw_phone: "206.555.0199", raw_email: "PAT@Example.org", zip_code: "98101" } },
    { label: "Bad zip", input: { raw_phone: "555 010 9999", raw_email: "x@y.com", zip_code: "ABCDE" }, note: "Turn on the validate_zip experiment" },
  ],
  experiments: [
    { id: "validate", label: "Stretch: add a validate_zip gate", effect: "A conditional edge rejects non-numeric zips before territory assignment." },
  ],
  world: () => ({}),
  build: (o) => {
    const nodes: GraphSpec["nodes"] = [
      { id: "normalize_contact", fn: (s) => {
        const digits = String(s.raw_phone).replace(/\D/g, "");
        return { phone: digits.length >= 10 ? `+1${digits.slice(-10)}` : digits, email: String(s.raw_email).trim().toLowerCase() };
      } },
      { id: "assign_territory", fn: (s) => ({ territory: String(s.zip_code).slice(0, 3) < "500" ? "north" : "south" }) },
      { id: "build_crm_draft", fn: (s) => ({ crm_draft: { phone: s.phone, email: s.email, territory: s.territory, source: "web_form", stage: "new" } }) },
    ];
    const spec: GraphSpec = {
      id: "lead", channels: { raw_phone: {}, raw_email: {}, zip_code: {}, phone: {}, email: {}, territory: {}, crm_draft: {} },
      nodes, edges: [[START, "normalize_contact"], ["normalize_contact", "assign_territory"], ["assign_territory", "build_crm_draft"], ["build_crm_draft", END]],
      layout: { [START]: { x: 280, y: 24 }, ...col(["normalize_contact", "assign_territory", "build_crm_draft"], 280, 100), [END]: { x: 280, y: 330 } },
    };
    if (o.validate) {
      nodes.splice(1, 0, { id: "validate_zip", fn: (s) => ({ zip_ok: /^\d{5}$/.test(String(s.zip_code)) }) });
      nodes.push({ id: "reject_lead", fn: () => ({ crm_draft: { stage: "rejected", reason: "invalid zip" } }) });
      spec.channels.zip_ok = {};
      spec.edges = [[START, "normalize_contact"], ["normalize_contact", "validate_zip"], ["assign_territory", "build_crm_draft"], ["build_crm_draft", END], ["reject_lead", END]];
      spec.cond = [{ from: "validate_zip", route: (s) => (s.zip_ok ? "assign_territory" : "reject_lead"), targets: ["assign_territory", "reject_lead"], labels: { assign_territory: "ok", reject_lead: "bad zip" } }];
      spec.layout = { [START]: { x: 200, y: 24 }, normalize_contact: { x: 200, y: 96 }, validate_zip: { x: 200, y: 174 }, assign_territory: { x: 200, y: 252 }, reject_lead: { x: 420, y: 252 }, build_crm_draft: { x: 200, y: 330 }, [END]: { x: 310, y: 408 } };
    }
    return spec;
  },
};

/* ───────────── Stage 2: reducers ───────────── */
export const jobNotes: SimDef = {
  tryFirst: "Run it and watch `notes` grow while `status` is replaced. Then switch off the reducer and run again.",
  presets: [{ label: "JOB-1042", input: { job_id: "JOB-1042", status: "queued", notes: [] } }],
  experiments: [{ id: "noReducer", label: "Remove the notes reducer", effect: "Each node overwrites `notes`: only the last entry survives. That is a lost audit trail." }],
  world: () => ({}),
  build: (o) => ({
    id: "notes",
    channels: { job_id: {}, status: {}, notes: { reducer: o.noReducer ? "overwrite" : "append", default: () => [] } },
    nodes: [
      { id: "en_route", fn: (s) => ({ status: "en_route", notes: [`${s.job_id}: tech departed warehouse`] }) },
      { id: "on_site", fn: (s) => ({ status: "on_site", notes: [`${s.job_id}: arrived; diagnosing unit`] }) },
      { id: "complete", fn: (s) => ({ status: "complete", notes: [`${s.job_id}: capacitor replaced; invoice sent`] }) },
    ],
    edges: [[START, "en_route"], ["en_route", "on_site"], ["on_site", "complete"], ["complete", END]],
    layout: { [START]: { x: 280, y: 24 }, ...col(["en_route", "on_site", "complete"], 280, 100), [END]: { x: 280, y: 330 } },
  }),
};

/* ───────────── Stage 3: routing ───────────── */
const EMERGENCY = ["no heat", "no cooling", "gas smell", "flooding", "emergency"];
const BILLING = ["invoice", "charged", "refund", "double billed", "payment"];
const SPAM = ["unsubscribe", "promo", "limited offer"];

export const buildTriageSpec = (o: { spam?: boolean; broken?: boolean; missingRoute?: boolean }): GraphSpec => {
  const targets = ["to_dispatch", "to_billing", "to_faq", ...(o.spam ? ["to_spam"] : [])];
  return {
    id: "triage",
    channels: { subject: {}, body: {}, queue: {}, reply: {} },
    nodes: [
      { id: "classify", fn: (s) => {
        const text = `${s.subject} ${s.body}`.toLowerCase();
        const has = (ks: string[]) => ks.some((k) => text.includes(k));
        if (o.spam && has(SPAM)) return { queue: "spam" };
        if (has(EMERGENCY)) return { queue: o.broken ? "faq" : "dispatch" };
        if (has(BILLING)) return { queue: "billing" };
        return { queue: "faq" };
      } },
      { id: "to_dispatch", fn: () => ({ reply: "Escalated to on-call dispatch. ETA SMS within 15 min." }) },
      { id: "to_billing", fn: () => ({ reply: "Opened billing case. A specialist will review charges." }) },
      { id: "to_faq", fn: () => ({ reply: "Thanks! Filter tips & maintenance FAQ: https://example.com/faq" }) },
      ...(o.spam ? [{ id: "to_spam", fn: () => ({ reply: "(closed silently)" }) }] : []),
    ],
    edges: [[START, "classify"], ...targets.map((t) => [t, END] as [string, string])],
    cond: [{
      from: "classify",
      route: (s) => {
        const map: Record<string, string> = { dispatch: "to_dispatch", billing: "to_billing", faq: "to_faq", spam: "to_spam" };
        if (o.missingRoute && s.queue === "billing") throw new Error("InvalidUpdateError: route returned 'to_billing', which is not in the path map");
        return map[s.queue];
      },
      targets,
      labels: { to_dispatch: "dispatch", to_billing: "billing", to_faq: "faq", to_spam: "spam" },
    }],
    layout: o.spam
      ? { [START]: { x: 280, y: 24 }, classify: { x: 280, y: 100 }, to_dispatch: { x: 70, y: 200 }, to_billing: { x: 210, y: 200 }, to_faq: { x: 350, y: 200 }, to_spam: { x: 490, y: 200 }, [END]: { x: 280, y: 300 } }
      : { [START]: { x: 280, y: 24 }, classify: { x: 280, y: 100 }, to_dispatch: { x: 100, y: 200 }, to_billing: { x: 280, y: 200 }, to_faq: { x: 460, y: 200 }, [END]: { x: 280, y: 300 } },
  };
};

const tickets = [
  { label: "No heat", input: { subject: "No heat", body: "Furnace dead, emergency" } },
  { label: "Double charged", input: { subject: "Invoice", body: "I was double charged" } },
  { label: "Filter question", input: { subject: "Filter size", body: "What MERV for my unit?" } },
  { label: "Gas smell + invoice", input: { subject: "Gas smell", body: "Also my invoice looks wrong" }, note: "Which rule wins?" },
  { label: "Promo blast", input: { subject: "Limited offer!", body: "Click to unsubscribe" }, note: "Needs the spam experiment" },
];

export const ticketTriage: SimDef = {
  tryFirst: "Run each ticket. The dashed edges are conditional: only one lights up per run.",
  presets: tickets,
  experiments: [
    { id: "spam", label: "Try: add a spam path", effect: "A fourth branch closes marketing blasts silently." },
    { id: "missingRoute", label: "Bug: path map is missing billing", effect: "A billing ticket crashes the run. Every label the router can return must be in the map." },
  ],
  world: () => ({}),
  build: (o) => buildTriageSpec(o),
};

/* ───────────── Stage 4: tools loop ───────────── */
const crm: Record<string, any> = { "5550102233": { customer_id: "CUS-88", name: "Alex Rivera", address: "1200 Maple St", plan: "maintenance_annual" } };
const slots = [{ slot_id: "SLT-1", start: "12 May 09:00", tech: "Jordan" }, { slot_id: "SLT-2", start: "12 May 13:00", tech: "Sam" }];

export const reception: SimDef = {
  tryFirst: "Run Alex's request. Watch the loop: llm → tools → llm → tools → llm. Each ToolMessage carries the id of the call it answers.",
  presets: [
    { label: "Known customer", input: { messages: [msg("human", "Hi, this is Alex, 555-010-2233. Can I get a plumber for a clogged drain in 75201?")] } },
    { label: "Unknown caller", input: { messages: [msg("human", "Need a plumber, my number is 555-777-1234, zip 75201")] } },
  ],
  experiments: [
    { id: "skipCrm", label: "Bad model: skips the CRM lookup", effect: "Slots are offered to someone we never identified. A trajectory eval (see the evaluation lesson) should catch this." },
    { id: "noLoop", label: "Bug: no tools → llm edge", effect: "The run ends right after the tool runs: the customer never gets an answer." },
    { id: "noReducer", label: "Bug: messages without a reducer", effect: "Each update replaces the history, so the model loses the conversation." },
  ],
  world: () => ({ toolCalls: [] as string[] }),
  renderWorld: (w) => <Rows title="Tool calls, in order" items={w.toolCalls} empty="No tools called yet" />,
  worldTitle: "Trajectory",
  build: (o) => ({
    id: "reception",
    channels: { messages: { reducer: o.noReducer ? "overwrite" : "messages", default: () => [] } },
    nodes: [
      { id: "llm", kind: "llm", note: "scripted fake model", fn: (s) => {
        const ms: Msg[] = s.messages;
        const last = ms[ms.length - 1];
        const human = ms.find((m) => m.role === "human");
        if (!human) return { messages: [msg("ai", "Sorry, I lost track of our conversation. What do you need?")] };
        const phone = (human.content.match(/\d{3}-\d{3}-\d{4}/) ?? [""])[0];
        const zip = (human.content.match(/\b\d{5}\b/) ?? ["75201"])[0];
        if (last.role === "human") {
          if (o.skipCrm) return { messages: [msg("ai", "", { toolCalls: [{ id: "call_2", name: "list_open_slots", args: { service: "drain", zip_code: zip } }] })] };
          return { messages: [msg("ai", "", { toolCalls: [{ id: "call_1", name: "crm_lookup_customer", args: { phone } }] })] };
        }
        if (last.role === "tool" && last.toolCallId === "call_1") {
          const c = JSON.parse(last.content);
          if (!c.customer_id) return { messages: [msg("ai", "I couldn't find you in our system. I've created a new lead; a dispatcher will call you back to confirm the address.")] };
          return { messages: [msg("ai", "", { toolCalls: [{ id: "call_2", name: "list_open_slots", args: { service: "drain", zip_code: zip } }] })] };
        }
        if (last.role === "tool" && last.toolCallId === "call_2") {
          const crmMsg = ms.find((m) => m.toolCallId === "call_1");
          const who = crmMsg ? JSON.parse(crmMsg.content) : null;
          return { messages: [msg("ai", who ? `Thanks ${who.name.split(" ")[0]}. Jordan can come to ${who.address} on 12 May at 09:00, or Sam at 13:00. Which suits you?` : "Jordan is free 12 May 09:00 or Sam at 13:00. Which suits you?")] };
        }
        return { messages: [msg("ai", "How else can I help?")] };
      } },
      { id: "tools", kind: "tools", fn: (s, ctx) => {
        const last: Msg = s.messages[s.messages.length - 1];
        const out = (last.toolCalls ?? []).map((c) => {
          ctx.world.toolCalls.push(`${c.name}(${JSON.stringify(c.args)})`);
          const result = c.name === "crm_lookup_customer"
            ? crm[String(c.args.phone).replace(/\D/g, "").slice(-10)] ?? { customer_id: null, hint: "create_lead" }
            : slots;
          return msg("tool", JSON.stringify(result), { toolCallId: c.id, name: c.name });
        });
        return { messages: out };
      } },
    ],
    edges: [[START, "llm"], ...(o.noLoop ? [["tools", END] as [string, string]] : [["tools", "llm"] as [string, string]])],
    cond: [{ from: "llm", route: (s) => (s.messages[s.messages.length - 1]?.toolCalls?.length ? "tools" : END), targets: ["tools", END], labels: { tools: "tool_calls", [END]: "no calls" } }],
    layout: { [START]: { x: 180, y: 24 }, llm: { x: 180, y: 110 }, tools: { x: 420, y: 110 }, [END]: { x: 180, y: 210 } },
  }),
};

/* ───────────── Stage 5: checkpoints ───────────── */
export const smsBooking: SimDef = {
  tryFirst: "Send turn 1, then type “Thursday afternoon works” as a second message on the same thread. Switch to thread sms-other to see it start empty.",
  presets: [{ label: "Turn 1: AC + address", input: { messages: [msg("human", "AC not cooling at 1200 Maple St")] } }],
  chat: { field: "messages", placeholder: "Text from the customer, e.g. Thursday afternoon works", make: (t) => ({ messages: [msg("human", t)] }) },
  threads: ["sms-cus-88", "sms-other"],
  restart: true,
  experiments: [
    { id: "noCheckpointer", label: "Compile without a checkpointer", effect: "Turn 2 starts from nothing: the shop asks “AC repair or heating?” again." },
    { id: "postgres", label: "Use PostgresSaver instead of InMemorySaver", effect: "Now “Restart process” keeps the thread. With InMemorySaver it is wiped." },
  ],
  world: () => ({}),
  build: (o) => ({
    id: "sms",
    checkpointer: o.noCheckpointer ? "none" : o.postgres ? "postgres" : "memory",
    channels: { messages: { reducer: "messages", default: () => [] }, service: {}, address: {}, preferred_window: {}, stage: {} },
    nodes: [{ id: "extract_and_reply", fn: (s) => {
      const raw = s.messages[s.messages.length - 1].content as string;
      const text = raw.toLowerCase();
      const u: State = {};
      if (!s.service) {
        if (text.includes("ac") || text.includes("cool")) u.service = "ac_repair";
        else if (text.includes("heat") || text.includes("furnace")) u.service = "heating";
      }
      if (/\b(st|ave|rd)\b/.test(text)) u.address = raw;
      if (["thu", "fri", "morning", "afternoon"].some((d) => text.includes(d))) u.preferred_window = raw.trim();
      const service = u.service ?? s.service ?? "", address = u.address ?? s.address ?? "", win = u.preferred_window ?? s.preferred_window ?? "";
      let reply: string;
      if (service && address && win) { u.stage = "confirmed"; reply = `Booked hold: ${service} at ${address}, window '${win}'. We'll text the tech ETA.`; }
      else if (service && address) { u.stage = "scheduling"; reply = "Got the job details. What day/time window works (e.g. Thu afternoon)?"; }
      else if (service) { u.stage = "intake"; reply = "Understood. What's the service address?"; }
      else { u.stage = "intake"; reply = "Happy to help. AC repair or heating?"; }
      return { ...u, messages: [msg("ai", reply)] };
    } }],
    edges: [[START, "extract_and_reply"], ["extract_and_reply", END]],
    layout: { [START]: { x: 280, y: 24 }, extract_and_reply: { x: 280, y: 110 }, [END]: { x: 280, y: 200 } },
  }),
};

/* ───────────── Stage 6: HITL refund ───────────── */
export const refundHitl: SimDef = {
  tryFirst: "Run it: the graph pauses at manager_approve. Approve or reject. Then turn on “side effect before interrupt” and watch the ledger.",
  presets: [{ label: "$180 goodwill credit", input: { account_id: "ACC-441", reason: "duplicate seat charge on March invoice", amount_usd: 180 } }],
  resume: [
    { label: "Command(resume=True)", value: true, tone: "good" },
    { label: "Command(resume=False)", value: false, tone: "bad" },
  ],
  experiments: [
    { id: "effectBefore", label: "Bug: write to the ledger before interrupt()", effect: "On resume the node runs again from the top, so the credit is issued twice." },
    { id: "breakpoint", label: "Debug: interrupt_before=[\"post_to_ledger\"]", effect: "A static breakpoint pauses before the write, whatever the manager said. Good for QA step-through." },
    { id: "noCheckpointer", label: "Compile without a checkpointer", effect: "interrupt() has nowhere to save the paused state, so it raises." },
  ],
  world: () => ({ ledger: [] as string[] }),
  worldTitle: "Ledger (outside world)",
  renderWorld: (w) => <Rows title="Credits issued" items={w.ledger} empty="No credits issued" danger={w.ledger.length > 1} />,
  build: (o) => ({
    id: "refund",
    checkpointer: o.noCheckpointer ? "none" : "memory",
    interruptBefore: o.breakpoint ? ["post_to_ledger"] : undefined,
    channels: { account_id: {}, reason: {}, amount_usd: {}, draft: {}, approved: {}, ledger_status: {} },
    nodes: [
      { id: "draft_credit", fn: (s) => ({ draft: { account_id: s.account_id, amount_usd: s.amount_usd, reason: s.reason, type: "goodwill_credit" } }) },
      { id: "manager_approve", kind: "human", fn: (s, ctx) => {
        if (o.noCheckpointer) throw new Error("ValueError: interrupt() needs a checkpointer. Compile with checkpointer=InMemorySaver().");
        if (o.effectBefore) { ctx.world.ledger.push(`CR-${s.account_id}-${s.amount_usd} (attempt ${ctx.attempt})`); ctx.log("wrote to ledger BEFORE interrupt"); }
        const decision = ctx.interrupt({ action: "approve_credit", draft: s.draft, policy_hint: "Credits over $100 need manager OK" });
        return { approved: Boolean(decision) };
      } },
      { id: "post_to_ledger", fn: (s, ctx) => {
        if (!s.approved) return { ledger_status: "rejected_by_manager" };
        const id = `CR-${s.account_id}-${Math.trunc(s.amount_usd)}`;
        if (!o.effectBefore) ctx.world.ledger.push(id);
        return { ledger_status: `issued:${id}` };
      } },
    ],
    edges: [[START, "draft_credit"], ["draft_credit", "manager_approve"], ["manager_approve", "post_to_ledger"], ["post_to_ledger", END]],
    layout: { [START]: { x: 280, y: 24 }, ...col(["draft_credit", "manager_approve", "post_to_ledger"], 280, 100), [END]: { x: 280, y: 330 } },
  }),
};

/* ───────────── Stage 7: streaming ───────────── */
export const dispatchStream: SimDef = {
  tryFirst: "Press Run (it plays slowly) with the Stream tab open. Flip between updates, values and debug and compare what a websocket would receive.",
  presets: [{ label: "JOB-1042", input: { job_id: "JOB-1042", board_status: "queued", tech: "", eta_minutes: -1 } }],
  world: () => ({}),
  worldTitle: "Dispatch board",
  renderWorld: (_w, v) => (
    <div className="board">
      <div className="board-job">{v.job_id ?? "—"}</div>
      <Pill tone={v.board_status === "on_site" ? "good" : v.board_status === "queued" ? "neutral" : "info"}>{v.board_status ?? "—"}</Pill>
      <Kv k="Tech" v={v.tech || "unassigned"} />
      <Kv k="ETA" v={v.eta_minutes >= 0 ? `${v.eta_minutes} min` : "—"} />
    </div>
  ),
  build: () => ({
    id: "dispatch",
    channels: { job_id: {}, board_status: {}, tech: {}, eta_minutes: {} },
    nodes: [
      { id: "assign_tech", fn: () => ({ board_status: "assigned", tech: "Jordan-7", eta_minutes: 45 }) },
      { id: "mark_en_route", fn: () => ({ board_status: "en_route", eta_minutes: 20 }) },
      { id: "mark_on_site", fn: () => ({ board_status: "on_site", eta_minutes: 0 }) },
    ],
    edges: [[START, "assign_tech"], ["assign_tech", "mark_en_route"], ["mark_en_route", "mark_on_site"], ["mark_on_site", END]],
    layout: { [START]: { x: 280, y: 24 }, ...col(["assign_tech", "mark_en_route", "mark_on_site"], 280, 100), [END]: { x: 280, y: 330 } },
  }),
};

/* ───────────── Stage 8: subgraphs ───────────── */
const inspectionSpec = (crack: boolean): GraphSpec => ({
  id: "inspection",
  channels: { job_id: {}, checklist_done: {}, findings: {}, severity: {} },
  nodes: [
    { id: "run_checklist", fn: () => ({ checklist_done: true, findings: crack ? ["cracked heat exchanger", "dirty flame sensor"] : ["dirty flame sensor", "worn belt"] }) },
    { id: "score_severity", fn: (s) => ({ severity: s.findings.some((f: string) => f.includes("cracked") || f.includes("leak")) ? "high" : "low" }) },
  ],
  edges: [[START, "run_checklist"], ["run_checklist", "score_severity"], ["score_severity", END]],
  layout: { [START]: { x: 0, y: 0 }, run_checklist: { x: 0, y: 50 }, score_severity: { x: 0, y: 110 }, [END]: { x: 0, y: 160 } },
});

export const inspectionQuote: SimDef = {
  tryFirst: "Run it, then open the Stream tab and tick subgraphs=True: the child's nodes appear with a namespace.",
  presets: [{ label: "JOB-2201", input: { job_id: "JOB-2201", customer: "CUS-88" } }],
  experiments: [{ id: "noCrack", label: "Inspection finds no crack", effect: "Severity drops to low, so the quote is $220 and no manager is needed." }],
  world: () => ({}),
  build: (o) => {
    const child = inspectionSpec(!o.noCrack);
    const RATE: Record<string, number> = { high: 1850, low: 220 };
    return {
      id: "quote",
      channels: { job_id: {}, customer: {}, findings_summary: {}, quote_total: {}, requires_manager: {} },
      nodes: [{ id: "run_inspection", kind: "subgraph", sub: child, note: "wraps inspection.invoke", fn: (s, ctx) => {
        const out = ctx.runSubgraph(child, { job_id: s.job_id, findings: [] });
        return { findings_summary: out.findings.join("; "), quote_total: RATE[out.severity], requires_manager: out.severity === "high" };
      } }],
      edges: [[START, "run_inspection"], ["run_inspection", END]],
      layout: { [START]: { x: 160, y: 24 }, run_inspection: { x: 160, y: 130 }, [END]: { x: 160, y: 240 } },
    };
  },
};

/* ───────────── Stage 9: supervisor ───────────── */
export const supportDesk: SimDef = {
  tryFirst: "Run each intent: supervisor → specialist → supervisor → END. Then remove the stop guard.",
  presets: [
    { label: "Charged twice", input: { messages: [msg("human", "I was charged twice for a seat")] } },
    { label: "Webhooks API", input: { messages: [msg("human", "How do I integrate the webhooks API?")] } },
    { label: "Account hacked", input: { messages: [msg("human", "I think my account was hacked, reset login")] } },
    { label: "Just saying hi", input: { messages: [msg("human", "Hello there")] } },
  ],
  experiments: [{ id: "noGuard", label: "Remove the “already answered” guard", effect: "The supervisor re-reads the user's words, routes again, and loops until the recursion limit (25)." }],
  world: () => ({}),
  build: (o) => {
    const SPEC = ["support", "billing", "account"];
    const reply = (name: string, content: string) => () => ({ messages: [msg("ai", content, { name })] });
    return {
      id: "desk",
      recursionLimit: 25,
      channels: { messages: { reducer: "messages", default: () => [] }, specialist: {} },
      nodes: [
        { id: "supervisor", fn: (s) => {
          const ms: Msg[] = s.messages;
          const last = ms[ms.length - 1];
          if (!o.noGuard && last.role === "ai" && SPEC.includes(last.name ?? "")) return new Command({ goto: END });
          const human = [...ms].reverse().find((m) => m.role === "human")!;
          const text = human.content.toLowerCase();
          const has = (...w: string[]) => w.some((x) => text.includes(x));
          if (has("invoice", "refund", "charge", "seat", "payment")) return new Command({ goto: "billing", update: { specialist: "billing" } });
          if (has("password", "2fa", "login", "sso", "hacked")) return new Command({ goto: "account", update: { specialist: "account" } });
          if (has("how do i", "feature", "integrate", "api", "bug")) return new Command({ goto: "support", update: { specialist: "support" } });
          return new Command({ goto: END });
        } },
        { id: "support", fn: reply("support", "Support: here's the setup guide; I'll file a ticket if it still fails.") },
        { id: "billing", fn: reply("billing", "Billing: I can draft a credit or send the March invoice PDF. Which do you need?") },
        { id: "account", fn: reply("account", "Account: starting a secure password reset + session revoke flow.") },
      ],
      edges: [[START, "supervisor"], ["support", "supervisor"], ["billing", "supervisor"], ["account", "supervisor"]],
      commandEnds: { supervisor: ["support", "billing", "account", END] },
      layout: { [START]: { x: 280, y: 24 }, supervisor: { x: 280, y: 100 }, support: { x: 100, y: 220 }, billing: { x: 280, y: 220 }, account: { x: 460, y: 220 }, [END]: { x: 470, y: 60 } },
    };
  },
};

/* ───────────── Stage 10: evals ───────────── */
const triageCases: [string, string, string][] = [
  ["No heat, furnace emergency", "No heat", "dispatch"],
  ["Gas smell in basement", "Gas smell", "dispatch"],
  ["Double charged", "Refund", "billing"],
  ["Filter question", "Filter size", "faq"],
];

export const triageEvals: SimDef = {
  tryFirst: "Open the Tests tab and run the suite: all green. Now switch on “break the classifier” and run it again.",
  presets: tickets.slice(0, 3),
  experiments: [
    { id: "broken", label: "Regression: emergencies routed to FAQ", effect: "The reply still reads politely, but the path is wrong. Only the route assertion catches it." },
  ],
  world: () => ({}),
  build: (o) => buildTriageSpec({ broken: o.broken }),
  tests: triageCases.map(([name, subject, expected]) => ({
    name: `${name} → ${expected}`,
    run: (fresh) => {
      const rt = fresh();
      rt.start("t", { subject, body: name.toLowerCase() });
      rt.run("t");
      const q = rt.head("t")!.values.queue;
      return { pass: q === expected, detail: `queue == ${JSON.stringify(q)}` };
    },
  })),
};
