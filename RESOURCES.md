# AI Engineering resource library

Researched **9 December 2026** (blog + world-class research passes). See [`RESEARCH-PASS.md`](RESEARCH-PASS.md) for the 220+ link audit. Library size is dynamic in-app (`RESOURCE_COUNT`).

Primary path is still the interactive hub (`cd app && npm run dev` → subject guides + lessons). The library — including blogs — is optional further reading. This file is the printable catalog.

## Developer blogs (optional)

Filter **Blogs only** in the hub library. Tagged to subjects:

- Foundations / agents — Chip Huyen Agents; Eugene Yan LLM patterns; LangChain agent engineering
- LangGraph / deploy — Building LangGraph; agent engineering loop
- Context — LangChain context engineering (write/select/compress/isolate)
- Evals — Eugene Yan product evals + eval process; Chip Huyen agent failure modes
- Security / MCP — Lethal trifecta; GitHub MCP exploited; Supabase MCP leak; Vercel secure agents + vendored MCP tools
- Voice — LiveKit realtime vs cascade; voice pipeline architecture
- Postgres / RAG — pgvector HNSW tuning; production recall; EXPLAIN for vector search; AWS iterative scans
- TypeScript — Vercel secure agents; vendoring MCP into AI SDK

## Must-check shortlist

