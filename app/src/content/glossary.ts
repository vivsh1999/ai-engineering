/**
 * Plain-language explanations shown when a learner hovers or taps a term.
 * Keep each one understandable without reading any other lesson.
 * `match` is a regex source; acronyms are case-sensitive, so list casing variants explicitly.
 */
export const GLOSSARY: { match: string; tip: string }[] = [
  // Course words
  { match: "[Gg]yms?", tip: "An interactive practice simulator on the lesson page. You switch failures on and watch what breaks. No API key needed." },
  { match: "[Cc]ourse repo", tip: "This course’s public code on GitHub (vivsh1999/ai-engineering). File paths like agents/… or pg/… are inside it." },
  { match: "[Cc]apstone", tip: "A final project that combines what the earlier lessons taught into one working app." },
  { match: "[Gg]olden cases?", tip: "A saved example with a known correct result. CI re-runs it to catch regressions." },

  // Agent basics
  { match: "[Ll]east agency", tip: "Give the system only as much freedom as the task needs: fixed code before an agent." },
  { match: "HITL", tip: "Human in the loop: the run pauses until a person approves, edits or rejects." },
  { match: "RAG", tip: "Retrieval-augmented generation: search your documents first, then have the model answer from what was found." },
  { match: "LlamaIndex", tip: "A data/RAG toolkit: Document → Node (chunk) → Index → Retriever → QueryEngine. Strong for ingestion and retrieval; not a LangGraph replacement for durable HITL." },
  { match: "LlamaParse", tip: "LlamaIndex’s layout-aware document parser for messy PDFs, tables, and scans before you index them." },
  { match: "QueryEngine", tip: "In LlamaIndex: retriever plus response synthesis — returns an answer and the source nodes used (citations)." },
  { match: "[Cc]heckpointers?", tip: "The part of LangGraph that saves a run’s state after each step, so it can pause, resume or survive a restart." },
  { match: "thread_id", tip: "The id of one conversation or case. Saved state is looked up by it." },
  { match: "[Ii]dempotent", tip: "Safe to run twice: the second run changes nothing, so a retry can’t charge or record something again." },
  { match: "[Tt]rajectory", tip: "The path a run took: which steps and tools ran, in what order. Not just the final reply." },
  { match: "[Gg]roundedness", tip: "Whether every claim in an answer is supported by the documents that were retrieved." },
  { match: "[Cc]ontext rot", tip: "The model gets worse at finding and using facts as its input fills up with more text." },
  { match: "[Pp]rompt injection", tip: "Text in user input, documents or web pages that tries to override the model’s instructions." },
  { match: "Rule of Two", tip: "Don’t let one agent do all three without a human check: read untrusted input, access private data, and act or send outward." },
  { match: "[Cc]onfused[- ]deputy", tip: "A trusted program is tricked into using its own permissions on an attacker’s behalf." },
  { match: "OWASP", tip: "A non-profit that publishes widely used lists of top security risks, including ones for AI agents." },

  // Protocols and ops
  { match: "MCP", tip: "Model Context Protocol: a standard way to plug tools and data sources into an AI app." },
  { match: "A2A", tip: "Agent2Agent: a protocol for one agent to hand a task to another, even across companies and frameworks." },
  { match: "Agent Cards?", tip: "A small published file that says what an agent can do and how to authenticate to it." },
  { match: "SLOs?", tip: "Service level objective: a target you hold yourself to, such as 95% of replies under 3 seconds." },
  { match: "p95", tip: "95th percentile: 95% of requests are at least this fast; the slowest 5% are worse." },

  // Models
  { match: "LoRA", tip: "A cheap form of fine-tuning that trains small add-on weights and leaves the base model unchanged." },
  { match: "[Dd]istillation", tip: "Training a smaller, cheaper model to imitate a larger one." },
  { match: "System One", tip: "Models that return typed values or choices with a confidence score instead of writing free text." },
  { match: "p_null", tip: "The model’s probability that the value you asked for isn’t there at all." },

  // Postgres lab
  { match: "Q1", tip: "Lab query 1: the 20 newest orders for one tenant (filter by tenant_id, sort by created_at)." },
  { match: "Q2", tip: "Lab query 2: the 100 oldest orders still in “pending” status." },
  { match: "Q3", tip: "Lab query 3: find orders by email, ignoring upper/lower case: lower(email) = …" },
  { match: "Q4", tip: "Lab query 4: a deep page of one tenant’s orders, skipping 8,000 rows with OFFSET." },
  { match: "Q5", tip: "Lab query 5: count orders whose JSON meta column says channel = partner." },
  { match: "[Kk]eyset", tip: "Pagination that asks for rows after the last one you saw, instead of skipping N rows." },
  { match: "MVCC", tip: "Multi-version concurrency control: Postgres keeps old row versions so readers and writers don’t block each other." },
  { match: "HNSW", tip: "A graph-based index for fast “find the most similar vectors” search." },
  { match: "IVFFlat", tip: "A vector index that groups vectors into lists and searches only the closest lists." },
];
