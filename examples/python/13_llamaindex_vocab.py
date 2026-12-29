#!/usr/bin/env python3
"""LlamaIndex-shaped RAG vocabulary — fake index, no llama-index install, no API key."""
from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class Document:
    text: str
    metadata: dict = field(default_factory=dict)


@dataclass
class Node:
    text: str
    doc_id: str
    score: float = 0.0


class FakeVectorIndex:
    """Stand-in for VectorStoreIndex: store nodes, retrieve by keyword overlap."""

    def __init__(self, docs: list[Document]) -> None:
        self.nodes: list[Node] = []
        for i, d in enumerate(docs):
            # Real LlamaIndex splits Documents into Nodes; we keep one node per doc.
            self.nodes.append(Node(text=d.text, doc_id=d.metadata.get("id", str(i))))

    def as_retriever(self, top_k: int = 2):
        nodes = self.nodes
        k = top_k
        stop = {"a", "an", "the", "is", "are", "what", "does", "of", "to", "for", "in"}

        def tokens(s: str) -> set[str]:
            return {w for w in s.lower().split() if w not in stop and len(w) > 2}

        def score_node(query: str, text: str) -> float:
            # Substring match so "refund" hits "Refunds" — fake dense search, not BM25.
            body = text.lower()
            return float(sum(1 for w in tokens(query) if w in body))

        def retrieve(query: str) -> list[Node]:
            ranked = sorted(nodes, key=lambda n: score_node(query, n.text), reverse=True)
            out = []
            for n in ranked[:k]:
                hit = Node(text=n.text, doc_id=n.doc_id, score=score_node(query, n.text))
                out.append(hit)
            return out

        return retrieve

    def as_query_engine(self, top_k: int = 2):
        retrieve = self.as_retriever(top_k=top_k)

        def query(q: str) -> dict:
            hits = retrieve(q)
            if not hits or hits[0].score == 0:
                return {"answer": "I don't know — nothing retrieved.", "source_nodes": []}
            # Response synthesiser (fake): answer only from top hit, cite doc_id.
            top = hits[0]
            return {
                "answer": f"From [{top.doc_id}]: {top.text}",
                "source_nodes": [
                    {"doc_id": n.doc_id, "score": n.score} for n in hits if n.score > 0
                ],
            }

        return query


if __name__ == "__main__":
    import json

    docs = [
        Document(
            text="Refunds are available within 14 days of purchase.",
            metadata={"id": "policy-refund"},
        ),
        Document(
            text="Enterprise plans include SSO and audit logs.",
            metadata={"id": "plan-ent"},
        ),
        Document(
            text="Error 5042 means the payment gateway timed out.",
            metadata={"id": "err-5042"},
        ),
    ]
    engine = FakeVectorIndex(docs).as_query_engine(top_k=2)
    print(json.dumps(engine("What is the refund window?"), indent=2))
    print(json.dumps(engine("What does error 5042 mean?"), indent=2))
