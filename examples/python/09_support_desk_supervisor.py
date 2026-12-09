from typing import Annotated, Literal
from typing_extensions import TypedDict

from langchain.messages import AnyMessage, AIMessage, HumanMessage
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.types import Command


class DeskState(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]
    specialist: str


SPECIALISTS = ("support", "billing", "account")


def supervisor(state: DeskState) -> Command[Literal["support", "billing", "account", "__end__"]]:
    last = state["messages"][-1]
    if isinstance(last, AIMessage) and last.name in SPECIALISTS:
        return Command(goto=END)

    text = (last.content or "").lower()
    if any(w in text for w in ("invoice", "refund", "charge", "seat", "payment")):
        return Command(goto="billing", update={"specialist": "billing"})
    if any(w in text for w in ("password", "2fa", "login", "sso", "hacked")):
        return Command(goto="account", update={"specialist": "account"})
    if any(w in text for w in ("how do i", "feature", "integrate", "api", "bug")):
        return Command(goto="support", update={"specialist": "support"})
    return Command(goto=END)


def support(state: DeskState) -> dict:
    return {
        "messages": [
            AIMessage(
                name="support",
                content="Support: here's the setup guide + I'll file a ticket if it still fails.",
            )
        ]
    }


def billing(state: DeskState) -> dict:
    return {
        "messages": [
            AIMessage(
                name="billing",
                content="Billing: I can draft a credit or send the March invoice PDF — which do you need?",
            )
        ]
    }


def account(state: DeskState) -> dict:
    return {
        "messages": [
            AIMessage(
                name="account",
                content="Account: starting a secure password reset + session revoke flow.",
            )
        ]
    }


builder = StateGraph(DeskState)
builder.add_node("supervisor", supervisor)
builder.add_node("support", support)
builder.add_node("billing", billing)
builder.add_node("account", account)
builder.add_edge(START, "supervisor")
# supervisor routes via Command — no outgoing add_edge
builder.add_edge("support", "supervisor")
builder.add_edge("billing", "supervisor")
builder.add_edge("account", "supervisor")
desk = builder.compile()

cases = [
    "I was charged twice for a seat",
    "How do I integrate the webhooks API?",
    "I think my account was hacked — reset login",
]
for c in cases:
    out = desk.invoke({"messages": [HumanMessage(c)], "specialist": ""})
    print(out["specialist"], "→", out["messages"][-1].content[:60], "...")
