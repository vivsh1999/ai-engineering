# test_triage.py — reuse Stage 3 graph builder
from typing import Literal
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END


class TicketState(TypedDict):
    subject: str
    body: str
    queue: str
    reply: str


def classify(state: TicketState) -> dict:
    text = f"{state['subject']} {state['body']}".lower()
    if any(k in text for k in ("no heat", "emergency", "gas smell")):
        return {"queue": "dispatch"}
    if any(k in text for k in ("invoice", "refund", "charged")):
        return {"queue": "billing"}
    return {"queue": "faq"}


def route(state: TicketState) -> Literal["to_dispatch", "to_billing", "to_faq"]:
    return {
        "dispatch": "to_dispatch",
        "billing": "to_billing",
        "faq": "to_faq",
    }[state["queue"]]


def to_dispatch(state: TicketState) -> dict:
    return {"reply": "paged"}


def to_billing(state: TicketState) -> dict:
    return {"reply": "billing_case"}


def to_faq(state: TicketState) -> dict:
    return {"reply": "faq"}


def build_triage():
    b = StateGraph(TicketState)
    b.add_node("classify", classify)
    b.add_node("to_dispatch", to_dispatch)
    b.add_node("to_billing", to_billing)
    b.add_node("to_faq", to_faq)
    b.add_edge(START, "classify")
    b.add_conditional_edges(
        "classify",
        route,
        {"to_dispatch": "to_dispatch", "to_billing": "to_billing", "to_faq": "to_faq"},
    )
    b.add_edge("to_dispatch", END)
    b.add_edge("to_billing", END)
    b.add_edge("to_faq", END)
    return b.compile()


def test_emergency_not_faq():
    g = build_triage()
    out = g.invoke(
        {"subject": "No heat", "body": "furnace emergency", "queue": "", "reply": ""}
    )
    assert out["queue"] == "dispatch"
    assert out["reply"] == "paged"


def test_refund_to_billing():
    g = build_triage()
    out = g.invoke(
        {"subject": "Refund", "body": "double charged", "queue": "", "reply": ""}
    )
    assert out["queue"] == "billing"


if __name__ == "__main__":
    test_emergency_not_faq()
    test_refund_to_billing()
    print("2 passed")
