from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END


# --- child: on-site inspection ---
class InspectionState(TypedDict):
    job_id: str
    checklist_done: bool
    findings: list[str]
    severity: str


def run_checklist(state: InspectionState) -> dict:
    return {
        "checklist_done": True,
        "findings": ["cracked heat exchanger", "dirty flame sensor"],
    }


def score_severity(state: InspectionState) -> dict:
    severe = any("cracked" in f or "leak" in f for f in state["findings"])
    return {"severity": "high" if severe else "low"}


inspection = (
    StateGraph(InspectionState)
    .add_node("run_checklist", run_checklist)
    .add_node("score_severity", score_severity)
    .add_edge(START, "run_checklist")
    .add_edge("run_checklist", "score_severity")
    .add_edge("score_severity", END)
    .compile()
)


# --- parent: quote builder (different schema) ---
class QuoteState(TypedDict):
    job_id: str
    customer: str
    findings_summary: str
    quote_total: float
    requires_manager: bool


RATE = {"high": 1850.0, "low": 220.0}


def run_inspection(state: QuoteState) -> dict:
    child = inspection.invoke(
        {
            "job_id": state["job_id"],
            "checklist_done": False,
            "findings": [],
            "severity": "",
        }
    )
    return {
        "findings_summary": "; ".join(child["findings"]),
        "quote_total": RATE[child["severity"]],
        "requires_manager": child["severity"] == "high",
    }


sales_job = (
    StateGraph(QuoteState)
    .add_node("run_inspection", run_inspection)
    .add_edge(START, "run_inspection")
    .add_edge("run_inspection", END)
    .compile()
)

print(
    sales_job.invoke(
        {
            "job_id": "JOB-2201",
            "customer": "CUS-88",
            "findings_summary": "",
            "quote_total": 0.0,
            "requires_manager": False,
        }
    )
)
# findings_summary set, quote_total 1850.0, requires_manager True
