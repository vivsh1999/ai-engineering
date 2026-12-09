#!/usr/bin/env python3
"""Bare tool loop — no LangChain. Fake model, no API key."""
from __future__ import annotations

import json

TOOLS = {
    "lookup_billing": lambda args: {
        "plan": "Agency",
        "chargesThisMonth": 2,
        "lastChargeInr": 4999,
    },
    "issue_refund": lambda args: f"Refund of INR {args['amountInr']} created",
}


def fake_model(messages: list[dict]) -> dict:
    human = next(m["content"] for m in reversed(messages) if m["role"] == "user").lower()
    called = {m.get("name") for m in messages if m["role"] == "tool"}
    if "lookup_billing" not in called:
        return {
            "role": "assistant",
            "content": "",
            "tool_calls": [{"id": "1", "name": "lookup_billing", "args": {}}],
        }
    if "charged twice" in human and "issue_refund" not in called:
        bill = next(m for m in messages if m.get("name") == "lookup_billing")
        amt = json.loads(bill["content"])["lastChargeInr"]
        return {
            "role": "assistant",
            "content": "",
            "tool_calls": [{"id": "2", "name": "issue_refund", "args": {"amountInr": amt}}],
        }
    return {"role": "assistant", "content": "Done — refunded the duplicate charge."}


def run(user: str, max_steps: int = 6) -> list[dict]:
    messages: list[dict] = [{"role": "user", "content": user}]
    for _ in range(max_steps):
        ai = fake_model(messages)
        messages.append(ai)
        calls = ai.get("tool_calls") or []
        if not calls:
            return messages
        for c in calls:
            result = TOOLS[c["name"]](c["args"])
            content = result if isinstance(result, str) else json.dumps(result)
            messages.append(
                {
                    "role": "tool",
                    "name": c["name"],
                    "tool_call_id": c["id"],
                    "content": content,
                }
            )
    raise RuntimeError("max_steps exceeded — always ship a hard stop")


if __name__ == "__main__":
    print(json.dumps(run("I was charged twice this month!"), indent=2))
