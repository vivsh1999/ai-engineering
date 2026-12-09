import { createAgent, tool, humanInTheLoopMiddleware, modelCallLimitMiddleware, piiMiddleware, toolStrategy } from "langchain";
import { MemorySaver } from "@langchain/langgraph";
import * as z from "zod";

// Who is asking comes from YOUR auth layer, never from the model.
const Context = z.object({ accountId: z.string() });

export const refunds: { accountId: string; amountInr: number }[] = [];
const accounts: Record<string, { plan: string; lastChargeInr: number; chargesThisMonth: number }> = {
  acct_42: { plan: "Agency", lastChargeInr: 4999, chargesThisMonth: 2 },
};

const lookupBilling = tool(
  async (_input, runtime) => JSON.stringify(accounts[runtime.context.accountId] ?? { error: "unknown account" }),
  { name: "lookup_billing", description: "Plan and charges for the signed-in account.", schema: z.object({}) },
);

const issueRefund = tool(
  async ({ amountInr }, runtime) => {
    refunds.push({ accountId: runtime.context.accountId, amountInr });
    return `Refund of INR ${amountInr} created`;
  },
  { name: "issue_refund", description: "Refund a duplicate charge.", schema: z.object({ amountInr: z.number().positive().max(10000) }) },
);

export const Triage = z.object({
  category: z.enum(["billing", "bug", "how_to"]),
  priority: z.enum(["low", "normal", "urgent"]),
  reply: z.string().describe("Draft reply to the customer"),
});

export const triageFormat = toolStrategy(Triage);

export const buildAgent = (model: any) =>
  createAgent({
    model,
    tools: [lookupBilling, issueRefund],
    systemPrompt: "You triage support tickets. Check billing before offering a refund.",
    contextSchema: Context,
    responseFormat: triageFormat,
    middleware: [
      piiMiddleware("email", { strategy: "redact" }),           // keep emails out of the prompt
      modelCallLimitMiddleware({ runLimit: 6 }),                // stop runaway loops
      humanInTheLoopMiddleware({ interruptOn: { issue_refund: { allowedDecisions: ["approve", "reject"] } } }),
    ],
    checkpointer: new MemorySaver(),                            // required to pause and resume
  });
