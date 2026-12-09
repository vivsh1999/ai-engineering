import operator
from typing import Annotated
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END


class JobState(TypedDict):
    job_id: str
    status: str  # overwrite (default)
    notes: Annotated[list[str], operator.add]  # append


def mark_en_route(state: JobState) -> dict:
    return {
        "status": "en_route",
        "notes": [f"{state['job_id']}: tech departed warehouse"],
    }


def mark_on_site(state: JobState) -> dict:
    return {
        "status": "on_site",
        "notes": [f"{state['job_id']}: arrived; diagnosing unit"],
    }


def mark_complete(state: JobState) -> dict:
    return {
        "status": "complete",
        "notes": [f"{state['job_id']}: capacitor replaced; invoice sent"],
    }


job_flow = (
    StateGraph(JobState)
    .add_node("en_route", mark_en_route)
    .add_node("on_site", mark_on_site)
    .add_node("complete", mark_complete)
    .add_edge(START, "en_route")
    .add_edge("en_route", "on_site")
    .add_edge("on_site", "complete")
    .add_edge("complete", END)
    .compile()
)

out = job_flow.invoke({"job_id": "JOB-1042", "status": "queued", "notes": []})
print(out["status"])  # complete
print(out["notes"])
# ['JOB-1042: tech departed warehouse',
#  'JOB-1042: arrived; diagnosing unit',
#  'JOB-1042: capacitor replaced; invoice sent']
