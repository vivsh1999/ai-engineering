from typing_extensions import TypedDict
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import StateGraph, START, END
from langgraph.types import Command, interrupt


class RefundState(TypedDict):
    account_id: str
    reason: str
    amount_usd: float
    draft: dict
    approved: bool
    ledger_status: str


def draft_credit(state: RefundState) -> dict:
    return {
        "draft": {
            "account_id": state["account_id"],
            "amount_usd": state["amount_usd"],
            "reason": state["reason"],
            "type": "goodwill_credit",
        }
    }


def manager_approve(state: RefundState) -> dict:
    decision = interrupt(
        {
            "action": "approve_credit",
            "draft": state["draft"],
            "policy_hint": "Credits over $100 need manager OK",
        }
    )
    return {"approved": bool(decision)}


def post_to_ledger(state: RefundState) -> dict:
    if not state["approved"]:
        return {"ledger_status": "rejected_by_manager"}
    # Irreversible write belongs here — after human decision
    credit_id = f"CR-{state['account_id']}-{int(state['amount_usd'])}"
    return {"ledger_status": f"issued:{credit_id}"}


refund_flow = (
    StateGraph(RefundState)
    .add_node("draft_credit", draft_credit)
    .add_node("manager_approve", manager_approve)
    .add_node("post_to_ledger", post_to_ledger)
    .add_edge(START, "draft_credit")
    .add_edge("draft_credit", "manager_approve")
    .add_edge("manager_approve", "post_to_ledger")
    .add_edge("post_to_ledger", END)
    .compile(checkpointer=InMemorySaver())
)

config = {"configurable": {"thread_id": "refund-acc-441"}}

paused = refund_flow.invoke(
    {
        "account_id": "ACC-441",
        "reason": "duplicate seat charge on March invoice",
        "amount_usd": 180.0,
        "draft": {},
        "approved": False,
        "ledger_status": "",
    },
    config,
)
print("paused:", paused)  # inspect __interrupt__ / interrupts per API version

issued = refund_flow.invoke(Command(resume=True), config)
print(issued["ledger_status"])
# issued:CR-ACC-441-180
