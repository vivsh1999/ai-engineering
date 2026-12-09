// Stage 2: status overwrites, notes append (a reducer).
import { Annotation, StateGraph, START, END } from "@langchain/langgraph";

const JobState = Annotation.Root({
  jobId: Annotation<string>,
  status: Annotation<string>,                       // no reducer: last write wins
  notes: Annotation<string[]>({                     // reducer: append
    reducer: (current, update) => current.concat(update),
    default: () => [],
  }),
});
type S = typeof JobState.State;

const jobFlow = new StateGraph(JobState)
  .addNode("en_route", (s: S) => ({ status: "en_route", notes: [`${s.jobId}: tech departed warehouse`] }))
  .addNode("on_site", (s: S) => ({ status: "on_site", notes: [`${s.jobId}: arrived; diagnosing unit`] }))
  .addNode("complete", (s: S) => ({ status: "complete", notes: [`${s.jobId}: capacitor replaced; invoice sent`] }))
  .addEdge(START, "en_route")
  .addEdge("en_route", "on_site")
  .addEdge("on_site", "complete")
  .addEdge("complete", END)
  .compile();

const out = await jobFlow.invoke({ jobId: "JOB-1042", status: "queued", notes: [] });
console.log(out.status); // complete
console.log(out.notes);  // three entries, in order

// Chat variant: MessagesAnnotation uses the add-messages reducer.
import { MessagesAnnotation } from "@langchain/langgraph";
import { AIMessage, HumanMessage } from "@langchain/core/messages";
const sms = new StateGraph(MessagesAnnotation)
  .addNode("auto_ack", () => ({ messages: [new AIMessage("Got it, checking tech availability.")] }))
  .addEdge(START, "auto_ack")
  .addEdge("auto_ack", END)
  .compile();
console.log((await sms.invoke({ messages: [new HumanMessage("AC not cooling")] })).messages.length); // 2
