// Stage 1: inbound lead intake -> CRM draft. Linear graph, no LLM.
import { Annotation, StateGraph, START, END } from "@langchain/langgraph";

const LeadState = Annotation.Root({
  rawPhone: Annotation<string>,
  rawEmail: Annotation<string>,
  zipCode: Annotation<string>,
  phone: Annotation<string>,
  email: Annotation<string>,
  territory: Annotation<string>,
  crmDraft: Annotation<Record<string, string>>,
});
type S = typeof LeadState.State;

const normalizeContact = (s: S) => {
  const digits = s.rawPhone.replace(/\D/g, "");
  return {
    phone: digits.length >= 10 ? `+1${digits.slice(-10)}` : digits,
    email: s.rawEmail.trim().toLowerCase(),
  };
};

const assignTerritory = (s: S) => ({ territory: s.zipCode.slice(0, 3) < "500" ? "north" : "south" });

const buildCrmDraft = (s: S) => ({
  crmDraft: { phone: s.phone, email: s.email, territory: s.territory, source: "web_form", stage: "new" },
});

export const intake = new StateGraph(LeadState)
  .addNode("normalize_contact", normalizeContact)
  .addNode("assign_territory", assignTerritory)
  .addNode("build_crm_draft", buildCrmDraft)
  .addEdge(START, "normalize_contact")
  .addEdge("normalize_contact", "assign_territory")
  .addEdge("assign_territory", "build_crm_draft")
  .addEdge("build_crm_draft", END)
  .compile();

const result = await intake.invoke({
  rawPhone: "  (555) 010-2233 ",
  rawEmail: "  Alex.Owner@Example.COM ",
  zipCode: "75201",
});
console.log(result.crmDraft);
// { phone: '+15550102233', email: 'alex.owner@example.com', territory: 'south', source: 'web_form', stage: 'new' }
