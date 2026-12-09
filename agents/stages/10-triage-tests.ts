// Stage 10: assert the route, not the prose. Run: node --test stages/10-triage-tests.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTriage } from "./03-ticket-triage.ts";

test("emergency never goes to FAQ", async () => {
  const out = await buildTriage().invoke({ subject: "No heat", body: "furnace emergency" });
  assert.equal(out.queue, "dispatch");
});

test("double charge goes to billing", async () => {
  const out = await buildTriage().invoke({ subject: "Refund", body: "double charged" });
  assert.equal(out.queue, "billing");
});

test("how-to question gets the FAQ", async () => {
  const out = await buildTriage().invoke({ subject: "Filter size", body: "What MERV for my unit?" });
  assert.equal(out.queue, "faq");
});
