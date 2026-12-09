from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END


class LeadState(TypedDict):
    raw_phone: str
    raw_email: str
    zip_code: str
    phone: str
    email: str
    territory: str
    crm_draft: dict


def normalize_contact(state: LeadState) -> dict:
    digits = "".join(c for c in state["raw_phone"] if c.isdigit())
    phone = f"+1{digits[-10:]}" if len(digits) >= 10 else digits
    return {
        "phone": phone,
        "email": state["raw_email"].strip().lower(),
    }


def assign_territory(state: LeadState) -> dict:
    # Toy map — replace with real geo / franchise lookup
    z = state["zip_code"][:3]
    territory = "north" if z < "500" else "south"
    return {"territory": territory}


def build_crm_draft(state: LeadState) -> dict:
    return {
        "crm_draft": {
            "phone": state["phone"],
            "email": state["email"],
            "territory": state["territory"],
            "source": "web_form",
            "stage": "new",
        }
    }


intake = (
    StateGraph(LeadState)
    .add_node("normalize_contact", normalize_contact)
    .add_node("assign_territory", assign_territory)
    .add_node("build_crm_draft", build_crm_draft)
    .add_edge(START, "normalize_contact")
    .add_edge("normalize_contact", "assign_territory")
    .add_edge("assign_territory", "build_crm_draft")
    .add_edge("build_crm_draft", END)
    .compile()
)

result = intake.invoke(
    {
        "raw_phone": "  (555) 010-2233 ",
        "raw_email": "  Alex.Owner@Example.COM ",
        "zip_code": "75201",
        "phone": "",
        "email": "",
        "territory": "",
        "crm_draft": {},
    }
)
print(result["crm_draft"])
# {'phone': '+15550102233', 'email': 'alex.owner@example.com',
#  'territory': 'south', 'source': 'web_form', 'stage': 'new'}
