// Stage 8: a child inspection graph feeds a parent quote graph.
import { Annotation, StateGraph, START, END } from "@langchain/langgraph";

const InspectionState = Annotation.Root({
  jobId: Annotation<string>,
  checklistDone: Annotation<boolean>,
  findings: Annotation<string[]>,
  severity: Annotation<string>,
});

const inspection = new StateGraph(InspectionState)
  .addNode("run_checklist", () => ({ checklistDone: true, findings: ["cracked heat exchanger", "dirty flame sensor"] }))
  .addNode("score_severity", (s: typeof InspectionState.State) => ({
    severity: s.findings.some((f) => f.includes("cracked") || f.includes("leak")) ? "high" : "low",
  }))
  .addEdge(START, "run_checklist")
  .addEdge("run_checklist", "score_severity")
  .addEdge("score_severity", END)
  .compile();

const QuoteState = Annotation.Root({
  jobId: Annotation<string>,
  customer: Annotation<string>,
  findingsSummary: Annotation<string>,
  quoteTotal: Annotation<number>,
  requiresManager: Annotation<boolean>,
});

const RATE: Record<string, number> = { high: 1850, low: 220 };

// Different schemas, so wrap the child and map fields both ways.
const runInspection = async (s: typeof QuoteState.State) => {
  const child = await inspection.invoke({ jobId: s.jobId, findings: [] });
  return {
    findingsSummary: child.findings.join("; "),
    quoteTotal: RATE[child.severity],
    requiresManager: child.severity === "high",
  };
};

const salesJob = new StateGraph(QuoteState)
  .addNode("run_inspection", runInspection)
  .addEdge(START, "run_inspection")
  .addEdge("run_inspection", END)
  .compile();

console.log(await salesJob.invoke({ jobId: "JOB-2201", customer: "CUS-88" }));

console.log("--- stream with subgraphs: true ---");
for await (const [ns, chunk] of await salesJob.stream({ jobId: "JOB-2201", customer: "CUS-88" }, { streamMode: "updates", subgraphs: true })) {
  console.log(ns.length ? ns.join("/") : "(parent)", Object.keys(chunk));
}
