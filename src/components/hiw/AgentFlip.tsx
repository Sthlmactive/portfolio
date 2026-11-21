"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import Reveal from "@/components/Reveal";
import {
  agentCountLine,
  type AgentCompany,
  type AgentNode,
} from "@/content/site";

// The /how-i-work card: a switch on top, and the agent family tree of each
// company on the two faces of a card. Pressing the switch turns the card over
// (a crossfade with reduced motion). Both trees are always in the server
// rendered HTML; the side facing away is only hidden with CSS. The URL hash
// (#sthlmactive) picks the side, so the back can be linked to directly.

const FLIP_MS = 900;
const FADE_MS = 450;

// ---- URL hash as an external store -------------------------------------
const hashListeners = new Set<() => void>();
function subscribeHash(onChange: () => void) {
  hashListeners.add(onChange);
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    hashListeners.delete(onChange);
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}
const getHash = () => window.location.hash.slice(1);
const getHashServer = () => "";
function writeHash(id: string | null) {
  const { pathname, search } = window.location;
  window.history.replaceState(null, "", id ? `#${id}` : pathname + search);
  hashListeners.forEach((l) => l());
}

// ---- prefers-reduced-motion as an external store -------------------------
const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia(reducedQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
const getReduced = () => window.matchMedia(reducedQuery).matches;
const getReducedServer = () => false;

// Sub agent boxes drop the trailing word "agent" ("Market scan agent" shows
// as "Market scan"); the description panel and llms.txt keep the full name.
function boxLabel(node: AgentNode): string {
  if (node.children?.length) return node.name;
  return node.name.replace(/\s+agent$/i, "");
}

type ListVars = CSSProperties & { "--n"?: number; "--depth"?: number };
type ItemVars = CSSProperties & { "--i"?: number };

// ---- One tree ------------------------------------------------------------

type TreeCtx = {
  openId: string | null;
  toggle: (id: string) => void;
};

function Branch({
  node,
  depth,
  id,
  index,
  ctx,
}: {
  node: AgentNode;
  depth: number;
  id: string;
  index: number;
  ctx: TreeCtx;
}) {
  const kids = node.children ?? [];
  // Children that have children of their own spread out in a row (desktop);
  // leaves stack under their parent.
  const row = kids.some((k) => (k.children?.length ?? 0) > 0);
  const open = ctx.openId === id;
  const descId = `${id}-desc`;
  const level = kids.length === 0 ? "leaf" : depth === 0 ? "root" : "agent";
  const label = boxLabel(node);
  const shortened = label !== node.name;

  return (
    <li style={{ "--i": index } as ItemVars}>
      <div
        className={`tree-node tree-node--${level}${row ? " tree-node--hub" : ""}`}
        data-open={open ? "" : undefined}
      >
        <button
          type="button"
          className="tree-node-head"
          aria-expanded={open}
          aria-controls={descId}
          aria-label={shortened ? node.name : undefined}
          onClick={() => ctx.toggle(id)}
        >
          <span className="tree-node-name">{label}</span>
          {node.role && <span className="tree-node-role">{node.role}</span>}
        </button>
        <div className="tree-desc" id={descId}>
          <p className="tree-desc-inner">
            {shortened && (
              <span className="tree-desc-name">{node.name}</span>
            )}
            {node.description}
          </p>
        </div>
      </div>

      {kids.length > 0 && (
        <ul
          className={`tree-kids ${row ? "tree-kids--row" : "tree-kids--stack"}`}
          style={{ "--n": kids.length, "--depth": depth } as ListVars}
        >
          {kids.map((kid, i) => (
            <Branch
              key={kid.name}
              node={kid}
              depth={depth + 1}
              id={`${id}-${i}`}
              index={i}
              ctx={ctx}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

// ---- The card ------------------------------------------------------------

export default function AgentFlip({
  eyebrow,
  headline,
  switchLabel,
  companies,
}: {
  eyebrow: string;
  headline: string;
  switchLabel: string;
  companies: AgentCompany[];
}) {
  const hash = useSyncExternalStore(subscribeHash, getHash, getHashServer);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    getReduced,
    getReducedServer,
  );
  const target = Math.max(
    0,
    companies.findIndex((c) => c.id === hash),
  );

  // `shown` is the side the card currently faces. While it differs from
  // `target` the card is turning; `settled` hides the far side once it has.
  const [shown, setShown] = useState(0);
  const [settled, setSettled] = useState(true);
  const [inView, setInView] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  // Only animate turns the visitor asked for. A hash present on load (or typed
  // into the address bar) shows that side directly.
  const interacted = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Draw the lines once the card scrolls into view.
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Turn the card: show both faces for a frame, then rotate.
  useEffect(() => {
    if (target === shown) return;
    if (!interacted.current) {
      const r = requestAnimationFrame(() => setShown(target));
      return () => cancelAnimationFrame(r);
    }
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      setSettled(false);
      r2 = requestAnimationFrame(() => setShown(target));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, [target, shown]);

  // Hide the far side once the turn (or fade) has finished.
  useEffect(() => {
    if (settled) return;
    const t = window.setTimeout(
      () => setSettled(true),
      (reduced ? FADE_MS : FLIP_MS) + 60,
    );
    return () => window.clearTimeout(t);
  }, [settled, shown, reduced]);

  // Close an open description on Escape or a tap elsewhere.
  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target?.closest(".tree-node")) setOpenId(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [openId]);

  const choose = (i: number) => {
    if (i === target) return;
    interacted.current = true;
    setOpenId(null);
    writeHash(i === 0 ? null : companies[i].id);
  };

  const ctx: TreeCtx = {
    openId,
    toggle: (id) => setOpenId((cur) => (cur === id ? null : id)),
  };

  const side = (i: number) => (i === 0 ? "front" : "back");

  return (
    <>
      <Reveal as="header" className="hiw-top">
        <p className="story-eyebrow reveal" style={{ "--d": "0.05s" } as CSSProperties}>
          {eyebrow}
        </p>
        <h1 className="hiw-headline">
          <span className="tl-mask">
            <span className="tl-line" style={{ "--d": "0.12s" } as CSSProperties}>
              {headline}
            </span>
          </span>
        </h1>
        <div
          className="agent-switch reveal"
          role="group"
          aria-label={switchLabel}
          data-side={side(target)}
          style={{ "--d": "0.35s" } as CSSProperties}
        >
          {companies.map((c, i) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={i === target}
              onClick={() => choose(i)}
            >
              {c.label}
            </button>
          ))}
        </div>
        <p
          className="agent-count reveal"
          aria-live="polite"
          style={{ "--d": "0.45s" } as CSSProperties}
        >
          {agentCountLine(companies[target].tree)}
        </p>
      </Reveal>

      <div
        className="flip"
        ref={cardRef}
        data-side={side(shown)}
        data-settled={settled ? "" : undefined}
      >
        {companies.slice(0, 2).map((company, i) => (
          <section
            key={company.id}
            className={`flip-face flip-face--${side(i)}${inView && i === shown ? " is-drawn" : ""}`}
            aria-label={company.label}
            inert={i !== shown}
          >
            <ul className="tree">
              <Branch
                node={company.tree}
                depth={0}
                id={`tree-${company.id}`}
                index={0}
                ctx={ctx}
              />
            </ul>
            <p className="tree-caption">{company.caption}</p>
          </section>
        ))}
      </div>
    </>
  );
}
