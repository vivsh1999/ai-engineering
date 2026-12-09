import assert from "node:assert/strict";
import { fakeModel } from "@langchain/core/testing";
import { Command } from "@langchain/langgraph";
import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import { buildGraph, ledger } from "./invoice.ts";

const [step, id = "inv-1", amount = "90000"] = process.argv.slice(2);
const saver = PostgresSaver.fromConnString("postgres://postgres@localhost:5433/study");
await saver.setup();

const model = fakeModel().structuredResponse({ vendor: "Acme", number: id, poNumber: "PO-7", amountInr: Number(amount) });
const graph = buildGraph(model, saver);
const config = { configurable: { thread_id: id } };

const out: any = step === "start"
  ? await graph.invoke({ text: "…invoice text…" }, config)
  : await graph.invoke(new Command({ resume: { approved: step === "approve" } }), config);

console.log(step, id, out.__interrupt__ ? "WAITING FOR APPROVAL" : out.status, "| ledger rows:", ledger.size);
await saver.end();
