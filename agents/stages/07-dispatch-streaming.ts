// Stage 7: stream per-node updates vs full values to a dispatch board.
import { Annotation, StateGraph, START, END } from "@langchain/langgraph";

const DispatchState = Annotation.Root({
  jobId: Annotation<string>,
  boardStatus: Annotation<string>,
  tech: Annotation<string>,
  etaMinutes: Annotation<number>,
});

const board = new StateGraph(DispatchState)
  .addNode("assign_tech", () => ({ boardStatus: "assigned", tech: "Jordan-7", etaMinutes: 45 }))
  .addNode("mark_en_route", () => ({ boardStatus: "en_route", etaMinutes: 20 }))
  .addNode("mark_on_site", () => ({ boardStatus: "on_site", etaMinutes: 0 }))
  .addEdge(START, "assign_tech")
  .addEdge("assign_tech", "mark_en_route")
  .addEdge("mark_en_route", "mark_on_site")
  .addEdge("mark_on_site", END)
  .compile();

const inputs = { jobId: "JOB-1042", boardStatus: "queued", tech: "", etaMinutes: -1 };

console.log("--- updates (patch per node) ---");
for await (const chunk of await board.stream(inputs, { streamMode: "updates" })) console.log(chunk);

console.log("--- values (full state) ---");
for await (const s of await board.stream(inputs, { streamMode: "values" })) console.log(s.boardStatus, s.tech, s.etaMinutes);
