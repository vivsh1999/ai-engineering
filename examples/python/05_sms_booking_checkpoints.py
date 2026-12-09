from typing import Annotated
from typing_extensions import TypedDict

from langchain.messages import AnyMessage, AIMessage, HumanMessage
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages


class BookingSmsState(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]
    service: str
    address: str
    preferred_window: str
    stage: str  # intake | scheduling | confirmed


def extract_and_reply(state: BookingSmsState) -> dict:
    text = state["messages"][-1].content.lower()
    updates: dict = {}

    if not state.get("service"):
        if "ac" in text or "cool" in text:
            updates["service"] = "ac_repair"
        elif "heat" in text or "furnace" in text:
            updates["service"] = "heating"

    if "st" in text or "ave" in text or "rd" in text:
        # naive address capture for the exercise
        updates["address"] = state["messages"][-1].content

    if any(d in text for d in ("thu", "fri", "morning", "afternoon")):
        updates["preferred_window"] = state["messages"][-1].content.strip()

    service = updates.get("service", state.get("service") or "")
    address = updates.get("address", state.get("address") or "")
    window = updates.get("preferred_window", state.get("preferred_window") or "")

    if service and address and window:
        updates["stage"] = "confirmed"
        reply = f"Booked hold: {service} at {address} — window '{window}'. We'll text the tech ETA."
    elif service and address:
        updates["stage"] = "scheduling"
        reply = "Got the job details. What day/time window works (e.g. Thu afternoon)?"
    elif service:
        updates["stage"] = "intake"
        reply = "Understood. What's the service address?"
    else:
        updates["stage"] = "intake"
        reply = "Happy to help — AC repair or heating?"

    updates["messages"] = [AIMessage(content=reply)]
    return updates


graph = (
    StateGraph(BookingSmsState)
    .add_node("extract_and_reply", extract_and_reply)
    .add_edge(START, "extract_and_reply")
    .add_edge("extract_and_reply", END)
    .compile(checkpointer=InMemorySaver())
)

# Same customer conversation across two "sessions"
config = {"configurable": {"thread_id": "sms-cus-88"}}

t1 = graph.invoke(
    {
        "messages": [HumanMessage("AC not cooling at 1200 Maple St")],
        "service": "",
        "address": "",
        "preferred_window": "",
        "stage": "",
    },
    config,
)
print(t1["stage"], t1["messages"][-1].content)
# scheduling / Got the job details...

t2 = graph.invoke(
    {"messages": [HumanMessage("Thursday afternoon works")]},
    config,
)
print(t2["stage"], t2["service"], t2["address"])
# confirmed ac_repair 1200 Maple St...

snap = graph.get_state(config)
print("msgs on thread:", len(snap.values["messages"]))
