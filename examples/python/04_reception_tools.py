from typing import Annotated, Literal
from typing_extensions import TypedDict

from langchain.chat_models import init_chat_model
from langchain.messages import AnyMessage, HumanMessage, SystemMessage, ToolMessage
from langchain.tools import tool
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages


@tool
def crm_lookup_customer(phone: str) -> dict:
    """Look up a customer in CRM by phone (E.164 or last 10 digits)."""
    digits = "".join(c for c in phone if c.isdigit())[-10:]
    directory = {
        "5550102233": {
            "customer_id": "CUS-88",
            "name": "Alex Rivera",
            "address": "1200 Maple St",
            "plan": "maintenance_annual",
        }
    }
    return directory.get(digits, {"customer_id": None, "name": "unknown", "hint": "create_lead"})


@tool
def list_open_slots(service: str, zip_code: str) -> list[dict]:
    """Return next open appointment slots for a trade + zip."""
    # Stub Jobber / ServiceTitan / calendar adapter
    return [
        {"slot_id": "SLT-1", "start": "2026-05-12T09:00:00-05:00", "tech": "Jordan"},
        {"slot_id": "SLT-2", "start": "2026-05-12T13:00:00-05:00", "tech": "Sam"},
    ]


tools = [crm_lookup_customer, list_open_slots]
tools_by_name = {t.name: t for t in tools}
import os
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain.messages import AIMessage


class ScriptedModel(GenericFakeChatModel):
    """Plays back fixed replies so the loop runs without an API key."""

    def bind_tools(self, tools, **kwargs):
        return self


if os.environ.get("OPENAI_API_KEY"):
    model = init_chat_model("openai:gpt-4.1-mini", temperature=0).bind_tools(tools)
else:
    model = ScriptedModel(messages=iter([
        AIMessage(content="", tool_calls=[{"name": "crm_lookup_customer", "args": {"phone": "555-010-2233"}, "id": "call_1"}]),
        AIMessage(content="", tool_calls=[{"name": "list_open_slots", "args": {"service": "drain", "zip_code": "75201"}, "id": "call_2"}]),
        AIMessage(content="Thanks Alex. Jordan can come to 1200 Maple St on 12 May at 9:00, or Sam at 13:00. Which suits you?"),
    ]))


class ReceptionState(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]


SYS = SystemMessage(
    "You are the after-hours receptionist for River Plumbing. "
    "Use CRM lookup before offering slots. Confirm address + time clearly. "
    "Do not invent customers or slots — only use tool results."
)


def llm_call(state: ReceptionState) -> dict:
    return {"messages": [model.invoke([SYS] + list(state["messages"]))]}


def tool_node(state: ReceptionState) -> dict:
    last = state["messages"][-1]
    out: list[ToolMessage] = []
    for call in last.tool_calls:
        result = tools_by_name[call["name"]].invoke(call["args"])
        out.append(ToolMessage(content=str(result), tool_call_id=call["id"]))
    return {"messages": out}


def should_continue(state: ReceptionState) -> Literal["tools", "__end__"]:
    last = state["messages"][-1]
    return "tools" if getattr(last, "tool_calls", None) else END


builder = StateGraph(ReceptionState)
builder.add_node("llm", llm_call)
builder.add_node("tools", tool_node)
builder.add_edge(START, "llm")
builder.add_conditional_edges("llm", should_continue, {"tools": "tools", END: END})
builder.add_edge("tools", "llm")
reception = builder.compile()

result = reception.invoke(
    {
        "messages": [
            HumanMessage(
                "Hi — this is Alex, 555-010-2233. Can I get a plumber for a clogged drain in 75201?"
            )
        ]
    }
)
for m in result["messages"]:
    m.pretty_print()
