"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  BOX_H,
  BOX_W,
  edgeKey,
  type Blueprint as BlueprintType,
} from "@/content/blueprints/types";

// A system design blueprint for one build, drawn from a data file in
// src/content/blueprints: one hand placed graph, with level 3 parts drawn
// dashed. All text
// (summary, parts, trace) is also rendered as visually hidden HTML so
// crawlers and screen readers get it without the SVG.

const STEP_MS = 2000;
const LAST_STEP_MS = 3200;
/** If the blueprint never gets 30% on screen after arming, draw anyway. */
const ARM_FALLBACK_MS = 1200;
/** Longest line delay plus its duration (see .bp[data-draw] in globals.css). */
const DRAW_MS = 2600;
/** Below this rendered width the SVG gets too small to read. */
const COMPACT_BELOW = 720;

// ---- prefers-reduced-motion as an external store -------------------------
const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia(reducedQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
const getReduced = () => window.matchMedia(reducedQuery).matches;
const getReducedServer = () => false;

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

type EdgeVars = CSSProperties & { "--i"?: number };

// Line draw in. The base state (server HTML, no script, reduced motion, any
// failure) is every line fully visible. Only once the script sees the
// blueprint on screen does it go "armed" (lines hidden for a moment), then
// "drawing" (lines animate back), then "done", which is the base state again.
type DrawPhase = "idle" | "armed" | "drawing" | "done";

export default function Blueprint({ blueprint: bp }: { blueprint: BlueprintType }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    getReduced,
    getReducedServer,
  );

  const [step, setStep] = useState<number | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [draw, setDraw] = useState<DrawPhase>("idle");
  const [compact, setCompact] = useState(false);

  const steps = bp.trace?.steps ?? [];
  const lastStep = steps.length - 1;
  const current = step !== null ? steps[step] : null;
  const hlEdge = current?.edgeFrom ? edgeKey(current.edgeFrom, current.node) : null;
  const focusNode = bp.nodes.find((n) => n.id === focusId) ?? null;

  const counter = `${plural(bp.nodes.length, "part", "parts")}, ${plural(
    bp.edges.length,
    "link",
    "links",
  )}`;

  // Run the line draw in once, when the blueprint first comes on screen
  // (inside a collapsed row it is clipped to nothing), and stop the trace when
  // it is hidden again. Also switch to the vertical version when too narrow.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let phase: DrawPhase = "idle";
    const timers: number[] = [];
    let fallback = 0;

    const set = (next: DrawPhase) => {
      phase = next;
      setDraw(next);
    };
    const startDraw = () => {
      if (phase !== "armed") return;
      window.clearTimeout(fallback);
      phase = "drawing";
      // Two frames so the hidden "armed" state is painted before animating.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          set("drawing");
          timers.push(window.setTimeout(() => set("done"), DRAW_MS));
        }),
      );
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        const r = entry.intersectionRatio;
        if (r === 0) {
          setStep(null);
          setFocusId(null);
          if (phase === "armed") {
            window.clearTimeout(fallback);
            set("idle");
          }
          return;
        }
        if (phase === "idle" && !window.matchMedia(reducedQuery).matches) {
          set("armed");
          fallback = window.setTimeout(startDraw, ARM_FALLBACK_MS);
        }
        if (r >= 0.3) startDraw();
      },
      { threshold: [0, 0.3] },
    );
    io.observe(el);
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      if (w > 0) setCompact(w < COMPACT_BELOW);
    });
    ro.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
      window.clearTimeout(fallback);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Auto step the trace. With reduced motion the visitor uses Back and Next.
  useEffect(() => {
    if (step === null || reduced) return;
    const t = window.setTimeout(
      () => setStep((s) => (s === null || s >= lastStep ? null : s + 1)),
      step >= lastStep ? LAST_STEP_MS : STEP_MS,
    );
    return () => window.clearTimeout(t);
  }, [step, reduced, lastStep]);

  const startTrace = () => {
    if (!steps.length) return;
    setFocusId(null);
    setStep(0);
  };

  // Hover (mouse), tap (touch) and keyboard focus all show a node's "why".
  const nodeHandlers = (id: string) => ({
    onPointerEnter: (e: ReactPointerEvent) => {
      if (e.pointerType === "mouse") setFocusId(id);
    },
    onPointerLeave: (e: ReactPointerEvent) => {
      if (e.pointerType === "mouse")
        setFocusId((cur) => (cur === id ? null : cur));
    },
    onPointerDown: (e: ReactPointerEvent) => {
      if (e.pointerType !== "mouse")
        setFocusId((cur) => (cur === id ? null : id));
    },
    onFocus: () => setFocusId(id),
    onBlur: () => setFocusId((cur) => (cur === id ? null : cur)),
  });

  const { width, height } = bp.layout;
  const caption = current && !compact ? current.caption : bp.caption;

  return (
    <div
      className="bp"
      ref={rootRef}
      data-draw={draw === "armed" || draw === "drawing" ? draw : undefined}
      data-tracing={current ? "" : undefined}
      data-compact={compact ? "" : undefined}
    >
      {bp.trace && steps.length > 0 && (
        <div className="bp-bar">
          <div className="bp-trace-ctl">
            {current && reduced && (
              <>
                <button
                  type="button"
                  className="bp-btn"
                  disabled={step === 0}
                  onClick={() => setStep((s) => (s ? s - 1 : 0))}
                >
                  Back
                </button>
                <button
                  type="button"
                  className="bp-btn"
                  disabled={step === lastStep}
                  onClick={() =>
                    setStep((s) => (s === null ? 0 : Math.min(s + 1, lastStep)))
                  }
                >
                  Next
                </button>
              </>
            )}
            <button
              type="button"
              className="bp-btn bp-trace"
              aria-pressed={current !== null}
              onClick={current ? () => setStep(null) : startTrace}
            >
              {current ? "Stop" : bp.trace.title}
            </button>
          </div>
        </div>
      )}

      {compact ? (
        <CompactView bp={bp} step={step} />
      ) : (
        <div className="bp-stage">
          <svg
            className="bp-svg"
            viewBox={`0 0 ${width} ${height}`}
            role="group"
            aria-labelledby={`${uid}-title`}
            aria-describedby={`${uid}-desc`}
          >
            <title id={`${uid}-title`}>{`${bp.title} blueprint`}</title>
            <desc id={`${uid}-desc`}>{bp.summary}</desc>
            <defs>
              <pattern
                id={`${uid}-grid`}
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="1" cy="1" r="0.8" className="bp-grid-dot" />
              </pattern>
            </defs>
            <rect width={width} height={height} fill={`url(#${uid}-grid)`} />

            <g>
              {bp.resolvedEdges.map((e, i) => {
                const dashed = e.level === 3;
                return (
                  <g
                    key={e.key}
                    className="bp-edge"
                    data-hl={hlEdge === e.key ? "" : undefined}
                    data-dashed={dashed ? "" : undefined}
                    style={{ "--i": i } as EdgeVars}
                    aria-hidden="true"
                  >
                    <path
                      d={e.d}
                      className={`bp-edge-line${dashed ? "" : " bp-edge-line--draw"}`}
                      pathLength={dashed ? undefined : 1}
                    />
                    <polygon points={e.arrow} className="bp-edge-arrow" />
                  </g>
                );
              })}
            </g>

            <g>
              {bp.nodes.map((n) => {
                const pos = bp.layout.nodes[n.id];
                return (
                  <g
                    key={n.id}
                    className="bp-node"
                    transform={`translate(${pos.x - BOX_W / 2} ${pos.y - BOX_H / 2})`}
                    data-hl={current?.node === n.id ? "" : undefined}
                    data-focus={focusId === n.id ? "" : undefined}
                    data-dashed={n.level === 3 ? "" : undefined}
                    tabIndex={0}
                    role="img"
                    aria-label={`${n.label}, ${n.sub}. ${n.why}`}
                    {...nodeHandlers(n.id)}
                  >
                    <rect
                      className="bp-node-box"
                      width={BOX_W}
                      height={BOX_H}
                      rx="3"
                    />
                    <text className="bp-node-label" x="14" y="23">
                      {n.label}
                    </text>
                    <text className="bp-node-sub" x="14" y="40">
                      {n.sub}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      )}

      <div className="bp-foot">
        <p className="bp-caption" aria-live="polite">
          <span className="bp-caption-text" key={caption}>
            {caption}
          </span>
        </p>
        {!compact && (
          <p className="bp-why" data-on={focusNode ? "" : undefined}>
            {focusNode ? (
              <>
                <span className="bp-why-label">{focusNode.label}</span>
                {focusNode.why}
              </>
            ) : null}
          </p>
        )}
        <p className="bp-meta">
          <span>{counter}</span>
          {step !== null && (
            <span>
              Step {step + 1} of {steps.length}
            </span>
          )}
        </p>
      </div>

      {/* Plain text version for crawlers and screen readers. */}
      <div className="sr-only">
        <p>{bp.summary}</p>
        <p>Parts</p>
        <ul>
          {bp.nodes.map((n) => (
            <li key={n.id}>{`${n.label}: ${n.why}`}</li>
          ))}
        </ul>
        {bp.trace && (
          <>
            <p>{bp.trace.title}</p>
            <ol>
              {bp.trace.steps.map((s, i) => (
                <li key={i}>{s.caption}</li>
              ))}
            </ol>
          </>
        )}
      </div>
    </div>
  );
}

// ---- Narrow screens: the trace as a vertical list -------------------------

function CompactView({
  bp,
  step,
}: {
  bp: BlueprintType;
  step: number | null;
}) {
  const byId = new Map(bp.nodes.map((n) => [n.id, n]));
  const steps = bp.trace?.steps ?? [];
  const inTrace = new Set(steps.map((s) => s.node));

  // The trace in order, then every part the trace does not pass through.
  const flow = steps.map((s) => ({ node: byId.get(s.node)!, text: s.caption }));
  const extras = bp.nodes.filter((n) => !inTrace.has(n.id));

  return (
    <div className="bp-compact" aria-hidden="true">
      {flow.length > 0 && (
        <ol className="bp-steps">
          {flow.map(({ node, text }, i) => (
            <li
              key={node.id}
              className="bp-step"
              data-hl={step === i ? "" : undefined}
            >
              <span className="bp-step-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="bp-step-label">{node.label}</span>
              <span className="bp-step-sub">{node.sub}</span>
              <span className="bp-step-text">{text}</span>
            </li>
          ))}
        </ol>
      )}
      {extras.length > 0 && (
        <ul className="bp-extras">
          {extras.map((n) => (
            <li
              key={n.id}
              className="bp-extra"
              data-dashed={n.level === 3 ? "" : undefined}
            >
              <span className="bp-step-label">{n.label}</span>
              <span className="bp-step-sub">{n.sub}</span>
              <span className="bp-step-text">{n.why}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
