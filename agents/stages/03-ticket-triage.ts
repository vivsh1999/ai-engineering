// Stage 3: route emergencies, billing and FAQ to different queues.
import { Annotation, StateGraph, START, END } from "@langchain/langgraph";

const TicketState = Annotation.Root({
  subject: Annotation<string>,
  body: Annotation<string>,
  queue: Annotation<string>,
  reply: Annotation<string>,
});
type S = typeof TicketState.State;

const EMERGENCY = ["no heat", "no cooling", "gas smell", "flooding", "emergency"];
const BILLING = ["invoice", "charged", "refund", "double billed", "payment"];

const classify = (s: S) => {
  const text = `${s.subject} ${s.body}`.toLowerCase();
  const queue = EMERGENCY.some((k) => text.includes(k)) ? "dispatch"
    : BILLING.some((k) => text.includes(k)) ? "billing" : "faq";
  return { queue };
};

const route = (s: S) =>
  ({ dispatch: "to_dispatch", billing: "to_billing", faq: "to_faq" } as const)[s.queue as "dispatch" | "billing" | "faq"];

export const buildTriage = () =>
  new StateGraph(TicketState)
    .addNode("classify", classify)
    .addNode("to_dispatch", () => ({ reply: "Escalated to on-call dispatch. ETA SMS within 15 min." }))
    .addNode("to_billing", () => ({ reply: "Opened billing case. A specialist will review charges." }))
    .addNode("to_faq", () => ({ reply: "Thanks! Filter tips & maintenance FAQ: https://example.com/faq" }))
    .addEdge(START, "classify")
    .addConditionalEdges("classify", route, ["to_dispatch", "to_billing", "to_faq"])
    .addEdge("to_dispatch", END)
    .addEdge("to_billing", END)
    .addEdge("to_faq", END)
    .compile();

if (import.meta.filename === process.argv[1]) { // only when run directly
  const triage = buildTriage();
  for (const [subject, body] of [["No heat", "Furnace dead, emergency"], ["Invoice", "I was double charged"], ["Filter size", "What MERV for my unit?"]]) {
    console.log((await triage.invoke({ subject, body })).queue);
  }
  // dispatch / billing / faq
}
