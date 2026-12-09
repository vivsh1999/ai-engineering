import type { ReactNode } from "react";
import type { GraphSpec, Runtime, State } from "../engine/runtime";

export type Opts = Record<string, boolean>;

export interface Experiment {
  id: string;
  label: string;
  /** What to look for once it is switched on. */
  effect: string;
  default?: boolean;
}

export interface Preset {
  label: string;
  input: State;
  /** Shown under the preset button. */
  note?: string;
}

export interface ResumeOption {
  label: string;
  value: unknown;
  tone?: "good" | "bad" | "neutral";
}

export interface SimTest {
  name: string;
  /** Build a fresh runtime with the current experiments and check one path. */
  run: (fresh: () => Runtime) => { pass: boolean; detail: string };
}

export interface SimDef<W = any> {
  build: (opts: Opts) => GraphSpec<W>;
  world: () => W;
  experiments?: Experiment[];
  presets: Preset[];
  /** Buttons offered while the graph is paused at interrupt(). */
  resume?: ResumeOption[] | ((payload: any) => ResumeOption[]);
  /** Lets the learner send a follow-up message on the same thread (chat turns). */
  chat?: { field: string; placeholder: string; make: (text: string) => State };
  threads?: string[];
  /** Offer a "restart process" button (shows what the checkpointer keeps). */
  restart?: boolean;
  renderWorld?: (world: W, values: State) => ReactNode;
  worldTitle?: string;
  tests?: SimTest[];
  /** First thing to try, shown above the canvas. */
  tryFirst: string;
  height?: number;
}