- **[LangChain Academy](https://academy.langchain.com/)** (S) — Free agent lifecycle courses: Build/Test/Deploy/Monitor ✓ verified
- **[Intro to LangGraph (Python)](https://academy.langchain.com/courses/intro-to-langgraph)** (S) — 55 lessons: state, HITL, memory, subgraphs, deploy ✓ verified
- **[Introduction to Deep Agents](https://academy.langchain.com/courses/foundation-introduction-to-deepagents)** (S) — Long-running harness: filesystem, subagents, MCP, HITL ✓ verified
- **[LangSmith Essentials](https://academy.langchain.com/courses/quickstart-langsmith-essentials)** (S) — Tracing → offline evals → deploy → online monitors ✓ verified
- **[Improving Agents With Evals](https://academy.langchain.com/courses/improving-agents-with-evals)** (S) — Datasets, judges, CI evals, production online loop ✓ verified
- **[DeepLearning.AI Courses](https://www.deeplearning.ai/courses)** (S) — Highest-signal short courses: agents, MCP, RAG, coding agents
- **[DL.AI Agentic AI (Andrew Ng)](https://www.deeplearning.ai/courses/agentic-ai)** (S) — Framework-free patterns + evals + cost/latency
- **[Hugging Face Agents Course](https://huggingface.co/learn/agents-course/en/unit0/introduction)** (S) — Free multi-framework agents + GAIA cert path
- **[Claude Academy](https://academy.claude.com/courses)** (S) — Anthropic: API, agents, MCP, evals
- **[Stanford CS329Z Engineering AI Agents](https://online.stanford.edu/courses/cs329z-engineering-ai-agents)** (S) — Compound AI systems, agents, evals
- **[Berkeley LLM Agents (F24)](https://rdi.berkeley.edu/llm-agents/f24)** (S) — Planning, tools, RAG, safety, multi-agent
- **[LangGraph overview](https://docs.langchain.com/oss/python/langgraph/overview)** (S) — Stateful durable agent runtime ✓ verified
- **[LlamaIndex docs](https://developers.llamaindex.ai/home/)** (S) — RAG + agents + LlamaParse
- **[LlamaParse docs](https://developers.llamaindex.ai/llamaparse/)** (S) — Layout-aware PDF/table/scan parsing for RAG ingestion
- **[OpenAI Agents SDK](https://developers.openai.com/api/docs/guides/agents/sdk)** (S) — Official tools/handoffs/guardrails SDK
- **[Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview)** (S) — Coding-agent harness as library
- **[Vercel AI SDK](https://ai-sdk.dev/docs/introduction)** (S) — Default TS streaming + agents surface
- **[Cloudflare Agents](https://developers.cloudflare.com/agents/)** (S) — Durable Object–native edge agents
- **[Model Context Protocol](https://modelcontextprotocol.io/)** (S) — USB-C for AI tools/data ✓ verified
- **[IBM RAG Cookbook](https://www.ibm.com/think/architectures/rag-cookbook)** (S) — End-to-end RAG architecture
- **[Azure RAG information retrieval](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-information-retrieval)** (S) — Hybrid search, RRF, rerank, evals
- **[LangSmith evaluate RAG tutorial](https://docs.langchain.com/langsmith/evaluate-rag-tutorial)** (S) — Correctness, groundedness, retrieval relevance ✓ verified
- **[Hamel/Shreya AI Evals FAQ](https://hamel.dev/blog/posts/evals-faq/)** (S) — Best practical product-evals doctrine ✓ verified
- **[LangSmith Evaluation](https://docs.langchain.com/langsmith/evaluation)** (S) — Offline + online eval platform
- **[Langfuse docs](https://langfuse.com/docs)** (S) — OSS-first tracing/datasets/evals
- **[Ragas docs](https://docs.ragas.io/en/latest/)** (S) — RAG/agent metrics library
- **[OWASP LLM Top 10 initiative](https://genai.owasp.org/initiatives/top-10-for-llm-and-genai/)** (S) — Canonical LLM app risk list
- **[OWASP Agentic Top 10 2026 PDF](https://genai.owasp.org/download/52117/)** (S) — Goal hijack, memory poison, rogue agents ✓ verified
- **[Simon Willison — Lethal trifecta](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/)** (S) — Agent exfil risk framing
- **[Anthropic: Building effective agents](https://www.anthropic.com/research/building-effective-agents)** (S) — Workflows vs agents; least complexity ✓ verified
- **[Anthropic: Effective context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)** (S) — Context budgets replace prompt tricks
- **[roadmap.sh AI Agents](https://roadmap.sh/ai-agents)** (S) — Visual 2026 map incl. security nodes
- **[ultimate-ai-engineering-roadmap-2026](https://github.com/vishalgwu/ultimate-ai-engineering-roadmap-2026)** (S) — Code-first 24-week plan
- **[Latent Space 2025 reading list](https://latent.space/p/2025-papers/)** (S) — ~50 practical papers
- **[Chip Huyen — AI Engineering](https://www.oreilly.com/library/view/ai-engineering/9781098166298/)** (S) — Best single AI eng book
- **[Latent Space](https://latent.space/)** (S) — Best ongoing AI-engineer beat
- **[Simon Willison’s Weblog](https://simonwillison.net/)** (S) — Daily LLM/agent/security signal
- **[Arena leaderboard](https://arena.ai/leaderboard)** (S) — Human preference Elo
- **[SWE-bench](https://www.swebench.com/)** (S) — Canonical agent coding benchmark
- **[Supabase pgvector](https://supabase.com/docs/guides/database/extensions/pgvector)** (S) — Practical embeddings/RAG on Postgres

## Full catalog


### Courses & academies

- [LangChain Academy](https://academy.langchain.com/) — Free agent lifecycle courses: Build/Test/Deploy/Monitor · **S** · Free _must, verified_
- [Intro to LangGraph (Python)](https://academy.langchain.com/courses/intro-to-langgraph) — 55 lessons: state, HITL, memory, subgraphs, deploy · **S** · Free _must, verified_
- [Introduction to LangChain (Python)](https://academy.langchain.com/courses/intro-to-langchain) — create_agent path + LangSmith debug · **S** · Free
- [Introduction to Deep Agents](https://academy.langchain.com/courses/foundation-introduction-to-deepagents) — Long-running harness: filesystem, subagents, MCP, HITL · **S** · Free _must, verified_
- [LangSmith Essentials](https://academy.langchain.com/courses/quickstart-langsmith-essentials) — Tracing → offline evals → deploy → online monitors · **S** · Free _must, verified_
- [Improving Agents With Evals](https://academy.langchain.com/courses/improving-agents-with-evals) — Datasets, judges, CI evals, production online loop · **S** · Free _must, verified_
- [Ambient Agents with LangGraph](https://academy.langchain.com/courses/ambient-agents/) — Email ambient agent project + LangSmith evals · **A** · Free _verified_
- [Managed Agents course](https://academy.langchain.com/courses/building-and-deploying-managed-agents) — Deploy managed runtime with auth + evals · **A** · Free
- [DeepLearning.AI Courses](https://www.deeplearning.ai/courses) — Highest-signal short courses: agents, MCP, RAG, coding agents · **S** · Free _must_
- [DL.AI Agentic AI (Andrew Ng)](https://www.deeplearning.ai/courses/agentic-ai) — Framework-free patterns + evals + cost/latency · **S** · Free _must_
- [Hugging Face Agents Course](https://huggingface.co/learn/agents-course/en/unit0/introduction) — Free multi-framework agents + GAIA cert path · **S** · Free _must_
- [Hugging Face MCP Course](https://huggingface.co/learn/mcp-course/en/unit0/introduction) — MCP theory + SDKs + deploy · **A** · Free
- [Hugging Face LLM Course](https://huggingface.co/learn/llm-course/en/chapter1/1) — Transformers → modern LLM track · **A** · Free
- [Claude Academy](https://academy.claude.com/courses) — Anthropic: API, agents, MCP, evals · **S** · Free _must_
- [OpenAI Academy](https://openai.com/academy/) — Official OpenAI learning hub · **A** · Free
- [OpenAI Cookbook](https://github.com/openai/openai-cookbook) — Canonical API recipes including agent evals · **A** · Free _verified_
- [Google Skills — ADK Agents](https://www.skills.google/paths/3545) — Google Cloud ADK + MCP agent path · **A** · Free
- [MIT CSAIL AI Engineer Intensive](https://concepts.csail.mit.edu/ai-engineer-intensive) — 9-week live intensive · **A** · Paid

### University & MOOCs

- [Stanford CS329Z Engineering AI Agents](https://online.stanford.edu/courses/cs329z-engineering-ai-agents) — Compound AI systems, agents, evals · **S** · Paid _must_
- [Stanford Agentic AI Professional](https://online.stanford.edu/programs/agentic-ai) — Grad-level agents for practitioners · **S** · Paid
- [Stanford CS224N](http://web.stanford.edu/class/cs224n/) — NLP/LLM foundation; Agents/RAG lecture · **S** · Free
- [Stanford CS336 Language Modeling from Scratch](https://cs336.stanford.edu/) — Build/train/eval LMs systems-heavy · **A** · Free
- [Berkeley LLM Agents (F24)](https://rdi.berkeley.edu/llm-agents/f24) — Planning, tools, RAG, safety, multi-agent · **S** · Free _must_
- [Berkeley Advanced LLM Agents (Sp25)](https://rdi.berkeley.edu/adv-llm-agents/sp25) — Advanced follow-on agents course · **A** · Free
- [MIT Intro to Deep Learning (6.S191)](https://introtodeeplearning.com/) — Open labs + videos · **B** · Free

### Framework docs

- [LangGraph overview](https://docs.langchain.com/oss/python/langgraph/overview) — Stateful durable agent runtime · **S** · Free _must, verified_
- [LangChain overview](https://docs.langchain.com/oss/python/langchain/overview) — create_agent harness + integrations · **S** · Free
- [LangGraph workflows vs agents](https://docs.langchain.com/oss/python/langgraph/workflows-agents) — When to use which shape · **A** · Free
- [LlamaIndex docs](https://developers.llamaindex.ai/home/) — RAG + agents + LlamaParse · **S** · Free _must_
- [LlamaParse docs](https://developers.llamaindex.ai/llamaparse/) — Layout-aware PDF/table/scan parsing for RAG ingestion · **S** · Free
- [Haystack docs](https://docs.haystack.deepset.ai/docs/intro) — Enterprise pipelines + agents · **A** · Free
- [Semantic Kernel](https://learn.microsoft.com/en-us/semantic-kernel/) — Microsoft enterprise agent SDK · **A** · Free
- [Microsoft Agent Framework](https://learn.microsoft.com/en-us/agent-framework/) — AutoGen successor · **A** · Free
- [CrewAI docs](https://docs.crewai.com/) — Role-based crews + flows · **A** · Free
- [OpenAI Agents SDK](https://developers.openai.com/api/docs/guides/agents/sdk) — Official tools/handoffs/guardrails SDK · **S** · Free _must_
- [OpenAI Agents JS](https://openai.github.io/openai-agents-js/) — TypeScript Agents SDK · **A** · Free
- [Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview) — Coding-agent harness as library · **S** · Free _must_
- [Claude Agent SDK MCP](https://code.claude.com/docs/en/agent-sdk/mcp) — MCP wiring for Agent SDK · **A** · Free
- [Vercel AI SDK](https://ai-sdk.dev/docs/introduction) — Default TS streaming + agents surface · **S** · Free _must_
- [Cloudflare Agents](https://developers.cloudflare.com/agents/) — Durable Object–native edge agents · **S** · Free _must_
- [Model Context Protocol](https://modelcontextprotocol.io/) — USB-C for AI tools/data · **S** · Free _must, verified_
- [DSPy docs](https://dspy.ai/) — Programmatic prompt/module optimization · **A** · Free
- [Mastra docs](https://mastra.ai/docs) — Full TS agent framework · **A** · Free
- [Pydantic AI](https://ai.pydantic.dev/) — Typed Python agent stack · **A** · Free

### RAG

- [IBM RAG Cookbook](https://www.ibm.com/think/architectures/rag-cookbook) — End-to-end RAG architecture · **S** · Free _must_
- [Azure RAG information retrieval](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-information-retrieval) — Hybrid search, RRF, rerank, evals · **S** · Free _must_
- [Microsoft GraphRAG](https://microsoft.github.io/graphrag/) — Knowledge-graph RAG · **A** · Free
- [DSPy RAG tutorial](https://dspy.ai/current/tutorials/rag/) — Optimizable RAG modules · **A** · Free
- [NirDiamant RAG_Techniques](https://github.com/NirDiamant/RAG_Techniques) — 40+ hands-on RAG notebooks · **A** · Free
- [Awesome RAG Production](https://github.com/yigtwxx/awesome-rag-production) — Production RAG tools + architectures (freshness-audited) · **A** · Free _verified_
- [LangSmith evaluate RAG tutorial](https://docs.langchain.com/langsmith/evaluate-rag-tutorial) — Correctness, groundedness, retrieval relevance · **S** · Free _must, verified_
- [Ragas evaluate & improve RAG](https://docs.ragas.io/en/latest/) — Metric-driven RAG improvement · **A** · Free
- [Anthropic Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) — Contextual chunk embeddings · **A** · Free
- [bRAG-langchain tutorials](https://github.com/bRAGAI/bRAG-langchain) — RAG from basics to advanced · **B** · Free
- [Hybrid search production](https://turion.ai/blog/hybrid-search-production-bm25-dense-retrieval/) — BM25+dense+rerank defaults · **B** · Free
- [Awesome-RAG papers](https://github.com/liunian-Jay/Awesome-RAG) — Paper tracker (maint. lag) · **B** · Free

### Evals & LLMOps

- [Hamel/Shreya AI Evals FAQ](https://hamel.dev/blog/posts/evals-faq/) — Best practical product-evals doctrine · **S** · Free _must, verified_
- [LangSmith Evaluation](https://docs.langchain.com/langsmith/evaluation) — Offline + online eval platform · **S** · Free _must_
- [Langfuse docs](https://langfuse.com/docs) — OSS-first tracing/datasets/evals · **S** · Free _must_
- [Arize Phoenix](https://arize.com/docs/phoenix) — Self-host OTel tracing + evals · **S** · Free
- [Ragas docs](https://docs.ragas.io/en/latest/) — RAG/agent metrics library · **S** · Free _must_
- [DeepEval CI unit testing](https://deepeval.com/docs/evaluation-unit-testing-in-ci-cd) — Pytest-style LLM eval gates · **A** · Free
- [DeepEval OWASP frameworks](https://deepeval.com/docs/frameworks-introduction) — OWASP ASI 2026 red-team frameworks · **A** · Free _verified_
- [Braintrust evals](https://docs.braintrust.dev/evaluate/run-in-code) — Experiment/dataset/scorer SDK · **A** · Free
- [Promptfoo OWASP Agentic](https://www.promptfoo.dev/docs/red-team/owasp-agentic-ai/) — Scan ASI01–ASI10 risks · **A** · Free _verified_
- [LangSmith CI/CD pipeline](https://docs.langchain.com/langsmith/cicd-pipeline-example) — Eval gates on PR · **A** · Free
- [OpenAI macro-evals cookbook](https://github.com/openai/openai-cookbook/blob/main/examples/partners/macro_evals_for_agentic_systems/macro_evals_for_agentic_systems.ipynb) — Cluster failures across traces (no key) · **A** · Free
- [OpenAI evaluate agents notebook](https://github.com/openai/openai-cookbook/blob/main/examples/agents_sdk/evaluate_agents.ipynb) — Agents SDK eval patterns · **A** · Free
- [Pipecat Evals](https://docs.pipecat.ai/pipecat/evals/overview) — Voice-agent behavior evals · **A** · Free
- [LiveKit Agent Evals](https://docs.livekit.io/testing/evals/) — Voice session scoring · **A** · Free

### Security & red team

- [OWASP LLM Top 10 initiative](https://genai.owasp.org/initiatives/top-10-for-llm-and-genai/) — Canonical LLM app risk list · **S** · Free _must_
- [OWASP LLM Top 10 2025/26 PDF](https://genai.owasp.org/download/56857/) — Full ranking + mitigations · **S** · Free
- [OWASP Agentic Top 10 2026 PDF](https://genai.owasp.org/download/52117/) — Goal hijack, memory poison, rogue agents · **S** · Free _must, verified_
- [OWASP GenAI Red Teaming Guide](https://genai.owasp.org/resource/genai-red-teaming-guide/) — Structured GenAI red-team process · **S** · Free
- [Simon Willison — Lethal trifecta](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/) — Agent exfil risk framing · **S** · Free _must_
- [Prompt injection design patterns](https://simonwillison.net/2025/Jun/13/prompt-injection-design-patterns/) — Defensive agent design survey · **A** · Free
- [Accidental RAG prompt injection](https://simonwillison.net/2024/Jun/6/accidental-prompt-injection/) — Classic RAG injection case · **A** · Free
- [AIGoat labs](https://github.com/aisecurityconsortium/aigoat) — Hands-on labs mapped to OWASP 2026 · **A** · Free
- [MCP Security docs](https://modelcontextprotocol.io/) — Protocol security considerations · **A** · Free _verified_

### Prompting & context

- [Anthropic: Building effective agents](https://www.anthropic.com/research/building-effective-agents) — Workflows vs agents; least complexity · **S** · Free _must, verified_
- [Anthropic: Effective context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) — Context budgets replace prompt tricks · **S** · Free _must_
- [Anthropic: Writing tools for agents](https://www.anthropic.com/research/writing-tools-for-agents) — Tool-description engineering · **A** · Free
- [OpenAI Prompt engineering](https://developers.openai.com/api/docs/guides/prompt-engineering) — Official OpenAI prompting · **S** · Free
- [Claude prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) — Official Claude prompting · **S** · Free
- [Gemini prompting strategies](https://ai.google.dev/gemini-api/docs/prompting-strategies) — Gemini prompt design · **A** · Free
- [DAIR.ai Prompt Engineering Guide](https://github.com/dair-ai/Prompt-Engineering-Guide) — Community PE encyclopedia · **A** · Free
- [Eugene Yan — LLM patterns](https://eugeneyan.com/writing/llm-patterns) — Evals, RAG, guardrails systems patterns · **A** · Free
- [Lilian Weng — LLM Agents](https://lilianweng.github.io/posts/2023-06-23-agent/) — Classic agent survey · **A** · Free

### Voice & multimodal

- [OpenAI Realtime API](https://developers.openai.com/api/docs/guides/realtime) — Speech-to-speech + tools · **S** · Free
- [OpenAI Voice agents guide](https://developers.openai.com/api/docs/guides/voice-agents) — Realtime vs chained architectures · **S** · Free
- [LiveKit Agents](https://docs.livekit.io/agents/) — Production WebRTC voice/video agents · **S** · Free
- [LiveKit + OpenAI Realtime](https://docs.livekit.io/agents/models/realtime/openai/) — Realtime inside LiveKit · **A** · Free
- [Pipecat + Deepgram voice agent](https://developers.deepgram.com/docs/build-voice-agent-with-pipecat-and-deepgram) — STT/LLM/TTS pipeline · **A** · Free

### Deployment & platforms

- [Amazon Bedrock](https://docs.aws.amazon.com/bedrock/) — Managed models + agents + KB + guardrails · **S** · Free
- [Google Cloud Generative AI](https://docs.cloud.google.com/docs/generative-ai) — Vertex/Gemini agent platform · **S** · Free
- [vLLM docs](https://docs.vllm.ai/) — OSS high-throughput serving · **S** · Free
- [Modal vLLM example](https://modal.com/docs/examples/vllm_inference) — Serverless GPU OpenAI-compatible · **A** · Free
- [Together AI OpenAI compat](https://docs.together.ai/docs/openai) — Open-weight serverless API · **A** · Free
- [Groq OpenAI compat](https://console.groq.com/docs/openai) — Fast inference drop-in · **A** · Free
- [LangSmith Deployment](https://docs.langchain.com/langsmith/deployments) — Durable agent hosting · **A** · Free
- [AWS Agentic frameworks PDF](https://docs.aws.amazon.com/pdfs/prescriptive-guidance/latest/agentic-ai-frameworks/agentic-ai-frameworks.pdf) — AWS agent framework map · **B** · Free

### Roadmaps & awesome lists

- [roadmap.sh AI Agents](https://roadmap.sh/ai-agents) — Visual 2026 map incl. security nodes · **S** · Free _must_
- [ultimate-ai-engineering-roadmap-2026](https://github.com/vishalgwu/ultimate-ai-engineering-roadmap-2026) — Code-first 24-week plan · **S** · Free _must_
- [learn-ai-engineering](https://github.com/dileepadev/learn-ai-engineering) — 8-phase industry roadmap · **A** · Free
- [ai-engineering-from-scratch](https://github.com/rohitg00/ai-engineering-from-scratch/) — 542 lessons / 20 phases · **A** · Free
- [genai-roadmap-with-notes](https://github.com/adilshamim8/genai-roadmap-with-notes-and-projects) — Evals-first ladder + projects · **A** · Free
- [Awesome LangGraph](https://github.com/vonzosten/awesome-langgraph) — Build/observe/eval/deploy index · **A** · Free _verified_
- [Awesome LangChain](https://github.com/kyrolabs/awesome-langchain/) — Broad LangChain ecosystem · **A** · Free _verified_
- [Awesome AI Engineering](https://github.com/dave-nachman/awesome-ai-engineering) — Guides/tools/podcasts · **A** · Free
- [Latent Space 2025 reading list](https://latent.space/p/2025-papers/) — ~50 practical papers · **S** · Free _must_
- [AI Engineer Summit 2025 playlist](https://www.youtube.com/playlist?list=PLcfpQ4tk2k0VetQVGT1EqTbcr-qcgbfFs) — Conference talk archive · **A** · Free

### Books & seminal writing

- [Chip Huyen — AI Engineering](https://www.oreilly.com/library/view/ai-engineering/9781098166298/) — Best single AI eng book · **S** · Paid _must_
- [aie-book ToC (GitHub)](https://github.com/chiphuyen/aie-book/blob/main/ToC.md) — Free chapter map · **A** · Free
- [Latent Space](https://latent.space/) — Best ongoing AI-engineer beat · **S** · Free _must_
- [Simon Willison’s Weblog](https://simonwillison.net/) — Daily LLM/agent/security signal · **S** · Free _must_

### Podcasts & newsletters

- [Latent Space podcasts](https://latent.space/podcasts/) — Core AI Eng interview podcast · **S** · Free
- [The Batch (DeepLearning.AI)](https://www.deeplearning.ai/the-batch/) — Andrew Ng weekly digest · **A** · Free
- [Hugging Face Daily Papers](https://huggingface.co/papers) — Community-voted arXiv · **A** · Free
- [Software Engineering Daily](https://softwareengineeringdaily.com/podcasts/) — Frequent AI-agent episodes · **A** · Free
- [TWIML AI Podcast](https://twimlai.com/) — Long-running ML interviews · **B** · Free
- [Practical AI](https://changelog.com/practicalai) — Applied/open-source deployment · **B** · Free

### Benchmarks & leaderboards

- [Arena leaderboard](https://arena.ai/leaderboard) — Human preference Elo · **S** · Free _must_
- [Artificial Analysis](https://artificialanalysis.ai/evaluations) — Intelligence Index + cost/speed · **S** · Free
- [SWE-bench](https://www.swebench.com/) — Canonical agent coding benchmark · **S** · Free _must_
- [Open LLM Leaderboard](https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard) — Open-weight rankings · **A** · Free
- [HELM (Stanford CRFM)](https://crfm.stanford.edu/helm/) — Holistic multi-scenario evals · **A** · Free
- [HELM GitHub](https://github.com/stanford-crfm/helm/) — Eval framework (maint. mode 2026) · **B** · Free

### TypeScript / JS

- [AI SDK home](https://ai-sdk.dev/) — Product overview + versions · **A** · Free
- [Mastra vs AI SDK](https://mastra.ai/articles/mastra-vs-ai-sdk) — Decision guide (2026) · **B** · Free
- [Agent frameworks compared 2026](https://dbggr.dev/articles/agent-frameworks-compared/) — TS/Python SDK comparison · **B** · Free

### Postgres & data for AI

- [Supabase pgvector](https://supabase.com/docs/guides/database/extensions/pgvector) — Practical embeddings/RAG on Postgres · **S** · Free _must_
- [Supabase AI & Vectors](https://supabase.com/docs/guides/ai) — Postgres AI toolkit overview · **S** · Free
- [Neon pgvector](https://neon.com/docs/extensions/pgvector) — Serverless Postgres + pgvector · **A** · Free
- [AlloyDB AI vector search](https://docs.cloud.google.com/alloydb/docs/ai/vector-search-overview) — pgvector + ScaNN · **A** · Free
- [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) — Read query plans · **S** · Free
- [Use The Index, Luke](https://use-the-index-luke.com/) — Index design classic · **A** · Free

### Courses & academies

- [DL.AI Advanced RAG](https://www.deeplearning.ai/courses/building-evaluating-advanced-rag) — Sentence-window, auto-merge, RAG triad · **A** · Free
- [DL.AI Agentic RAG LlamaIndex](https://www.deeplearning.ai/courses/building-agentic-rag-with-llamaindex) — Router + multi-doc agentic RAG · **A** · Free

### Framework docs

- [LangGraph checkpointing](https://docs.langchain.com/oss/python/langgraph/persistence) — Checkpointers & threads · **A** · Free
- [LangGraph interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts) — HITL primitives · **A** · Free
- [LangGraph subgraphs](https://docs.langchain.com/oss/python/langgraph/use-subgraphs) — Compose graphs · **A** · Free
- [LangChain tools](https://docs.langchain.com/oss/python/langchain/tools) — Tool design · **A** · Free

### Evals & LLMOps

- [LangSmith evaluate LLM app](https://docs.langchain.com/langsmith/evaluate-llm-application) — Practical agent eval recipe · **A** · Free

### Roadmaps & awesome lists

- [Production-Grade AI Agents FDE curriculum](https://tatendaz.github.io/langchain-fde-curriculum/) — Mastery gates + eval spine · **A** · Free
- [harsh-aranga AI engineering bootcamp](https://github.com/harsh-aranga/ai-engineering-bootcamp) — 10-week RAG+agents+ops path · **A** · Free

### Books & seminal writing

- [Latent Space Scaling without Slop](https://latent.space/p/2026/) — State of AI Eng 2026 · **B** · Free

### Security & red team

- [NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework) — US AI risk management framework · **A** · Free
- [MITRE ATLAS](https://atlas.mitre.org/) — Adversarial ML threat matrix · **A** · Free

### Deployment & platforms

- [Cloudflare Workers AI RAG tutorial](https://developers.cloudflare.com/workers-ai/guides/tutorials/build-a-retrieval-augmented-generation-ai/) — Edge RAG path · **A** · Free

### TypeScript / JS

- [LangGraph.js docs](https://docs.langchain.com/oss/javascript/langgraph/) — JS LangGraph API · **A** · Free
- [LangChain.js agents](https://docs.langchain.com/oss/javascript/langchain/agents) — createAgent JS · **A** · Free

### Postgres & data for AI

- [pgvector GitHub](https://github.com/pgvector/pgvector) — Extension source + README · **A** · Free

### Benchmarks & leaderboards

- [GAIA benchmark](https://huggingface.co/spaces/gaia-benchmark/leaderboard) — General AI assistants benchmark · **A** · Free

### Podcasts & newsletters

- [Latent Space YouTube](https://latent.space/youtube/) — Video episodes · **A** · Free

### Prompting & context

- [Claude define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools) — Tool-spec best practices · **A** · Free

### Framework docs

- [Strands Agents SDK (AWS)](https://github.com/strands-agents/sdk-python) — AWS agent SDK referenced by Anthropic · **B** · Free
