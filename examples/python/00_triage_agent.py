# Support-ticket triage with create_agent. Python twin of agents/triage.ts.
# Runs without an API key: a scripted fake model plays the LLM's turns.
from dataclasses import dataclass
from typing import Literal
from pydantic import BaseModel, Field
from langchain.agents import create_agent
from langchain.agents.middleware import (
    HumanInTheLoopMiddleware, ModelCallLimitMiddleware, PIIMiddleware,
)
from langchain.agents.structured_output import ToolStrategy
from langchain.messages import AIMessage
from langchain.tools import tool, ToolRuntime
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import Command


@dataclass
class Context:
    account_id: str  # comes from YOUR auth layer, never from the model


accounts = {"acct_42": {"plan": "Agency", "last_charge_inr": 4999, "charges_this_month": 2}}
refunds: list[dict] = []


@tool
def lookup_billing(runtime: ToolRuntime[Context]) -> str:
    """Plan and charges for the signed-in account."""
    return str(accounts.get(runtime.context.account_id, {"error": "unknown account"}))


@tool
def issue_refund(amount_inr: float, runtime: ToolRuntime[Context]) -> str:
    """Refund a duplicate charge."""
    refunds.append({"account_id": runtime.context.account_id, "amount_inr": amount_inr})
    return f"Refund of INR {amount_inr} created"


class Triage(BaseModel):
    category: Literal["billing", "bug", "how_to"]
    priority: Literal["low", "normal", "urgent"]
    reply: str = Field(description="Draft reply to the customer")


class ScriptedModel(GenericFakeChatModel):
    def bind_tools(self, tools, **kwargs):
        return self


def build_agent(model):
    return create_agent(
        model=model,
        tools=[lookup_billing, issue_refund],
        system_prompt="You triage support tickets. Check billing before offering a refund.",
        context_schema=Context,
        response_format=ToolStrategy(Triage),
        middleware=[
            PIIMiddleware("email", strategy="redact"),        # keep emails out of the prompt
            ModelCallLimitMiddleware(run_limit=6),            # stop runaway loops
            HumanInTheLoopMiddleware(interrupt_on={"issue_refund": {"allowed_decisions": ["approve", "reject"]}}),
        ],
        checkpointer=InMemorySaver(),                         # required to pause and resume
    )


model = ScriptedModel(messages=iter([
    AIMessage(content="", tool_calls=[{"name": "lookup_billing", "args": {}, "id": "c1"}]),
    AIMessage(content="", tool_calls=[{"name": "issue_refund", "args": {"amount_inr": 4999}, "id": "c2"}]),
    AIMessage(content="", tool_calls=[{"name": "Triage", "args": {"category": "billing", "priority": "urgent", "reply": "Refunded."}, "id": "c3"}]),
]))
agent = build_agent(model)
config = {"configurable": {"thread_id": "ticket-1"}}
ctx = Context(account_id="acct_42")

paused = agent.invoke({"messages": [{"role": "user", "content": "Charged twice! Mail me at a@b.com"}]}, config, context=ctx)
print("paused for:", paused["__interrupt__"][0].value["action_requests"][0]["name"], "| refunds:", len(refunds))
done = agent.invoke(Command(resume={"decisions": [{"type": "approve"}]}), config, context=ctx)
print("refunds:", refunds)
print("result:", done["structured_response"])
