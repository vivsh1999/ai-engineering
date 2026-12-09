import { StateGraph, StateSchema, START, END, interrupt } from "@langchain/langgraph";
import type { BaseCheckpointSaver } from "@langchain/langgraph";
import * as z from "zod";

export const Invoice = z.object({
  vendor: z.string(), number: z.string(), poNumber: z.string(), amountInr: z.number(),
});

const State = new StateSchema({
  text: z.string(),
  invoice: Invoice.optional(),
  problems: z.array(z.string()).default([]),
  approved: z.boolean().optional(),
  status: z.string().optional(),
});

// Stand-ins for your ERP tables.
const purchaseOrders: Record<string, number> = { "PO-7": 120000, "PO-8": 18000 };
export const ledger = new Map<string, number>();

export function buildGraph(model: any, checkpointer: BaseCheckpointSaver) {
  // 1. The LLM only reads the document.
  const extract: typeof State.Node = async (s) => ({
    invoice: await model.withStructuredOutput(Invoice).invoke(`Extract the invoice:\n${s.text}`),
  });

  // 2. Plain code decides whether it is valid. No LLM here.
  const validate: typeof State.Node = (s) => {
    const { poNumber, amountInr } = s.invoice!;
    const po = purchaseOrders[poNumber];
    const problems = po === undefined ? ["unknown PO"] : amountInr > po ? ["amount above PO"] : [];
    return { problems };
  };

  // 3. Pause for a person. This node re-runs from the top on resume,
  //    so keep side effects out of it.
  const review: typeof State.Node = (s) => {
    const answer = interrupt({ invoice: s.invoice, problems: s.problems });
    return { approved: answer.approved === true };
  };

  // 4. The write is idempotent: a retry must not pay twice.
  const post: typeof State.Node = (s) => {
    const key = `${s.invoice!.vendor}:${s.invoice!.number}`;
    if (!ledger.has(key)) ledger.set(key, s.invoice!.amountInr);
    return { status: "posted" };
  };

  const reject: typeof State.Node = () => ({ status: "rejected" });

  return new StateGraph(State)
    .addNode("extract", extract, { retryPolicy: { maxAttempts: 3 } })
    .addNode("validate", validate)
    .addNode("review", review)
    .addNode("post", post)
    .addNode("reject", reject)
    .addEdge(START, "extract")
    .addEdge("extract", "validate")
    .addConditionalEdges("validate",
      (s) => (s.problems.length || s.invoice!.amountInr > 50000 ? "review" : "post"),
      ["review", "post"])
    .addConditionalEdges("review", (s) => (s.approved ? "post" : "reject"), ["post", "reject"])
    .addEdge("post", END)
    .addEdge("reject", END)
    .compile({ checkpointer });
}
