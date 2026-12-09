// Stage 5: one thread_id keeps booking details across separate invocations.
import { Annotation, MessagesAnnotation, MemorySaver, StateGraph, START, END } from "@langchain/langgraph";
import { AIMessage, HumanMessage } from "@langchain/core/messages";

const State = Annotation.Root({
  ...MessagesAnnotation.spec,
  service: Annotation<string>,
  address: Annotation<string>,
  preferredWindow: Annotation<string>,
  stage: Annotation<string>,
});
type S = typeof State.State;

const extractAndReply = (s: S) => {
  const raw = String(s.messages.at(-1)!.content);
  const text = raw.toLowerCase();
  const u: Partial<S> = {};
  if (!s.service) {
    if (text.includes("ac") || text.includes("cool")) u.service = "ac_repair";
    else if (text.includes("heat") || text.includes("furnace")) u.service = "heating";
  }
  if (["st", "ave", "rd"].some((k) => text.includes(k))) u.address = raw; // naive on purpose
  if (["thu", "fri", "morning", "afternoon"].some((d) => text.includes(d))) u.preferredWindow = raw.trim();

  const service = u.service ?? s.service ?? "";
  const address = u.address ?? s.address ?? "";
  const window = u.preferredWindow ?? s.preferredWindow ?? "";
  let reply: string;
  if (service && address && window) { u.stage = "confirmed"; reply = `Booked hold: ${service} at ${address}, window '${window}'.`; }
  else if (service && address) { u.stage = "scheduling"; reply = "Got the job details. What day/time window works?"; }
  else if (service) { u.stage = "intake"; reply = "Understood. What's the service address?"; }
  else { u.stage = "intake"; reply = "Happy to help. AC repair or heating?"; }
  return { ...u, messages: [new AIMessage(reply)] };
};

const graph = new StateGraph(State)
  .addNode("extract_and_reply", extractAndReply)
  .addEdge(START, "extract_and_reply")
  .addEdge("extract_and_reply", END)
  .compile({ checkpointer: new MemorySaver() }); // PostgresSaver in production

const config = { configurable: { thread_id: "sms-cus-88" } };
const t1 = await graph.invoke({ messages: [new HumanMessage("AC not cooling at 1200 Maple St")] }, config);
console.log(t1.stage, "|", t1.messages.at(-1)!.content);
const t2 = await graph.invoke({ messages: [new HumanMessage("Thursday afternoon works")] }, config);
console.log(t2.stage, t2.service);
console.log("msgs on thread:", (await graph.getState(config)).values.messages.length); // 4

const other = await graph.getState({ configurable: { thread_id: "sms-other" } });
console.log("other thread empty:", Object.keys(other.values).length === 0);
