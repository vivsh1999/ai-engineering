import type { SimDef } from "../sims/types";

export type Track =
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
  | "fastapi"
  | "graphql"
  | "mcp"
  | "voice"
  | "deploy"
  | "inference"
  | "typescript"
  | "review";

export interface QuizQ {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export interface CodeFile {
  label: string;
  lang: "python" | "ts" | "sql";
  code: string;
  path?: string;
  run?: string;
}

export interface Lesson {
  id: string;
  track: Track;
  day: number;
  dayLabel?: string;
  title: string;
  scenario: string;
  minutes: number;
  /** Introduce: what it is and why it matters. Light markdown. */
  intro: string;
  goals: string[];
  pitfalls: string[];
  sim?: SimDef;
  widget?: "planlab" | "planlab-q1q2" | "index-cost" | "keyset" | "locks" | "bloat" | "skiplocked" | "partitions" | "statements";
  widgets?: Lesson["widget"][];
  code?: CodeFile[];
  quiz: QuizQ[];
  practice: string[];
  stretch?: string;
  interview?: { q: string; a: string }[];
  resources: { label: string; href: string }[];
}

/**
 * Catalog groups follow industry ADLC / roadmap conventions:
 * Foundations → Build → Backend → Knowledge & memory → Test & secure → Ship & operate → Interfaces → Assessment
 */
export type CatalogGroupId =
  | "foundations"
  | "build"
  | "backend"
  | "knowledge"
  | "quality"
  | "ship"
  | "interfaces"
  | "assessment";

export interface SubjectMeta {
  id: Track;
  label: string;
  blurb: string;
  color: string;
  /** Shown on guided path only; subjects themselves are not day-locked. */
  pathHint?: string;
  /** Keywords to pull related resources from the library. */
  resourceHints: string[];
  /** Opt-in subject not on the default 16-day guided path. */
  elective?: boolean;
  /** Top-level catalog group (industry ADLC / roadmap aligned). */
  group: CatalogGroupId;
}

export interface CatalogGroup {
  id: CatalogGroupId;
  label: string;
  blurb: string;
  color: string;
  subjectIds: Track[];
}
