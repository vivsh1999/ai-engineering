// Stage 6: pause for a manager before an irreversible ledger write.
import { Annotation, Command, MemorySaver, StateGraph, START, END, interrupt } from "@langchain/langgraph";

const RefundState = Annotation.Root({
  accountId: Annotation<string>,
  reason: Annotation<string>,
  amountUsd: Annotation<number>,
  draft: Annotation<Record<string, unknown>>,
  approved: Annotation<boolean>,
  ledgerStatus: Annotation<string>,
});
type S = typeof RefundState.State;

const draftCredit = (s: S) => ({
  draft: { accountId: s.accountId, amountUsd: s.amountUsd, reason: s.reason, type: "goodwill_credit" },
});

const managerApprove = (s: S) => {
  const decision = interrupt({ action: "approve_credit", draft: s.draft, policyHint: "Credits over $100 need manager OK" });
  return { approved: Boolean(decision) };
};

const postToLedger = (s: S) =>
  s.approved
    ? { ledgerStatus: `issued:CR-${s.accountId}-${Math.trunc(s.amountUsd)}` } // write happens only after the decision
    : { ledgerStatus: "rejected_by_manager" };

const refundFlow = new StateGraph(RefundState)
  .addNode("draft_credit", draftCredit)
  .addNode("manager_approve", managerApprove)
  .addNode("post_to_ledger", postToLedger)
  .addEdge(START, "draft_credit")
  .addEdge("draft_credit", "manager_approve")
  .addEdge("manager_approve", "post_to_ledger")
  .addEdge("post_to_ledger", END)
  .compile({ checkpointer: new MemorySaver() });

const config = { configurable: { thread_id: "refund-acc-441" } };
const paused: any = await refundFlow.invoke(
  { accountId: "ACC-441", reason: "duplicate seat charge on March invoice", amountUsd: 180 }, config);
console.log("paused:", paused.__interrupt__[0].value.action);
const issued = await refundFlow.invoke(new Command({ resume: true }), config);
console.log(issued.ledgerStatus); // issued:CR-ACC-441-180
