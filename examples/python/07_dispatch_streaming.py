from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END


class DispatchState(TypedDict):
    job_id: str
    board_status: str
    tech: str
    eta_minutes: int


def assign_tech(state: DispatchState) -> dict:
    return {"board_status": "assigned", "tech": "Jordan-7", "eta_minutes": 45}


def mark_en_route(state: DispatchState) -> dict:
    return {"board_status": "en_route", "eta_minutes": 20}


def mark_on_site(state: DispatchState) -> dict:
    return {"board_status": "on_site", "eta_minutes": 0}


board = (
    StateGraph(DispatchState)
    .add_node("assign_tech", assign_tech)
    .add_node("mark_en_route", mark_en_route)
    .add_node("mark_on_site", mark_on_site)
    .add_edge(START, "assign_tech")
    .add_edge("assign_tech", "mark_en_route")
    .add_edge("mark_en_route", "mark_on_site")
    .add_edge("mark_on_site", END)
    .compile()
)

inputs = {
    "job_id": "JOB-1042",
    "board_status": "queued",
    "tech": "",
    "eta_minutes": -1,
}

print("--- updates (patch per node) ---")
for chunk in board.stream(inputs, stream_mode="updates"):
    # e.g. push to websocket / SSE for the dispatch map
    print(chunk)

print("--- values (full state) ---")
for chunk in board.stream(inputs, stream_mode="values"):
    print(chunk["board_status"], chunk.get("tech"), chunk.get("eta_minutes"))
