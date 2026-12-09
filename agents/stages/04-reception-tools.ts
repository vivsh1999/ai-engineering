// Stage 4: LLM <-> tools loop. A scripted fake model stands in for the LLM.
import { MessagesAnnotation, StateGraph, START, END } from "@langchain/langgraph";
import { ToolNode, toolsCondition } from "@langchain/langgraph/prebuilt";
import { tool } from "@langchain/core/tools";
import { AIMessage, SystemMessage, HumanMessage } from "@langchain/core/messages";
import { fakeModel } from "@langchain/core/testing";
import * as z from "zod";

const crmLookupCustomer = tool(
  async ({ phone }) => {
    const digits = phone.replace(/\D/g, "").slice(-10);
    const directory: Record<string, object> = {
      "5550102233": { customerId: "CUS-88", name: "Alex Rivera", address: "1200 Maple St", plan: "maintenance_annual" },
    };
    return JSON.stringify(directory[digits] ?? { customerId: null, hint: "create_lead" });
  },
  { name: "crm_lookup_customer", description: "Look up a customer by phone.", schema: z.object({ phone: z.string() }) },
);

const listOpenSlots = tool(
  async () => JSON.stringify([
    { slotId: "SLT-1", start: "2026-05-12T09:00:00-05:00", tech: "Jordan" },
    { slotId: "SLT-2", start: "2026-05-12T13:00:00-05:00", tech: "Sam" },
  ]),
  { name: "list_open_slots", description: "Next open slots for a trade + zip.", schema: z.object({ service: z.string(), zipCode: z.string() }) },
);

const tools = [crmLookupCustomer, listOpenSlots];

// Swap for: new ChatOpenAI({ model: "..." }).bindTools(tools)
const model = fakeModel()
  .respondWithTools([{ name: "crm_lookup_customer", args: { phone: "555-010-2233" } }])
  .respondWithTools([{ name: "list_open_slots", args: { service: "drain", zipCode: "75201" } }])
  .respond(new AIMessage("Thanks Alex. Jordan can come to 1200 Maple St on 12 May at 9:00, or Sam at 13:00."));

const SYS = new SystemMessage("You are the after-hours receptionist for River Plumbing. Use CRM lookup before offering slots.");

const reception = new StateGraph(MessagesAnnotation)
  .addNode("llm", async (s) => ({ messages: [await model.invoke([SYS, ...s.messages])] }))
  .addNode("tools", new ToolNode(tools))
  .addEdge(START, "llm")
  .addConditionalEdges("llm", toolsCondition, ["tools", END])
  .addEdge("tools", "llm")
  .compile();

const result = await reception.invoke({
  messages: [new HumanMessage("Hi, Alex, 555-010-2233. Plumber for a clogged drain in 75201?")],
});
for (const m of result.messages) {
  const calls = (m as any).tool_calls ?? [];
  console.log(m.getType(), calls.length ? calls.map((c: any) => c.name) : m.content);
}
