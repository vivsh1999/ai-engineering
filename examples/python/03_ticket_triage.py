from typing import Literal
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END


class TicketState(TypedDict):
    subject: str
    body: str
    queue: str
    reply: str


EMERGENCY = ("no heat", "no cooling", "gas smell", "flooding", "emergency")
BILLING = ("invoice", "charged", "refund", "double billed", "payment")


def classify(state: TicketState) -> dict:
    text = f"{state['subject']} {state['body']}".lower()
    if any(k in text for k in EMERGENCY):
        queue = "dispatch"
    elif any(k in text for k in BILLING):
        queue = "billing"
    else:
        queue = "faq"
    return {"queue": queue}


def route(state: TicketState) -> Literal["to_dispatch", "to_billing", "to_faq"]:
    return {
        "dispatch": "to_dispatch",
        "billing": "to_billing",
        "faq": "to_faq",
    }[state["queue"]]


def to_dispatch(state: TicketState) -> dict:
    return {"reply": "Escalated to on-call dispatch. ETA SMS within 15 min."}


def to_billing(state: TicketState) -> dict:
    return {"reply": "Opened billing case. A specialist will review charges."}


def to_faq(state: TicketState) -> dict:
    return {"reply": "Thanks — filter tips & maintenance FAQ: https://example.com/faq"}


builder = StateGraph(TicketState)
builder.add_node("classify", classify)
builder.add_node("to_dispatch", to_dispatch)
builder.add_node("to_billing", to_billing)
builder.add_node("to_faq", to_faq)
builder.add_edge(START, "classify")
builder.add_conditional_edges(
    "classify",
    route,
    {
        "to_dispatch": "to_dispatch",
        "to_billing": "to_billing",
        "to_faq": "to_faq",
    },
)
builder.add_edge("to_dispatch", END)
builder.add_edge("to_billing", END)
builder.add_edge("to_faq", END)
triage = builder.compile()

print(triage.invoke({"subject": "No heat", "body": "Furnace dead — emergency", "queue": "", "reply": ""})["queue"])
# dispatch
print(triage.invoke({"subject": "Invoice", "body": "I was double charged", "queue": "", "reply": ""})["queue"])
# billing
print(triage.invoke({"subject": "Filter size", "body": "What MERV for my unit?", "queue": "", "reply": ""})["queue"])
# faq
