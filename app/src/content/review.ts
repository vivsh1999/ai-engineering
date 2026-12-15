import type { Lesson } from "./types";

/** Day 16 — the interview drill as a lesson, so the last day of the guided path has a real step. */
export const REVIEW_LESSONS: Lesson[] = [
  {
    id: "review-1", track: "review", day: 16, minutes: 45,
    title: "Interview drill: explain the stack aloud",
    scenario: "A hiring manager asks you to walk through an agent you shipped. You have two minutes and no slides.",
    intro: `The drill is where the course becomes speech. Every earlier day gave you a mechanism; the interview asks you to tie them together under time pressure.

Use one structure for every answer:

1. **Decision** — what you chose and the constraint that forced it
2. **Mechanism** — the one piece that makes it safe or correct (checkpointer, reducer, path map, keyset index)
3. **Evidence** — a number or a failing case from your own runs
4. **Limit** — what you would still watch or change

Answer aloud before you read the outline. If you cannot finish a sentence without notes, you have not learned that lesson yet; revisit it.`,
    goals: [
      "Answer any drill question in under two minutes using the four-part structure",
      "Name the mechanism that protects each rule, not only the rule",
      "Rate yourself honestly and send shaky answers back to their lesson",
    ],
    pitfalls: [
      "Reciting the outline word for word instead of explaining the mechanism",
      "Claiming production experience you do not have (say what you built in the lab)",
      "Skipping the limit: interviewers probe what you would monitor next",
    ],
    quiz: [
      { q: "What is the right order for a drill answer?", options: ["Limit, then decision", "Decision, mechanism, evidence, limit", "Code first, then the question", "Evidence only"], answer: 1, why: "The four-part structure keeps the answer short and checkable." },
      { q: "You forget a detail mid-answer. Best move?", options: ["Invent a number", "Name the mechanism and say how you would check it", "Stop talking", "Read the whole lesson aloud"], answer: 1, why: "Explaining how you would verify shows real understanding." },
      { q: "A question asks about a system you only tested in the lab. How do you frame it?", options: ["As production experience", "As lab practice, with the numbers you measured", "Skip the question", "Say you have no experience at all"], answer: 1, why: "Honest framing with evidence is more credible than an inflated claim." },
    ],
    practice: [
      "Answer five drill questions aloud, timing each with the built-in timer, before opening the outline.",
      "For each shaky rating, write the one mechanism you missed and revisit its lesson.",
      "Record a 2-minute answer for your strongest project and listen back for filler words.",
    ],
    interview: [
      { q: "Walk me through an agent you built.", a: "Decision: a graph, not a free loop, because the business process needs approval before writes. Mechanism: a Postgres checkpointer with a thread id per case, and an interrupt before the irreversible step. Evidence: killing the process mid-wait and resuming gave one ledger row. Limit: I would monitor approval latency and add evals for routing before I trusted it at volume." },
    ],
    resources: [
      { label: "LangGraph.js", href: "https://docs.langchain.com/oss/javascript/langgraph/" },
      { label: "OWASP Top 10 for Agentic Applications", href: "https://genai.owasp.org/" },
    ],
  },
];
