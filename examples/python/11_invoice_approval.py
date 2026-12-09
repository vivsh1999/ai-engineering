# Accounts payable: extract -> validate -> (review) -> post once.
# Python twin of agents/invoice.ts. Runs without an API key.
from typing import Optional
from typing_extensions import TypedDict
from pydantic import BaseModel
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import StateGraph, START, END
from langgraph.types import Command, RetryPolicy, interrupt


class Invoice(BaseModel):
    vendor: str
    number: str
    po_number: str
    amount_inr: float


class State(TypedDict, total=False):
    text: str
    invoice: dict  # plain dict: checkpoints serialize it safely
    problems: list[str]
    approved: bool
    status: str


purchase_orders = {"PO-7": 120000, "PO-8": 18000}  # stand-in for the ERP
ledger: dict[str, float] = {}


def fake_extract(text: str) -> Invoice:
    # In production: model.with_structured_output(Invoice).invoke(...)
    return Invoice(vendor="Acme", number="INV-1", po_number="PO-7", amount_inr=90000)


def extract(s: State) -> dict:
    return {"invoice": fake_extract(s["text"]).model_dump()}  # the LLM only reads


def validate(s: State) -> dict:  # plain code decides, no LLM
    inv = s["invoice"]
    po = purchase_orders.get(inv["po_number"])
    if po is None:
        return {"problems": ["unknown PO"]}
    return {"problems": ["amount above PO"] if inv["amount_inr"] > po else []}


def review(s: State) -> dict:
    # Re-runs from the top on resume: keep side effects out of here.
    answer = interrupt({"invoice": s["invoice"], "problems": s["problems"]})
    return {"approved": answer.get("approved") is True}


def post(s: State) -> dict:
    key = f"{s['invoice']['vendor']}:{s['invoice']['number']}"
    ledger.setdefault(key, s["invoice"]["amount_inr"])  # idempotent write
    return {"status": "posted"}


def reject(s: State) -> dict:
    return {"status": "rejected"}


def needs_review(s: State) -> str:
    return "review" if s["problems"] or s["invoice"]["amount_inr"] > 50000 else "post"


graph = (
    StateGraph(State)
    .add_node("extract", extract, retry_policy=RetryPolicy(max_attempts=3))
    .add_node("validate", validate)
    .add_node("review", review)
    .add_node("post", post)
    .add_node("reject", reject)
    .add_edge(START, "extract")
    .add_edge("extract", "validate")
    .add_conditional_edges("validate", needs_review, ["review", "post"])
    .add_conditional_edges("review", lambda s: "post" if s["approved"] else "reject", ["post", "reject"])
    .add_edge("post", END)
    .add_edge("reject", END)
    .compile(checkpointer=InMemorySaver())  # use PostgresSaver in production
)

config = {"configurable": {"thread_id": "inv-1"}}
paused = graph.invoke({"text": "...invoice text..."}, config)
print("waiting:", bool(paused.get("__interrupt__")), "| next:", graph.get_state(config).next)
done = graph.invoke(Command(resume={"approved": True}), config)
print(done["status"], "| ledger rows:", len(ledger))
# waiting: True | next: ('review',)
# posted | ledger rows: 1
