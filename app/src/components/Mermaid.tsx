import { useEffect, useId, useRef, useState } from "react";
import type mermaidApi from "mermaid";

type MermaidApi = typeof mermaidApi;

let mermaidPromise: Promise<MermaidApi> | null = null;
let lastTheme: "neutral" | "dark" | null = null;

function isLightTheme() {
  if (typeof document === "undefined") return true;
  const forced = document.documentElement.dataset.theme;
  if (forced === "light") return true;
  if (forced === "dark") return false;
  return window.matchMedia("(prefers-color-scheme: light)").matches;
}

function themeVars(light: boolean) {
  return light
    ? {
        primaryColor: "#d5f5f0",
        primaryTextColor: "#12141a",
        primaryBorderColor: "#0d9488",
        lineColor: "#5a6172",
        secondaryColor: "#f7f8fa",
        tertiaryColor: "#ffffff",
        background: "#f7f8fa",
        mainBkg: "#ffffff",
        nodeBorder: "#c9d0da",
        clusterBkg: "#e8ecf1",
        titleColor: "#12141a",
        edgeLabelBackground: "#ffffff",
      }
    : {
        primaryColor: "#12352f",
        primaryTextColor: "#e8ebf2",
        primaryBorderColor: "#2dd4bf",
        lineColor: "#9aa3b5",
        secondaryColor: "#1a2030",
        tertiaryColor: "#141821",
        background: "#141821",
        mainBkg: "#1a2030",
        nodeBorder: "#2a3344",
        clusterBkg: "#0c0f14",
        titleColor: "#e8ebf2",
        edgeLabelBackground: "#141821",
      };
}

function getMermaid(): Promise<MermaidApi> {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid").then((mod) => mod.default);
  }
  return mermaidPromise;
}

async function ensureMermaidTheme(): Promise<MermaidApi> {
  const mermaid = await getMermaid();
  const light = isLightTheme();
  const theme = light ? "neutral" : "dark";
  if (lastTheme !== theme) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "loose",
      theme,
      fontFamily: "IBM Plex Sans, system-ui, sans-serif",
      themeVariables: themeVars(light),
    });
    lastTheme = theme;
  }
  return mermaid;
}

function scrubTemp(id: string) {
  document.getElementById(id)?.remove();
  document.getElementById(`d${id}`)?.remove();
}

/** Renders a Mermaid diagram client-side (lazy-loads the library). */
export function Mermaid({ chart }: { chart: string }) {
  const reactId = useId().replace(/:/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState<string | null>(null);
  const [themeTick, setThemeTick] = useState(0);

  useEffect(() => {
    const sync = () => {
      lastTheme = null;
      setThemeTick((n) => n + 1);
    };
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", sync);
    return () => {
      mo.disconnect();
      mq.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    // Unique per effect run — React Strict Mode remounts collide on a stable id.
    const renderId = `mmd-${reactId}-${Math.random().toString(36).slice(2, 9)}`;
    setErr(null);

    (async () => {
      try {
        const mermaid = await ensureMermaidTheme();
        const { svg } = await mermaid.render(renderId, chart.trim());
        scrubTemp(renderId);
        if (cancelled || !ref.current) return;
        ref.current.innerHTML = svg;
        const el = ref.current.querySelector("svg");
        if (el) {
          el.removeAttribute("height");
          el.setAttribute("width", "100%");
          el.style.width = "100%";
          el.style.maxWidth = "100%";
          el.style.height = "auto";
        }
      } catch (e) {
        scrubTemp(renderId);
        if (!cancelled) setErr(e instanceof Error ? e.message : "Diagram failed to render");
      }
    })();

    return () => {
      cancelled = true;
      scrubTemp(renderId);
    };
  }, [chart, reactId, themeTick]);

  if (err) {
    return (
      <pre className="mermaid-fallback muted small">
        {chart.trim()}
        {"\n\n"}({err})
      </pre>
    );
  }

  return <div className="mermaid-wrap" ref={ref} aria-label="Architecture diagram" />;
}
