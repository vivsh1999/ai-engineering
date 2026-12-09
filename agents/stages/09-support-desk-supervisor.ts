// Stage 9: a supervisor hands off to specialists with Command(goto).
import { Annotation, Command, MessagesAnnotation, StateGraph, START, END } from "@langchain/langgraph";
import { AIMessage, HumanMessage } from "@langchain/core/messages";

const DeskState = Annotation.Root({ ...MessagesAnnotation.spec, specialist: Annotation<string> });
type S = typeof DeskState.State;
const SPECIALISTS = ["support", "billing", "account"];

const supervisor = (s: S) => {
  const last = s.messages.at(-1)!;
  if (AIMessage.isInstance(last) && SPECIALISTS.includes(last.name ?? "")) return new Command({ goto: END }); // stop guard
  const text = String(last.content).toLowerCase();
  const has = (...w: string[]) => w.some((x) => text.includes(x));
  if (has("invoice", "refund", "charge", "seat", "payment")) return new Command({ goto: "billing", update: { specialist: "billing" } });
  if (has("password", "2fa", "login", "sso", "hacked")) return new Command({ goto: "account", update: { specialist: "account" } });
  if (has("how do i", "feature", "integrate", "api", "bug")) return new Command({ goto: "support", update: { specialist: "support" } });
  return new Command({ goto: END });
};

const reply = (name: string, content: string) => () => ({ messages: [new AIMessage({ name, content })] });

const desk = new StateGraph(DeskState)
  .addNode("supervisor", supervisor, { ends: ["support", "billing", "account", END] })
  .addNode("support", reply("support", "Support: here's the setup guide; I'll file a ticket if it still fails."))
  .addNode("billing", reply("billing", "Billing: I can draft a credit or send the March invoice PDF."))
  .addNode("account", reply("account", "Account: starting a secure password reset + session revoke."))
  .addEdge(START, "supervisor")
  .addEdge("support", "supervisor")
  .addEdge("billing", "supervisor")
  .addEdge("account", "supervisor")
  .compile();

for (const c of ["I was charged twice for a seat", "How do I integrate the webhooks API?", "I think my account was hacked, reset login"]) {
  const out = await desk.invoke({ messages: [new HumanMessage(c)] });
  console.log(out.specialist, "->", String(out.messages.at(-1)!.content).slice(0, 50));
}
