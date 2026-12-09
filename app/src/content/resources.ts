export type ResourceTier = "S" | "A" | "B";
export type ResourceCost = "Free" | "Paid" | "Free + paid";
export type ResourceKind = "blog" | "docs" | "course" | "other";

/** Subject ids used by the hub catalog (excludes interview drill). */
export type ResourceSubject =
  | "foundations"
  | "models"
  | "adaptation"
  | "langchain"
  | "langgraph"
  | "rag"
  | "evals"
  | "security"
  | "context"
  | "postgres"
  | "mcp"
  | "voice"
  | "deploy"
  | "inference"
  | "typescript";

export interface Resource {
  id: string;
  category: string;
  title: string;
  url: string;
  why: string;
  tier: ResourceTier;
  cost: string;
  /** Fetched/confirmed live during Dec 2026 research pass */
  verified?: boolean;
  /** Top shortlist — start here */
  must?: boolean;
  /** Content shape — blogs are optional further reading */
  kind?: ResourceKind;
  /** Hub subjects this resource deepens */
  subjects?: ResourceSubject[];
}

/** Curated AI Engineering library — researched Dec 2026 (+ blog pass). */
export const RESOURCES: Resource[] = [
  { id: "Cou-001", category: "Courses & academies", title: "LangChain Academy", url: "https://academy.langchain.com/", why: "Free agent lifecycle courses: Build/Test/Deploy/Monitor", tier: "S", cost: "Free", verified: true, must: true },
  { id: "Cou-002", category: "Courses & academies", title: "Intro to LangGraph (Python)", url: "https://academy.langchain.com/courses/intro-to-langgraph", why: "55 lessons: state, HITL, memory, subgraphs, deploy", tier: "S", cost: "Free", verified: true, must: true },
  { id: "Cou-003", category: "Courses & academies", title: "Introduction to LangChain (Python)", url: "https://academy.langchain.com/courses/intro-to-langchain", why: "create_agent path + LangSmith debug", tier: "S", cost: "Free" },
  { id: "Cou-004", category: "Courses & academies", title: "Introduction to Deep Agents", url: "https://academy.langchain.com/courses/foundation-introduction-to-deepagents", why: "Long-running harness: filesystem, subagents, MCP, HITL", tier: "S", cost: "Free", verified: true, must: true },
  { id: "Cou-005", category: "Courses & academies", title: "LangSmith Essentials", url: "https://academy.langchain.com/courses/quickstart-langsmith-essentials", why: "Tracing \u2192 offline evals \u2192 deploy \u2192 online monitors", tier: "S", cost: "Free", verified: true, must: true },
  { id: "Cou-006", category: "Courses & academies", title: "Improving Agents With Evals", url: "https://academy.langchain.com/courses/improving-agents-with-evals", why: "Datasets, judges, CI evals, production online loop", tier: "S", cost: "Free", verified: true, must: true },
  { id: "Cou-007", category: "Courses & academies", title: "Ambient Agents with LangGraph", url: "https://academy.langchain.com/courses/ambient-agents/", why: "Email ambient agent project + LangSmith evals", tier: "A", cost: "Free", verified: true },
  { id: "Cou-008", category: "Courses & academies", title: "Managed Agents course", url: "https://academy.langchain.com/courses/building-and-deploying-managed-agents", why: "Deploy managed runtime with auth + evals", tier: "A", cost: "Free" },
  { id: "Cou-009", category: "Courses & academies", title: "DeepLearning.AI Courses", url: "https://www.deeplearning.ai/courses", why: "Highest-signal short courses: agents, MCP, RAG, coding agents", tier: "S", cost: "Free", must: true },
  { id: "Cou-010", category: "Courses & academies", title: "DL.AI Agentic AI (Andrew Ng)", url: "https://www.deeplearning.ai/courses/agentic-ai", why: "Framework-free patterns + evals + cost/latency", tier: "S", cost: "Free", must: true },
  { id: "Cou-011", category: "Courses & academies", title: "Hugging Face Agents Course", url: "https://huggingface.co/learn/agents-course/en/unit0/introduction", why: "Free multi-framework agents + GAIA cert path", tier: "S", cost: "Free", must: true },
  { id: "Cou-012", category: "Courses & academies", title: "Hugging Face MCP Course", url: "https://huggingface.co/learn/mcp-course/en/unit0/introduction", why: "MCP theory + SDKs + deploy", tier: "A", cost: "Free" },
  { id: "Cou-013", category: "Courses & academies", title: "Hugging Face LLM Course", url: "https://huggingface.co/learn/llm-course/en/chapter1/1", why: "Transformers \u2192 modern LLM track", tier: "A", cost: "Free" },
  { id: "Cou-014", category: "Courses & academies", title: "Claude Academy", url: "https://academy.claude.com/courses", why: "Anthropic: API, agents, MCP, evals", tier: "S", cost: "Free", must: true },
  { id: "Cou-015", category: "Courses & academies", title: "OpenAI Academy", url: "https://openai.com/academy/", why: "Official OpenAI learning hub", tier: "A", cost: "Free" },
  { id: "Cou-016", category: "Courses & academies", title: "OpenAI Cookbook", url: "https://github.com/openai/openai-cookbook", why: "Canonical API recipes including agent evals", tier: "A", cost: "Free", verified: true },
  { id: "Cou-017", category: "Courses & academies", title: "Google Skills \u2014 ADK Agents", url: "https://www.skills.google/paths/3545", why: "Google Cloud ADK + MCP agent path", tier: "A", cost: "Free" },
  { id: "Cou-018", category: "Courses & academies", title: "MIT CSAIL AI Engineer Intensive", url: "https://concepts.csail.mit.edu/ai-engineer-intensive", why: "9-week live intensive", tier: "A", cost: "Paid" },
  { id: "Uni-019", category: "University & MOOCs", title: "Stanford CS329Z Engineering AI Agents", url: "https://online.stanford.edu/courses/cs329z-engineering-ai-agents", why: "Compound AI systems, agents, evals", tier: "S", cost: "Paid", must: true },
  { id: "Uni-020", category: "University & MOOCs", title: "Stanford Agentic AI Professional", url: "https://online.stanford.edu/programs/agentic-ai", why: "Grad-level agents for practitioners", tier: "S", cost: "Paid" },
  { id: "Uni-021", category: "University & MOOCs", title: "Stanford CS224N", url: "http://web.stanford.edu/class/cs224n/", why: "NLP/LLM foundation; Agents/RAG lecture", tier: "S", cost: "Free" },
  { id: "Uni-022", category: "University & MOOCs", title: "Stanford CS336 Language Modeling from Scratch", url: "https://cs336.stanford.edu/", why: "Build/train/eval LMs systems-heavy", tier: "A", cost: "Free" },
  { id: "Uni-023", category: "University & MOOCs", title: "Berkeley LLM Agents (F24)", url: "https://rdi.berkeley.edu/llm-agents/f24", why: "Planning, tools, RAG, safety, multi-agent", tier: "S", cost: "Free", must: true },
  { id: "Uni-024", category: "University & MOOCs", title: "Berkeley Advanced LLM Agents (Sp25)", url: "https://rdi.berkeley.edu/adv-llm-agents/sp25", why: "Advanced follow-on agents course", tier: "A", cost: "Free" },
  { id: "Uni-025", category: "University & MOOCs", title: "MIT Intro to Deep Learning (6.S191)", url: "https://introtodeeplearning.com/", why: "Open labs + videos", tier: "B", cost: "Free" },
  { id: "Fra-026", category: "Framework docs", title: "LangGraph overview", url: "https://docs.langchain.com/oss/python/langgraph/overview", why: "Stateful durable agent runtime", tier: "S", cost: "Free", verified: true, must: true },
  { id: "Fra-027", category: "Framework docs", title: "LangChain overview", url: "https://docs.langchain.com/oss/python/langchain/overview", why: "create_agent harness + integrations", tier: "S", cost: "Free" },
  { id: "Fra-028", category: "Framework docs", title: "LangGraph workflows vs agents", url: "https://docs.langchain.com/oss/python/langgraph/workflows-agents", why: "When to use which shape", tier: "A", cost: "Free" },
  { id: "Fra-029", category: "Framework docs", title: "LlamaIndex docs", url: "https://developers.llamaindex.ai/home/", why: "RAG + agents + LlamaParse", tier: "S", cost: "Free", must: true },
  { id: "Fra-030", category: "Framework docs", title: "Haystack docs", url: "https://docs.haystack.deepset.ai/docs/intro", why: "Enterprise pipelines + agents", tier: "A", cost: "Free" },
  { id: "Fra-031", category: "Framework docs", title: "Semantic Kernel", url: "https://learn.microsoft.com/en-us/semantic-kernel/", why: "Microsoft enterprise agent SDK", tier: "A", cost: "Free" },
  { id: "Fra-032", category: "Framework docs", title: "Microsoft Agent Framework", url: "https://learn.microsoft.com/en-us/agent-framework/", why: "AutoGen successor", tier: "A", cost: "Free" },
  { id: "Fra-033", category: "Framework docs", title: "CrewAI docs", url: "https://docs.crewai.com/", why: "Role-based crews + flows", tier: "A", cost: "Free" },
  { id: "Fra-034", category: "Framework docs", title: "OpenAI Agents SDK", url: "https://developers.openai.com/api/docs/guides/agents/sdk", why: "Official tools/handoffs/guardrails SDK", tier: "S", cost: "Free", must: true },
  { id: "Fra-035", category: "Framework docs", title: "OpenAI Agents JS", url: "https://openai.github.io/openai-agents-js/", why: "TypeScript Agents SDK", tier: "A", cost: "Free" },
  { id: "Fra-036", category: "Framework docs", title: "Claude Agent SDK", url: "https://code.claude.com/docs/en/agent-sdk/overview", why: "Coding-agent harness as library", tier: "S", cost: "Free", must: true },
  { id: "Fra-037", category: "Framework docs", title: "Claude Agent SDK MCP", url: "https://code.claude.com/docs/en/agent-sdk/mcp", why: "MCP wiring for Agent SDK", tier: "A", cost: "Free" },
  { id: "Fra-038", category: "Framework docs", title: "Vercel AI SDK", url: "https://ai-sdk.dev/docs/introduction", why: "Default TS streaming + agents surface", tier: "S", cost: "Free", must: true },
  { id: "Fra-039", category: "Framework docs", title: "Cloudflare Agents", url: "https://developers.cloudflare.com/agents/", why: "Durable Object\u2013native edge agents", tier: "S", cost: "Free", must: true },
  { id: "Fra-040", category: "Framework docs", title: "Model Context Protocol", url: "https://modelcontextprotocol.io/", why: "USB-C for AI tools/data", tier: "S", cost: "Free", verified: true, must: true, subjects: ["mcp"] },
  { id: "Fra-041", category: "Framework docs", title: "DSPy docs", url: "https://dspy.ai/", why: "Programmatic prompt/module optimization", tier: "A", cost: "Free" },
  { id: "Fra-042", category: "Framework docs", title: "Mastra docs", url: "https://mastra.ai/docs", why: "Full TS agent framework", tier: "A", cost: "Free" },
  { id: "Fra-043", category: "Framework docs", title: "Pydantic AI", url: "https://ai.pydantic.dev/", why: "Typed Python agent stack", tier: "A", cost: "Free" },
  { id: "RAG-044", category: "RAG", title: "IBM RAG Cookbook", url: "https://www.ibm.com/think/architectures/rag-cookbook", why: "End-to-end RAG architecture", tier: "S", cost: "Free", must: true },
  { id: "RAG-045", category: "RAG", title: "Azure RAG information retrieval", url: "https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-information-retrieval", why: "Hybrid search, RRF, rerank, evals", tier: "S", cost: "Free", must: true },
  { id: "RAG-046", category: "RAG", title: "Microsoft GraphRAG", url: "https://microsoft.github.io/graphrag/", why: "Knowledge-graph RAG", tier: "A", cost: "Free" },
  { id: "RAG-047", category: "RAG", title: "DSPy RAG tutorial", url: "https://dspy.ai/current/tutorials/rag/", why: "Optimizable RAG modules", tier: "A", cost: "Free" },
  { id: "RAG-048", category: "RAG", title: "NirDiamant RAG_Techniques", url: "https://github.com/NirDiamant/RAG_Techniques", why: "40+ hands-on RAG notebooks", tier: "A", cost: "Free" },
  { id: "RAG-049", category: "RAG", title: "Awesome RAG Production", url: "https://github.com/yigtwxx/awesome-rag-production", why: "Production RAG tools + architectures (freshness-audited)", tier: "A", cost: "Free", verified: true },
  { id: "RAG-050", category: "RAG", title: "LangSmith evaluate RAG tutorial", url: "https://docs.langchain.com/langsmith/evaluate-rag-tutorial", why: "Correctness, groundedness, retrieval relevance", tier: "S", cost: "Free", verified: true, must: true },
  { id: "RAG-051", category: "RAG", title: "Ragas evaluate & improve RAG", url: "https://docs.ragas.io/en/latest/", why: "Same docs as Eva-060 — kept under RAG category for discoverability", tier: "A", cost: "Free", subjects: ["rag", "evals"] },
  { id: "RAG-052", category: "RAG", title: "Anthropic Contextual Retrieval", url: "https://www.anthropic.com/news/contextual-retrieval", why: "Contextual chunk embeddings", tier: "A", cost: "Free" },
  { id: "RAG-053", category: "RAG", title: "bRAG-langchain tutorials", url: "https://github.com/bRAGAI/bRAG-langchain", why: "Superseded for most learners — prefer IBM/Azure cookbooks + hybrid+rerank blogs", tier: "B", cost: "Free" },
  { id: "RAG-054", category: "RAG", title: "Hybrid search production", url: "https://turion.ai/blog/hybrid-search-production-bm25-dense-retrieval/", why: "BM25+dense+rerank defaults", tier: "A", cost: "Free", kind: "blog", subjects: ["rag"] },
  { id: "RAG-055", category: "RAG", title: "Awesome-RAG papers", url: "https://github.com/liunian-Jay/Awesome-RAG", why: "Paper tracker — maintenance lag; use for bibliography only", tier: "B", cost: "Free" },
  { id: "Eva-056", category: "Evals & LLMOps", title: "Hamel/Shreya AI Evals FAQ", url: "https://hamel.dev/blog/posts/evals-faq/", why: "Best practical product-evals doctrine", tier: "S", cost: "Free", verified: true, must: true },
  { id: "Eva-057", category: "Evals & LLMOps", title: "LangSmith Evaluation", url: "https://docs.langchain.com/langsmith/evaluation", why: "Offline + online eval platform", tier: "S", cost: "Free", must: true },
  { id: "Eva-058", category: "Evals & LLMOps", title: "Langfuse docs", url: "https://langfuse.com/docs", why: "OSS-first tracing/datasets/evals", tier: "S", cost: "Free", must: true },
  { id: "Eva-059", category: "Evals & LLMOps", title: "Arize Phoenix", url: "https://arize.com/docs/phoenix", why: "Self-host OTel tracing + evals", tier: "S", cost: "Free" },
  { id: "Eva-060", category: "Evals & LLMOps", title: "Ragas docs", url: "https://docs.ragas.io/en/latest/", why: "RAG/agent metrics library", tier: "S", cost: "Free", must: true },
  { id: "Eva-061", category: "Evals & LLMOps", title: "DeepEval CI unit testing", url: "https://deepeval.com/docs/evaluation-unit-testing-in-ci-cd", why: "Pytest-style LLM eval gates", tier: "A", cost: "Free" },
  { id: "Eva-062", category: "Evals & LLMOps", title: "DeepEval OWASP frameworks", url: "https://deepeval.com/docs/frameworks-introduction", why: "OWASP ASI 2026 red-team frameworks", tier: "A", cost: "Free", verified: true },
  { id: "Eva-063", category: "Evals & LLMOps", title: "Braintrust evals", url: "https://docs.braintrust.dev/evaluate/run-in-code", why: "Experiment/dataset/scorer SDK", tier: "A", cost: "Free" },
  { id: "Eva-064", category: "Evals & LLMOps", title: "Promptfoo OWASP Agentic", url: "https://www.promptfoo.dev/docs/red-team/owasp-agentic-ai/", why: "Scan ASI01\u2013ASI10 risks", tier: "A", cost: "Free", verified: true },
  { id: "Eva-065", category: "Evals & LLMOps", title: "LangSmith CI/CD pipeline", url: "https://docs.langchain.com/langsmith/cicd-pipeline-example", why: "Eval gates on PR", tier: "A", cost: "Free" },
  { id: "Eva-066", category: "Evals & LLMOps", title: "OpenAI macro-evals cookbook", url: "https://github.com/openai/openai-cookbook/blob/main/examples/partners/macro_evals_for_agentic_systems/macro_evals_for_agentic_systems.ipynb", why: "Cluster failures across traces (no key)", tier: "A", cost: "Free" },
  { id: "Eva-067", category: "Evals & LLMOps", title: "OpenAI evaluate agents notebook", url: "https://github.com/openai/openai-cookbook/blob/main/examples/agents_sdk/evaluate_agents.ipynb", why: "Agents SDK eval patterns", tier: "A", cost: "Free" },
  { id: "Eva-068", category: "Evals & LLMOps", title: "Pipecat Evals", url: "https://docs.pipecat.ai/pipecat/evals/overview", why: "Voice-agent behavior evals", tier: "A", cost: "Free" },
  { id: "Eva-069", category: "Evals & LLMOps", title: "LiveKit Agent Evals", url: "https://docs.livekit.io/testing/evals/", why: "Voice session scoring", tier: "A", cost: "Free" },
  { id: "Sec-070", category: "Security & red team", title: "OWASP LLM Top 10 initiative", url: "https://genai.owasp.org/initiatives/top-10-for-llm-and-genai/", why: "Canonical LLM app risk list", tier: "S", cost: "Free", must: true },
  { id: "Sec-071", category: "Security & red team", title: "OWASP LLM Top 10", url: "https://genai.owasp.org/llm-top-10/", why: "Full ranking + mitigations (HTML hub; PDF download flaky for bots)", tier: "S", cost: "Free", verified: true },
  { id: "Sec-072", category: "Security & red team", title: "OWASP Agentic Top 10 2026", url: "https://genai.owasp.org/top-10-for-agentic-applications-2026/", why: "Goal hijack, memory poison, rogue agents", tier: "S", cost: "Free", verified: true, must: true },
  { id: "Sec-073", category: "Security & red team", title: "OWASP GenAI Red Teaming Guide", url: "https://genai.owasp.org/resource/genai-red-teaming-guide/", why: "Structured GenAI red-team process", tier: "S", cost: "Free" },
  { id: "Sec-074", category: "Security & red team", title: "Simon Willison \u2014 Lethal trifecta", url: "https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/", why: "Private data + untrusted content + exfil = agent steal path", tier: "S", cost: "Free", must: true, kind: "blog", subjects: ["security", "mcp"], verified: true },
  { id: "Sec-075", category: "Security & red team", title: "Prompt injection design patterns", url: "https://simonwillison.net/2025/Jun/13/prompt-injection-design-patterns/", why: "Defensive agent design survey", tier: "A", cost: "Free" },
  { id: "Sec-076", category: "Security & red team", title: "Accidental RAG prompt injection", url: "https://simonwillison.net/2024/Jun/6/accidental-prompt-injection/", why: "Classic RAG injection case", tier: "A", cost: "Free" },
  { id: "Sec-077", category: "Security & red team", title: "AIGoat labs", url: "https://github.com/aisecurityconsortium/aigoat", why: "Hands-on labs mapped to OWASP 2026", tier: "A", cost: "Free" },
  { id: "Sec-078", category: "Security & red team", title: "MCP Security docs (protocol site)", url: "https://modelcontextprotocol.io/", why: "Prefer OWASP MCP Cheat Sheet for hardening; protocol overview lives here", tier: "B", cost: "Free", verified: true, subjects: ["mcp", "security"] },
  { id: "Pro-079", category: "Prompting & context", title: "Anthropic: Building effective agents", url: "https://www.anthropic.com/research/building-effective-agents", why: "Workflows vs agents; least complexity", tier: "S", cost: "Free", verified: true, must: true },
  { id: "Pro-080", category: "Prompting & context", title: "Anthropic: Effective context engineering", url: "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents", why: "Context budgets replace prompt tricks", tier: "S", cost: "Free", must: true },
  { id: "Pro-081", category: "Prompting & context", title: "Anthropic: Writing tools for agents", url: "https://www.anthropic.com/research/writing-tools-for-agents", why: "Superseded discoverability by Pro-207 with subject tags — same essay", tier: "B", cost: "Free" },
  { id: "Pro-082", category: "Prompting & context", title: "OpenAI Prompt engineering", url: "https://developers.openai.com/api/docs/guides/prompt-engineering", why: "Official OpenAI prompting", tier: "S", cost: "Free" },
  { id: "Pro-083", category: "Prompting & context", title: "Claude prompting best practices", url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices", why: "Official Claude prompting", tier: "S", cost: "Free" },
  { id: "Pro-084", category: "Prompting & context", title: "Gemini prompting strategies", url: "https://ai.google.dev/gemini-api/docs/prompting-strategies", why: "Gemini prompt design", tier: "A", cost: "Free" },
  { id: "Pro-085", category: "Prompting & context", title: "DAIR.ai Prompt Engineering Guide", url: "https://github.com/dair-ai/Prompt-Engineering-Guide", why: "Community PE encyclopedia", tier: "A", cost: "Free" },
  { id: "Pro-086", category: "Prompting & context", title: "Eugene Yan \u2014 LLM patterns", url: "https://eugeneyan.com/writing/llm-patterns", why: "Evals-first product patterns: RAG, caching, guardrails, defensive UX", tier: "S", cost: "Free", kind: "blog", subjects: ["foundations", "rag", "evals", "langchain"], verified: true },
  { id: "Pro-087", category: "Prompting & context", title: "Lilian Weng \u2014 LLM Agents", url: "https://lilianweng.github.io/posts/2023-06-23-agent/", why: "Classic agent survey", tier: "A", cost: "Free" },
  { id: "Voi-088", category: "Voice & multimodal", title: "OpenAI Realtime API", url: "https://developers.openai.com/api/docs/guides/realtime", why: "Speech-to-speech + tools", tier: "S", cost: "Free" },
  { id: "Voi-089", category: "Voice & multimodal", title: "OpenAI Voice agents guide", url: "https://developers.openai.com/api/docs/guides/voice-agents", why: "Architecture chooser: realtime / chained / GPT-Live", tier: "S", cost: "Free", subjects: ["voice"], verified: true },
  { id: "Voi-090", category: "Voice & multimodal", title: "LiveKit Agents", url: "https://docs.livekit.io/agents/", why: "Production WebRTC voice/video agents", tier: "S", cost: "Free" },
  { id: "Voi-091", category: "Voice & multimodal", title: "LiveKit + OpenAI Realtime", url: "https://docs.livekit.io/agents/models/realtime/openai/", why: "Realtime inside LiveKit", tier: "A", cost: "Free" },
  { id: "Voi-092", category: "Voice & multimodal", title: "Pipecat + Deepgram voice agent", url: "https://developers.deepgram.com/docs/build-voice-agent-with-pipecat-and-deepgram", why: "STT/LLM/TTS pipeline", tier: "A", cost: "Free" },
  { id: "Dep-093", category: "Deployment & platforms", title: "Amazon Bedrock", url: "https://docs.aws.amazon.com/bedrock/", why: "Managed models + agents + KB + guardrails", tier: "S", cost: "Free" },
  { id: "Dep-094", category: "Deployment & platforms", title: "Google Cloud Generative AI", url: "https://docs.cloud.google.com/docs/generative-ai", why: "Vertex/Gemini agent platform", tier: "S", cost: "Free" },
  { id: "Dep-095", category: "Deployment & platforms", title: "vLLM docs", url: "https://docs.vllm.ai/", why: "OSS high-throughput serving", tier: "S", cost: "Free" },
  { id: "Dep-096", category: "Deployment & platforms", title: "Modal vLLM example", url: "https://modal.com/docs/examples/vllm_inference", why: "Serverless GPU OpenAI-compatible", tier: "A", cost: "Free" },
  { id: "Dep-097", category: "Deployment & platforms", title: "Together AI OpenAI compat", url: "https://docs.together.ai/docs/openai-api-compatibility", why: "Open-weight serverless API (old /docs/openai → 404)", tier: "A", cost: "Free", verified: true },
  { id: "Dep-098", category: "Deployment & platforms", title: "Groq OpenAI compat", url: "https://console.groq.com/docs/openai", why: "Fast inference drop-in (docs return 403 to bots; OK in browser)", tier: "A", cost: "Free" },
  { id: "Dep-099", category: "Deployment & platforms", title: "LangSmith Deployment", url: "https://docs.langchain.com/langsmith/deployments", why: "Durable agent hosting", tier: "A", cost: "Free" },
  { id: "Dep-100", category: "Deployment & platforms", title: "AWS Agentic frameworks PDF", url: "https://docs.aws.amazon.com/pdfs/prescriptive-guidance/latest/agentic-ai-frameworks/agentic-ai-frameworks.pdf", why: "AWS agent framework map", tier: "B", cost: "Free" },
  { id: "Roa-101", category: "Roadmaps & awesome lists", title: "roadmap.sh AI Agents", url: "https://roadmap.sh/ai-agents", why: "Visual 2026 map incl. security nodes", tier: "S", cost: "Free", must: true },
  { id: "Roa-102", category: "Roadmaps & awesome lists", title: "ultimate-ai-engineering-roadmap-2026", url: "https://github.com/vishalgwu/ultimate-ai-engineering-roadmap-2026", why: "Code-first 24-week plan", tier: "S", cost: "Free", must: true },
  { id: "Roa-103", category: "Roadmaps & awesome lists", title: "learn-ai-engineering", url: "https://github.com/dileepadev/learn-ai-engineering", why: "8-phase industry roadmap", tier: "A", cost: "Free" },
  { id: "Roa-104", category: "Roadmaps & awesome lists", title: "ai-engineering-from-scratch", url: "https://github.com/rohitg00/ai-engineering-from-scratch/", why: "542 lessons / 20 phases", tier: "A", cost: "Free" },
  { id: "Roa-105", category: "Roadmaps & awesome lists", title: "genai-roadmap-with-notes", url: "https://github.com/adilshamim8/genai-roadmap-with-notes-and-projects", why: "Evals-first ladder + projects", tier: "A", cost: "Free" },
  { id: "Roa-106", category: "Roadmaps & awesome lists", title: "Awesome LangGraph", url: "https://github.com/vonzosten/awesome-langgraph", why: "Build/observe/eval/deploy index", tier: "A", cost: "Free", verified: true },
  { id: "Roa-107", category: "Roadmaps & awesome lists", title: "Awesome LangChain", url: "https://github.com/kyrolabs/awesome-langchain/", why: "Broad LangChain ecosystem", tier: "A", cost: "Free", verified: true },
  { id: "Roa-108", category: "Roadmaps & awesome lists", title: "Awesome AI Engineering", url: "https://github.com/dave-nachman/awesome-ai-engineering", why: "Guides/tools/podcasts", tier: "A", cost: "Free" },
  { id: "Roa-109", category: "Roadmaps & awesome lists", title: "Latent Space 2025 reading list", url: "https://latent.space/p/2025-papers/", why: "~50 practical papers", tier: "S", cost: "Free", must: true },
  { id: "Roa-110", category: "Roadmaps & awesome lists", title: "AI Engineer Summit 2025 playlist", url: "https://www.youtube.com/playlist?list=PLcfpQ4tk2k0VetQVGT1EqTbcr-qcgbfFs", why: "Conference talk archive", tier: "A", cost: "Free" },
  { id: "Boo-111", category: "Books & seminal writing", title: "Chip Huyen \u2014 AI Engineering", url: "https://www.oreilly.com/library/view/ai-engineering/9781098166298/", why: "Best single AI eng book", tier: "S", cost: "Paid", must: true },
  { id: "Boo-112", category: "Books & seminal writing", title: "aie-book ToC (GitHub)", url: "https://github.com/chiphuyen/aie-book/blob/main/ToC.md", why: "Free chapter map", tier: "A", cost: "Free" },
  { id: "Boo-113", category: "Books & seminal writing", title: "Latent Space", url: "https://latent.space/", why: "Best ongoing AI-engineer beat", tier: "S", cost: "Free", must: true },
  { id: "Boo-114", category: "Books & seminal writing", title: "Simon Willison\u2019s Weblog", url: "https://simonwillison.net/", why: "Daily LLM/agent/security signal", tier: "S", cost: "Free", must: true },
  { id: "Pod-115", category: "Podcasts & newsletters", title: "Latent Space podcasts", url: "https://latent.space/podcasts/", why: "Core AI Eng interview podcast", tier: "S", cost: "Free" },
  { id: "Pod-116", category: "Podcasts & newsletters", title: "The Batch (DeepLearning.AI)", url: "https://www.deeplearning.ai/the-batch/", why: "Andrew Ng weekly digest", tier: "A", cost: "Free" },
  { id: "Pod-117", category: "Podcasts & newsletters", title: "Hugging Face Daily Papers", url: "https://huggingface.co/papers", why: "Community-voted arXiv", tier: "A", cost: "Free" },
  { id: "Pod-118", category: "Podcasts & newsletters", title: "Software Engineering Daily", url: "https://softwareengineeringdaily.com/podcasts/", why: "Frequent AI-agent episodes", tier: "A", cost: "Free" },
  { id: "Pod-119", category: "Podcasts & newsletters", title: "TWIML AI Podcast", url: "https://twimlai.com/", why: "Long-running ML interviews", tier: "B", cost: "Free" },
  { id: "Pod-120", category: "Podcasts & newsletters", title: "Practical AI", url: "https://changelog.com/practicalai", why: "Applied/open-source deployment", tier: "B", cost: "Free" },
  { id: "Ben-121", category: "Benchmarks & leaderboards", title: "Arena leaderboard", url: "https://arena.ai/leaderboard", why: "Human preference Elo", tier: "S", cost: "Free", must: true },
  { id: "Ben-122", category: "Benchmarks & leaderboards", title: "Artificial Analysis", url: "https://artificialanalysis.ai/evaluations", why: "Intelligence Index + cost/speed", tier: "S", cost: "Free" },
  { id: "Ben-123", category: "Benchmarks & leaderboards", title: "SWE-bench", url: "https://www.swebench.com/", why: "Canonical agent coding benchmark", tier: "S", cost: "Free", must: true },
  { id: "Ben-124", category: "Benchmarks & leaderboards", title: "Open LLM Leaderboard", url: "https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard", why: "Open-weight rankings", tier: "A", cost: "Free" },
  { id: "Ben-125", category: "Benchmarks & leaderboards", title: "HELM (Stanford CRFM)", url: "https://crfm.stanford.edu/helm/", why: "Holistic multi-scenario evals", tier: "A", cost: "Free" },
  { id: "Ben-126", category: "Benchmarks & leaderboards", title: "HELM GitHub", url: "https://github.com/stanford-crfm/helm/", why: "Eval framework (maint. mode 2026)", tier: "B", cost: "Free" },
  { id: "Typ-127", category: "TypeScript / JS", title: "AI SDK home", url: "https://ai-sdk.dev/", why: "Product overview + versions", tier: "A", cost: "Free" },
  { id: "Typ-128", category: "TypeScript / JS", title: "Mastra vs AI SDK", url: "https://mastra.ai/articles/mastra-vs-ai-sdk", why: "Decision guide (2026)", tier: "B", cost: "Free" },
  { id: "Typ-129", category: "TypeScript / JS", title: "Agent frameworks compared 2026", url: "https://dbggr.dev/articles/agent-frameworks-compared/", why: "TS/Python SDK comparison", tier: "B", cost: "Free" },
  { id: "Pos-130", category: "Postgres & data for AI", title: "Supabase pgvector", url: "https://supabase.com/docs/guides/database/extensions/pgvector", why: "Practical embeddings/RAG on Postgres", tier: "S", cost: "Free", must: true },
  { id: "Pos-131", category: "Postgres & data for AI", title: "Supabase AI & Vectors", url: "https://supabase.com/docs/guides/ai", why: "Postgres AI toolkit overview", tier: "S", cost: "Free" },
  { id: "Pos-132", category: "Postgres & data for AI", title: "Neon pgvector", url: "https://neon.com/docs/extensions/pgvector", why: "Serverless Postgres + pgvector", tier: "A", cost: "Free" },
  { id: "Pos-133", category: "Postgres & data for AI", title: "AlloyDB AI vector search", url: "https://docs.cloud.google.com/alloydb/docs/ai/vector-search-overview", why: "pgvector + ScaNN", tier: "A", cost: "Free" },
  { id: "Pos-134", category: "Postgres & data for AI", title: "PostgreSQL EXPLAIN", url: "https://www.postgresql.org/docs/current/using-explain.html", why: "Read query plans", tier: "S", cost: "Free" },
  { id: "Pos-135", category: "Postgres & data for AI", title: "Use The Index, Luke", url: "https://use-the-index-luke.com/", why: "Index design classic", tier: "A", cost: "Free" },
  { id: "Cou-136", category: "Courses & academies", title: "DL.AI Advanced RAG", url: "https://www.deeplearning.ai/courses/building-evaluating-advanced-rag", why: "Sentence-window, auto-merge, RAG triad", tier: "A", cost: "Free" },
  { id: "Cou-137", category: "Courses & academies", title: "DL.AI Agentic RAG LlamaIndex", url: "https://www.deeplearning.ai/courses/building-agentic-rag-with-llamaindex", why: "Router + multi-doc agentic RAG", tier: "A", cost: "Free" },
  { id: "Fra-138", category: "Framework docs", title: "LangGraph checkpointing", url: "https://docs.langchain.com/oss/python/langgraph/persistence", why: "Superseded discoverability by Fra-204 (checkpointer vs store + subjects)", tier: "B", cost: "Free" },
  { id: "Fra-139", category: "Framework docs", title: "LangGraph interrupts", url: "https://docs.langchain.com/oss/python/langgraph/interrupts", why: "interrupt() + Command(resume); streaming HITL", tier: "S", cost: "Free", subjects: ["langgraph"], verified: true },
  { id: "Fra-140", category: "Framework docs", title: "LangGraph subgraphs", url: "https://docs.langchain.com/oss/python/langgraph/use-subgraphs", why: "Compose graphs", tier: "A", cost: "Free" },
  { id: "Fra-141", category: "Framework docs", title: "LangChain tools", url: "https://docs.langchain.com/oss/python/langchain/tools", why: "Tool design", tier: "A", cost: "Free" },
  { id: "Eva-142", category: "Evals & LLMOps", title: "LangSmith evaluate LLM app", url: "https://docs.langchain.com/langsmith/evaluate-llm-application", why: "Practical agent eval recipe", tier: "A", cost: "Free" },
  { id: "Roa-143", category: "Roadmaps & awesome lists", title: "Production-Grade AI Agents FDE curriculum", url: "https://tatendaz.github.io/langchain-fde-curriculum/", why: "8-week mastery gates; evals as spine", tier: "A", cost: "Free", subjects: ["foundations", "evals", "deploy"] },
  { id: "Roa-144", category: "Roadmaps & awesome lists", title: "harsh-aranga AI engineering bootcamp", url: "https://github.com/harsh-aranga/ai-engineering-bootcamp", why: "10-week RAG+agents+ops path", tier: "A", cost: "Free" },
  { id: "Boo-145", category: "Books & seminal writing", title: "Latent Space Scaling without Slop", url: "https://latent.space/p/2026/", why: "State of AI Eng 2026", tier: "B", cost: "Free" },
  { id: "Sec-146", category: "Security & red team", title: "NIST AI RMF", url: "https://www.nist.gov/itl/ai-risk-management-framework", why: "US AI risk management framework", tier: "A", cost: "Free" },
  { id: "Sec-147", category: "Security & red team", title: "MITRE ATLAS", url: "https://atlas.mitre.org/", why: "Adversarial ML threat matrix", tier: "A", cost: "Free" },
  { id: "Dep-148", category: "Deployment & platforms", title: "Cloudflare Workers AI RAG tutorial", url: "https://developers.cloudflare.com/workers-ai/guides/tutorials/build-a-retrieval-augmented-generation-ai/", why: "Edge RAG path", tier: "A", cost: "Free" },
  { id: "Typ-149", category: "TypeScript / JS", title: "LangGraph.js docs", url: "https://docs.langchain.com/oss/javascript/langgraph/", why: "JS LangGraph API", tier: "A", cost: "Free" },
  { id: "Typ-150", category: "TypeScript / JS", title: "LangChain.js agents", url: "https://docs.langchain.com/oss/javascript/langchain/agents", why: "createAgent JS", tier: "A", cost: "Free" },
  { id: "Pos-151", category: "Postgres & data for AI", title: "pgvector GitHub", url: "https://github.com/pgvector/pgvector", why: "Extension source + README", tier: "A", cost: "Free" },
  { id: "Ben-152", category: "Benchmarks & leaderboards", title: "GAIA benchmark", url: "https://huggingface.co/spaces/gaia-benchmark/leaderboard", why: "General AI assistants benchmark", tier: "A", cost: "Free" },
  { id: "Pod-153", category: "Podcasts & newsletters", title: "Latent Space YouTube", url: "https://latent.space/youtube/", why: "Video episodes", tier: "A", cost: "Free" },
  { id: "Pro-154", category: "Prompting & context", title: "Claude define tools", url: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools", why: "Tool-spec best practices", tier: "A", cost: "Free" },
  { id: "Fra-155", category: "Framework docs", title: "Strands Agents SDK (AWS)", url: "https://github.com/strands-agents/sdk-python", why: "AWS agent SDK referenced by Anthropic", tier: "B", cost: "Free" },

  /* ─── Developer blogs (optional further reading; Dec 2026 blog pass) ─── */
  { id: "Blo-156", category: "Developer blogs", title: "Chip Huyen — Agents", url: "https://huyenchip.com/2025/01/07/agents.html", why: "Plan vs execute; agent failure modes (invalid tools/params, goal miss)", tier: "S", cost: "Free", kind: "blog", subjects: ["foundations", "evals", "langchain"], verified: true },
  { id: "Blo-157", category: "Developer blogs", title: "LangChain — Agent engineering", url: "https://www.langchain.com/blog/agent-engineering-a-new-discipline", why: "Build → test → ship → observe → refine as the real loop", tier: "A", cost: "Free", kind: "blog", subjects: ["foundations", "deploy", "evals"] },
  { id: "Blo-158", category: "Developer blogs", title: "LangChain — Building LangGraph", url: "https://www.langchain.com/blog/building-langgraph", why: "Why agents need checkpoints, streaming, parallelization for production", tier: "S", cost: "Free", kind: "blog", subjects: ["langgraph", "deploy"], verified: true },
  { id: "Blo-159", category: "Developer blogs", title: "LangChain — Context engineering for agents", url: "https://www.langchain.com/blog/context-engineering-for-agents", why: "Write / select / compress / isolate as a practical context toolkit", tier: "S", cost: "Free", kind: "blog", subjects: ["context", "langgraph"], verified: true },
  { id: "Blo-160", category: "Developer blogs", title: "Eugene Yan — Product evals in three steps", url: "https://eugeneyan.com/writing/product-evals", why: "Label failures, one judge per criterion, harness on every change", tier: "S", cost: "Free", kind: "blog", subjects: ["evals"], verified: true },
  { id: "Blo-161", category: "Developer blogs", title: "Eugene Yan — Eval process over judges", url: "https://eugeneyan.com/writing/eval-process", why: "Tools don’t fix a missing error-analysis process", tier: "A", cost: "Free", kind: "blog", subjects: ["evals"] },
  { id: "Blo-162", category: "Developer blogs", title: "Simon Willison — GitHub MCP exploited", url: "https://simonwillison.net/2025/may/26/github-mcp-exploited/", why: "Concrete MCP exfil via malicious public issue → private repos", tier: "S", cost: "Free", kind: "blog", subjects: ["mcp", "security"], verified: true },
  { id: "Blo-163", category: "Developer blogs", title: "Simon Willison — Supabase MCP leak", url: "https://simonwillison.net/2025/Jul/6/supabase-mcp-lethal-trifecta/", why: "Single MCP with all three trifecta legs against a SQL DB", tier: "A", cost: "Free", kind: "blog", subjects: ["mcp", "security", "postgres"] },
  { id: "Blo-164", category: "Developer blogs", title: "Vercel — Building secure AI agents", url: "https://vercel.com/blog/building-secure-ai-agents", why: "Bind tenant into tools; assume total compromise of prompt contents", tier: "S", cost: "Free", kind: "blog", subjects: ["security", "typescript", "langchain"], verified: true },
  { id: "Blo-165", category: "Developer blogs", title: "Vercel — Vendoring MCP tools into AI SDK", url: "https://vercel.com/blog/generate-static-ai-sdk-tools-from-mcp-servers-with-mcp-to-ai-sdk", why: "Lock tool schemas/descriptions in git; stop description drift", tier: "A", cost: "Free", kind: "blog", subjects: ["mcp", "typescript"] },
  { id: "Blo-166", category: "Developer blogs", title: "LiveKit — Realtime vs cascade voice", url: "https://livekit.com/blog/realtime-vs-cascade", why: "Latency vs control trade-offs for S2S vs STT→LLM→TTS", tier: "S", cost: "Free", kind: "blog", subjects: ["voice"], verified: true },
  { id: "Blo-167", category: "Developer blogs", title: "LiveKit — Voice pipeline architecture", url: "https://livekit.com/blog/voice-agent-architecture-stt-llm-tts-pipelines-explained", why: "When cascaded pipelines stay the production default", tier: "A", cost: "Free", kind: "blog", subjects: ["voice"] },
  { id: "Blo-168", category: "Developer blogs", title: "Ajay Kumar — pgvector HNSW tuning", url: "https://www.ajayk.sh/blog/pgvector-performance-tuning-hnsw-guide/", why: "ef_search first; iterative scans for filtered ANN; indexable ORDER BY", tier: "S", cost: "Free", kind: "blog", subjects: ["postgres", "rag"], verified: true },
  { id: "Blo-169", category: "Developer blogs", title: "monpg — pgvector recall in production", url: "https://monpg.app/blog/pgvector-hnsw-tuning-recall-production", why: "Tune recall@k before chasing latency; exact search as truth set", tier: "A", cost: "Free", kind: "blog", subjects: ["postgres", "rag"] },
  { id: "Blo-170", category: "Developer blogs", title: "RajivOnAI — pgvector EXPLAIN plans", url: "https://rajivonai.com/blog/2026-06-17-pgvector-query-plans-explain-vector-search/", why: "Read vector plans: index vs seq scan, filter placement, estimates", tier: "A", cost: "Free", kind: "blog", subjects: ["postgres", "rag"] },
  { id: "Blo-171", category: "Developer blogs", title: "Chip Huyen — LLM apps for production", url: "https://huyenchip.com/2023/04/11/llm-engineering.html", why: "Component-level (input, expected) pairs as living regression tests", tier: "A", cost: "Free", kind: "blog", subjects: ["foundations", "evals", "deploy"] },
  { id: "Blo-172", category: "Developer blogs", title: "Eugene Yan — Task-specific evals", url: "https://eugeneyan.com/writing/evals", why: "Which metrics work for classification/summarization vs open tasks", tier: "A", cost: "Free", kind: "blog", subjects: ["evals", "rag"] },
  { id: "Blo-173", category: "Developer blogs", title: "AWS — pgvector 0.8 iterative scans", url: "https://aws.amazon.com/blogs/database/supercharging-vector-search-performance-and-relevance-with-pgvector-0-8-0-on-amazon-aurora-postgresql/", why: "Filtered ANN under-returns without iterative scans", tier: "B", cost: "Free", kind: "blog", subjects: ["postgres", "rag"] },

  /* ─── World-class research pass (Dec 2026): beginner → advanced canonicals ─── */
  { id: "Blo-174", category: "Developer blogs", title: "Drew Breunig — How to fix your context", url: "https://www.dbreunig.com/2025/06/26/how-to-fix-your-context.html", why: "Poisoning/distraction/confusion/clash + loadout/quarantine/prune/offload", tier: "S", cost: "Free", kind: "blog", subjects: ["context", "foundations"], verified: true },
  { id: "Blo-175", category: "Developer blogs", title: "O’Reilly — Working with contexts (Breunig)", url: "https://www.oreilly.com/radar/working-with-contexts/", why: "Long-context failure modes for agents, condensed", tier: "A", cost: "Free", kind: "blog", subjects: ["context"] },
  { id: "Blo-176", category: "Developer blogs", title: "RAG Done Right 2026 — hybrid, rerank, evals", url: "https://blog.startmatter.com/posts/rag-done-right-2026-hybrid-search-evals", why: "Hybrid→RRF→rerank→cite; CI on recall/citation", tier: "A", cost: "Free", kind: "blog", subjects: ["rag", "evals"] },
  { id: "Blo-177", category: "Developer blogs", title: "Vercel — AI SDK 6", url: "https://vercel.com/blog/ai-sdk-6", why: "ToolLoopAgent + structured Output in one loop", tier: "A", cost: "Free", kind: "blog", subjects: ["typescript"] },
  { id: "Blo-178", category: "Developer blogs", title: "Pointfive — OSS LLM observability 2026", url: "https://www.pointfive.co/blog/open-source-llm-observability-tools", why: "Langfuse/Phoenix/OpenLLMetry comparison; portable OTel", tier: "A", cost: "Free", kind: "blog", subjects: ["deploy", "evals"] },
  { id: "Sec-179", category: "Security & red team", title: "OWASP MCP Security Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html", why: "Tool poisoning, rug pulls, shadowing, least privilege, pin schemas", tier: "S", cost: "Free", must: true, subjects: ["mcp", "security"], verified: true },
  { id: "Sec-180", category: "Security & red team", title: "OWASP MCP03 Tool Poisoning (Azure guide)", url: "https://microsoft.github.io/mcp-azure-security-guide/mcp/mcp03-tool-poisoning/", why: "Static indicators + TOFU fingerprint controls", tier: "A", cost: "Free", subjects: ["mcp", "security"] },
  { id: "Fra-181", category: "Framework docs", title: "LangGraph checkpointers", url: "https://docs.langchain.com/oss/python/langgraph/checkpointers", why: "thread_id, durable persistence, HITL prerequisite", tier: "S", cost: "Free", subjects: ["langgraph", "deploy"], verified: true },
  { id: "Fra-182", category: "Framework docs", title: "LangGraph streaming", url: "https://docs.langchain.com/oss/python/langgraph/streaming", why: "values/updates/messages stream modes", tier: "A", cost: "Free", subjects: ["langgraph"] },
  { id: "Fra-184", category: "Framework docs", title: "AI SDK — Building agents / ToolLoopAgent", url: "https://ai-sdk.dev/docs/agents/building-agents", why: "stopWhen, tools, structured output loop", tier: "S", cost: "Free", subjects: ["typescript"], verified: true },
  { id: "Fra-185", category: "Framework docs", title: "OpenAI function calling", url: "https://developers.openai.com/api/docs/guides/function-calling", why: "Canonical beginner tool-call protocol", tier: "S", cost: "Free", subjects: ["foundations", "langchain"], verified: true },
  { id: "Eva-186", category: "Evals & LLMOps", title: "Langfuse OpenTelemetry backend", url: "https://langfuse.com/integrations/native/opentelemetry", why: "OTLP ingest + GenAI attribute mapping", tier: "A", cost: "Free", subjects: ["deploy", "evals"] },
  { id: "Eva-187", category: "Evals & LLMOps", title: "LangSmith trace with OpenTelemetry", url: "https://docs.langchain.com/langsmith/trace-with-opentelemetry", why: "OTel → LangSmith for any framework", tier: "A", cost: "Free", subjects: ["deploy", "langgraph"] },
  { id: "Roa-188", category: "Roadmaps & awesome lists", title: "Sefism AI Agents & MCP roadmap", url: "https://www.sefism.com/resources/sefism-ai-agents-roadmap/", why: "Hand-built loop → patterns → MCP → CI security", tier: "A", cost: "Free", subjects: ["foundations", "mcp"] },
  { id: "RAG-190", category: "RAG", title: "AIES — Retrieval, citation & compaction eval", url: "https://www.ai-standards.dev/docs/06-memory-knowledge/standards/retrieval-citation-evaluation", why: "Per-slice retrieval + claim-support gates", tier: "A", cost: "Free", subjects: ["rag", "evals"] },
  { id: "Cou-191", category: "Courses & academies", title: "Microsoft langchain-for-beginners (prompts/outputs)", url: "https://github.com/microsoft/langchain-for-beginners/blob/main/03-prompts-messages-outputs/README.md", why: "Beginner messages + structured outputs", tier: "A", cost: "Free", subjects: ["foundations", "langchain"] },
  { id: "Voi-192", category: "Voice & multimodal", title: "LiveKit — Pipeline types (cascade vs realtime)", url: "https://docs.livekit.io/agents/models/pipelines/", why: "Official comparison table: latency, tools, auditability", tier: "S", cost: "Free", subjects: ["voice"], verified: true },
  { id: "Blo-193", category: "Developer blogs", title: "Sekin — LangGraph production deployment", url: "https://sekin.in/how-to-take-langgraph-agents-to-production-state-graphs-and-deployment/", why: "Checkpointer vs store; Postgres vs Redis roles", tier: "A", cost: "Free", kind: "blog", subjects: ["langgraph", "deploy"] },

  /* ─── Follow-up from research map (Rule of Two, Context Rot, MCP transport, …) ─── */
  { id: "Blo-194", category: "Developer blogs", title: "Chip Huyen — AI engineering pitfalls", url: "https://huyenchip.com/2025/01/16/ai-engineering-pitfalls.html", why: "Start too complex / frameworks before fundamentals", tier: "A", cost: "Free", kind: "blog", subjects: ["foundations"] },
  { id: "Blo-195", category: "Developer blogs", title: "Jason Stanley — Least agency as architecture", url: "https://jasonstanley.substack.com/p/beyond-permissions-least-agency-as", why: "Capability contracts beyond least privilege", tier: "A", cost: "Free", kind: "blog", subjects: ["foundations", "security"] },
  { id: "Blo-196", category: "Developer blogs", title: "Meta — Practical AI agent security (Rule of Two)", url: "https://ai.meta.com/blog/practical-ai-agent-security/", why: "At most two of: private data, untrusted input, external write/exfil", tier: "S", cost: "Free", kind: "blog", subjects: ["security", "mcp"], verified: true },
  { id: "Blo-197", category: "Developer blogs", title: "Manus — Context engineering lessons", url: "https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus", why: "Filesystem-as-context, reversible compaction, todo recitation", tier: "A", cost: "Free", kind: "blog", subjects: ["context"] },
  { id: "Blo-198", category: "Developer blogs", title: "Chroma — Context Rot", url: "https://www.trychroma.com/research/context-rot", why: "Measured long-context degradation across models", tier: "A", cost: "Free", kind: "blog", subjects: ["context", "foundations"] },
  { id: "Blo-199", category: "Developer blogs", title: "Simon Willison — MCP prompt injection", url: "https://simonwillison.net/2025/Apr/9/mcp-prompt-injection/", why: "Tool poisoning and rug-pulls via MCP", tier: "A", cost: "Free", kind: "blog", subjects: ["mcp", "security"] },
  { id: "Eva-200", category: "Evals & LLMOps", title: "Anthropic — Demystifying evals for AI agents", url: "https://www.anthropic.com/research/demystifying-evals-for-ai-agents", why: "How agent evals differ from chat evals", tier: "A", cost: "Free", subjects: ["evals"] },
  { id: "Eva-201", category: "Evals & LLMOps", title: "Hamel — CI evals vs production monitoring", url: "https://hamel.dev/blog/posts/evals-faq/how-are-evaluations-used-differently-in-cicd-vs-monitoring-production.html", why: "Closed loop: offline gates ↔ online sampling", tier: "A", cost: "Free", subjects: ["evals", "deploy"] },
  { id: "Fra-202", category: "Framework docs", title: "MCP Streamable HTTP transport", url: "https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http", why: "Current remote transport — replaces deprecated HTTP+SSE", tier: "A", cost: "Free", subjects: ["mcp"] },
  { id: "Fra-203", category: "Framework docs", title: "MCP authorization (OAuth 2.1)", url: "https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization", why: "Audience binding; no token passthrough", tier: "A", cost: "Free", subjects: ["mcp", "security"] },
  { id: "Fra-204", category: "Framework docs", title: "LangGraph persistence (checkpointer vs store)", url: "https://docs.langchain.com/oss/python/langgraph/persistence", why: "Short-thread checkpoints vs long-term store", tier: "A", cost: "Free", subjects: ["langgraph", "context"] },
  { id: "Fra-205", category: "Framework docs", title: "OpenAI Agents SDK (Python)", url: "https://openai.github.io/openai-agents-python/", why: "Handoffs, guardrails, runner config", tier: "A", cost: "Free", subjects: ["foundations", "typescript"] },
  { id: "Voi-206", category: "Voice & multimodal", title: "LiveKit — Improve agent latency", url: "https://livekit.com/blog/understand-and-improve-agent-latency", why: "Latency budget and streaming overlap for cascades", tier: "A", cost: "Free", kind: "blog", subjects: ["voice"] },
  { id: "Pro-207", category: "Prompting & context", title: "Anthropic: Writing tools for agents", url: "https://www.anthropic.com/research/writing-tools-for-agents", why: "Few high-impact tools; description engineering", tier: "A", cost: "Free", subjects: ["foundations", "langchain", "mcp"] },

  /* ─── Dec 2026 field refresh: models, adaptation, inference ─── */
  { id: "Mod-208", category: "Models & benchmarks", title: "BenchLeader — compare frontier models", url: "https://www.benchleader.com/compare", why: "Dec 2026 head-to-heads: Fable / Neon / Astra quality·price·speed", tier: "S", cost: "Free", must: true, subjects: ["models", "inference"], verified: true },
  { id: "Mod-209", category: "Models & benchmarks", title: "Modern AI Today — Best LLM Dec 2026", url: "https://modernaitoday.com/best-llm/", why: "Use-case picks + pricing table for frontier/mid-tier", tier: "A", cost: "Free", kind: "blog", subjects: ["models"] },
  { id: "Mod-210", category: "Models & benchmarks", title: "Open-weight LLM leaderboard Dec 2026", url: "https://iotdigitaltwinplm.com/open-weight-llm-benchmark-leaderboard-december-2026-ergo-deepseek-qwen-kimi-glm-minimax-gpt-oss/", why: "Kimi / Ergo / DeepSeek / Qwen / Mistral by deploy class", tier: "A", cost: "Free", kind: "blog", subjects: ["models", "inference"] },
  { id: "Mod-211", category: "Models & benchmarks", title: "Open-weight licenses compared", url: "https://adspintech.ai/open-weight-models-compared/", why: "MIT vs Apache vs Llama community vs revenue caps", tier: "A", cost: "Free", kind: "blog", subjects: ["models", "adaptation"] },
  { id: "Ops-212", category: "Evals & LLMOps", title: "Datadog — State of AI Engineering", url: "https://www.datadoghq.com/state-of-ai-engineering/", why: "Multi-model portfolios; framework adoption doubled; gateways", tier: "S", cost: "Free", must: true, kind: "blog", subjects: ["models", "inference", "deploy", "evals"], verified: true },
  { id: "Ops-213", category: "Deployment & platforms", title: "InfoQ AI/ML trends 2026", url: "https://www.infoq.com/articles/ai-ml-data-engineering-trends-2026/", why: "Year of inference; vLLM/SGLang; SLMs + reasoning models", tier: "S", cost: "Free", must: true, kind: "blog", subjects: ["inference", "models", "deploy"], verified: true },
  { id: "Cur-214", category: "Courses & academies", title: "AI Engineering Handbook curriculum", url: "https://ai-eng.handbook.academy/curriculum/", why: "APIs, structured outputs, prompt caching, customization menu", tier: "S", cost: "Free", must: true, subjects: ["inference", "adaptation", "foundations"] },
  { id: "Cur-215", category: "Courses & academies", title: "AI Engineer Curriculum v6 (Enudi)", url: "https://okmich.com/writing/ai-engineer-curriculum/", why: "Fine-tune gate, LoRA, distillation, context engineering phase", tier: "A", cost: "Free", kind: "blog", subjects: ["adaptation", "context", "foundations"] },
  { id: "Cur-216", category: "Courses & academies", title: "llmdeepdive — full LLM tracks", url: "https://llmdeepdive.com/tracks/", why: "Post-training, LoRA, distillation, prefix caching tracks", tier: "A", cost: "Free", subjects: ["adaptation", "inference"] },
  { id: "Fra-217", category: "Framework docs", title: "Hugging Face PEFT", url: "https://huggingface.co/docs/peft/index", why: "LoRA/QLoRA adapter APIs", tier: "S", cost: "Free", subjects: ["adaptation"], verified: true },
  { id: "Fra-218", category: "Framework docs", title: "Unsloth docs", url: "https://docs.unsloth.ai/", why: "Fast LoRA fine-tunes in practice", tier: "A", cost: "Free", subjects: ["adaptation"] },
  { id: "Fra-219", category: "Deployment & platforms", title: "vLLM documentation", url: "https://docs.vllm.ai/", why: "PagedAttention serving; continuous batching", tier: "S", cost: "Free", must: true, subjects: ["inference", "deploy"], verified: true },
  { id: "Fra-220", category: "Deployment & platforms", title: "SGLang documentation", url: "https://docs.sglang.ai/", why: "Structured generation + high-throughput serving", tier: "A", cost: "Free", subjects: ["inference"] },
  { id: "Fra-221", category: "Framework docs", title: "Pydantic AI", url: "https://ai.pydantic.dev/", why: "Typed Python agents beyond LangChain", tier: "A", cost: "Free", subjects: ["models", "foundations"] },
  { id: "Fra-222", category: "Framework docs", title: "Mastra docs", url: "https://mastra.ai/docs", why: "Full TypeScript agent framework alternative", tier: "A", cost: "Free", subjects: ["models", "typescript"] },
  { id: "Sec-223", category: "Security & red team", title: "Meta Llama Firewall / protections", url: "https://ai.meta.com/blog/practical-ai-agent-security/", why: "Rule of Two + pointer to Llama safety stack", tier: "A", cost: "Free", kind: "blog", subjects: ["security", "models"] },

  /* ─── Dec 2026 gap sweep: System One, Skills, A2A, llm-d, OTel, computer use ─── */
  { id: "Mod-224", category: "Models & benchmarks", title: "TypeSafe — Introducing System One & Jev", url: "https://typesafe.ai/blog/introducing-system-one-models-and-jev", why: "Typed non-generative decision models; RLCD; no free-text decode", tier: "S", cost: "Free", must: true, kind: "blog", subjects: ["models", "inference"], verified: true },
  { id: "Mod-225", category: "Models & benchmarks", title: "Clairic vs Jev vs Clef", url: "https://cognitionwire.co/guides/clairic-vs-jev-vs-clef", why: "Extract vs decide System One; Cloudflare + TypeSafe map", tier: "S", cost: "Free", must: true, kind: "blog", subjects: ["models"], verified: true },
  { id: "Mod-226", category: "Models & benchmarks", title: "Cloudflare Workers AI model catalogue", url: "https://developers.cloudflare.com/ai/models/", why: "Clef, Clef-flash, Clairic, typesafe/jev IDs", tier: "S", cost: "Free", subjects: ["models", "deploy"], verified: true },
  { id: "Mod-227", category: "Models & benchmarks", title: "system-one.dev — Clairic vs Jev", url: "https://system-one.dev/en/blog/clairic-vs-jev-clef", why: "API shapes for fields vs questions", tier: "A", cost: "Free", kind: "blog", subjects: ["models"] },
  { id: "Mcp-228", category: "Framework docs", title: "Claude — Agent Skills overview", url: "https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview", why: "SKILL.md progressive expertise packages", tier: "S", cost: "Free", must: true, subjects: ["mcp", "foundations"], verified: true },
  { id: "Mcp-229", category: "Framework docs", title: "MCP Skills extension (SEP-2640)", url: "https://modelcontextprotocol.io/extensions/skills/overview", why: "skills/list|get over Resources; digests", tier: "S", cost: "Free", must: true, subjects: ["mcp"], verified: true },
  { id: "Agt-230", category: "Framework docs", title: "A2A joins AAIF", url: "https://a2a-protocol.org/latest/blog/2026/08/27/a-new-chapter-for-a2a-joining-the-agentic-ai-foundation/", why: "Peer agent protocol under Agentic AI Foundation", tier: "S", cost: "Free", must: true, kind: "blog", subjects: ["foundations", "mcp"], verified: true },
  { id: "Agt-231", category: "Framework docs", title: "AAIF — A2A announcement", url: "https://aaif.io/blog/a2a-joins-aaif", why: "Foundation home for A2A + MCP adjacency", tier: "A", cost: "Free", kind: "blog", subjects: ["foundations"] },
  { id: "Inf-232", category: "Deployment & platforms", title: "llm-d — Prefill/Decode disaggregation", url: "https://llm-d.ai/docs/well-lit-paths/foundations/pd-disaggregation", why: "Separate P/D pools + KV transfer path", tier: "S", cost: "Free", must: true, subjects: ["inference", "deploy"], verified: true },
  { id: "Inf-233", category: "Deployment & platforms", title: "vLLM Semantic Router", url: "https://github.com/vllm-project/semantic-router/", why: "Request-class routing; Ariadne virtual models", tier: "A", cost: "Free", subjects: ["inference"] },
  { id: "Ops-234", category: "Evals & LLMOps", title: "OpenTelemetry GenAI observability", url: "https://opentelemetry.io/blog/2026/genai-observability/", why: "Portable gen_ai spans/metrics across vendors", tier: "S", cost: "Free", must: true, kind: "blog", subjects: ["deploy", "evals", "inference"], verified: true },
  { id: "Ops-235", category: "Evals & LLMOps", title: "semantic-conventions-genai", url: "https://github.com/open-telemetry/semantic-conventions-genai", why: "Pin GenAI convention versions in collectors", tier: "A", cost: "Free", subjects: ["deploy", "evals"] },
  { id: "Agt-236", category: "Framework docs", title: "OpenAI — Computer use", url: "https://developers.openai.com/api/docs/guides/tools-computer-use", why: "Batched UI actions; harness owns driver + approvals", tier: "S", cost: "Free", must: true, subjects: ["deploy", "foundations"], verified: true },
  { id: "Ctx-237", category: "Prompting & context", title: "Databricks — MemCurrent", url: "https://www.databricks.com/blog/memcurrent-designing-persistent-memory-production-agents", why: "Pinned blocks + episodic memory for production agents", tier: "S", cost: "Free", must: true, kind: "blog", subjects: ["context"], verified: true },
  { id: "Agt-238", category: "Framework docs", title: "AGENTS.md", url: "https://agents.md/", why: "Portable README for coding agents (AAIF)", tier: "A", cost: "Free", subjects: ["deploy", "foundations"] },
];

export const RESOURCE_CATEGORIES = [...new Set(RESOURCES.map((r) => r.category))];

export const MUST_CHECK = RESOURCES.filter((r) => r.must);
export const BLOGS = RESOURCES.filter((r) => r.kind === "blog");
export const RESOURCE_COUNT = RESOURCES.length;

export function blogsForSubject(subject: ResourceSubject) {
  return BLOGS.filter((r) => r.subjects?.includes(subject));
}
