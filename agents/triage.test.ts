import assert from "node:assert/strict";
import { fakeModel } from "@langchain/core/testing";
import { AIMessage } from "@langchain/core/messages";
import { Command } from "@langchain/langgraph";
import { buildAgent, refunds, triageFormat } from "./triage.ts";

const finalTool = triageFormat[0].name;
const model = fakeModel()
  .respondWithTools([{ name: "lookup_billing", args: {} }])
  .respondWithTools([{ name: "issue_refund", args: { amountInr: 4999 } }])
  .respondWithTools([{ name: finalTool, args: { category: "billing", priority: "urgent", reply: "Refunded." } }]);

const agent = buildAgent(model);
const config = { configurable: { thread_id: "ticket-1" }, context: { accountId: "acct_42" } };

const paused: any = await agent.invoke(
  { messages: [{ role: "user", content: "Charged twice! Mail me at a@b.com" }] }, config);
assert.ok(paused.__interrupt__, "should pause before the refund");
assert.equal(refunds.length, 0);
assert.ok(!JSON.stringify(model.calls[0].messages).includes("a@b.com"), "email redacted");
console.log("paused for approval:", paused.__interrupt__[0].value.actionRequests[0].name);

const done: any = await agent.invoke(new Command({ resume: { decisions: [{ type: "approve" }] } }), config);
assert.deepEqual(refunds, [{ accountId: "acct_42", amountInr: 4999 }]);
console.log("result:", done.structuredResponse);
