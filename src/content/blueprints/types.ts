// Shared shape for build blueprints. One JSON data file plus one layout file
// per build, registered in ./index.ts. defineBlueprint() checks the pair at
// build time, so a missing position or a line through a box fails `next build`
// instead of shipping a broken diagram.

/** Every node box has the same size, in SVG units. x/y in a layout is the centre. */
export const BOX_W = 160;
export const BOX_H = 52;

/** Longest label and sub line (in characters) that fit a box in the mono font. */
const MAX_LABEL = 17;
const MAX_SUB = 20;

export type BlueprintNode = {
  id: string;
  label: string;
  sub: string;
  /** 2 = the core system (solid outline), 3 = engineering extras (dashed). */
  level: number;
  why: string;
};

/** Level 3 edges are drawn dashed, like level 3 nodes. */
export type BlueprintEdge = { from: string; to: string; level: number };

export type BlueprintTraceStep = {
  node: string;
  /** The node the highlighted incoming edge comes from, or null for the first step. */
  edgeFrom: string | null;
  caption: string;
};

/** Exactly the shape of a blueprint JSON file. */
export type BlueprintData = {
  id: string;
  title: string;
  summary: string;
  /** Shown under the diagram whenever no trace is running. */
  caption: string;
  nodes: BlueprintNode[];
  edges: BlueprintEdge[];
  trace?: { title: string; steps: BlueprintTraceStep[] };
};

export type Point = [number, number];

export type BlueprintLayout = {
  /** SVG viewBox size. */
  width: number;
  height: number;
  /** Centre of each node box, keyed by node id. Every node needs one. */
  nodes: Record<string, { x: number; y: number }>;
  /**
   * Bend points for edges that are not a straight line between two aligned
   * boxes, keyed "from>to". Every segment must be horizontal or vertical. The
   * two ends attach to the box side that faces the first and last point.
   */
  routes?: Record<string, Point[]>;
};

export type ResolvedEdge = BlueprintEdge & {
  key: string;
  /** SVG path for the line, stopping where the arrow head starts. */
  d: string;
  /** SVG polygon points for the arrow head. */
  arrow: string;
};

export type Blueprint = BlueprintData & {
  layout: BlueprintLayout;
  resolvedEdges: ResolvedEdge[];
};

export const edgeKey = (from: string, to: string) => `${from}>${to}`;

const ARROW_LEN = 7;
const ARROW_HALF = 3.5;

type Box = { l: number; r: number; t: number; b: number; x: number; y: number };

function box(c: { x: number; y: number }): Box {
  return {
    x: c.x,
    y: c.y,
    l: c.x - BOX_W / 2,
    r: c.x + BOX_W / 2,
    t: c.y - BOX_H / 2,
    b: c.y + BOX_H / 2,
  };
}

// Where a line leaves (or enters) a box when heading toward `p`.
function anchor(bx: Box, [px, py]: Point): Point {
  if (px >= bx.l && px <= bx.r) return [px, py < bx.y ? bx.t : bx.b];
  if (py >= bx.t && py <= bx.b) return [px < bx.x ? bx.l : bx.r, py];
  return [bx.x, py < bx.y ? bx.t : bx.b];
}

// True if an axis aligned segment passes through the inside of a box.
function crosses(a: Point, b: Point, bx: Box): boolean {
  if (a[1] === b[1]) {
    const y = a[1];
    return (
      y > bx.t && y < bx.b && Math.max(a[0], b[0]) > bx.l && Math.min(a[0], b[0]) < bx.r
    );
  }
  const x = a[0];
  return (
    x > bx.l && x < bx.r && Math.max(a[1], b[1]) > bx.t && Math.min(a[1], b[1]) < bx.b
  );
}

export function defineBlueprint(
  data: BlueprintData,
  layout: BlueprintLayout,
): Blueprint {
  const fail = (msg: string): never => {
    throw new Error(`Blueprint "${data.id}": ${msg}`);
  };

  const byId = new Map(data.nodes.map((n) => [n.id, n]));
  for (const n of data.nodes) {
    if (![2, 3].includes(n.level)) fail(`node ${n.id} has level ${n.level}, use 2 or 3`);
    if (!layout.nodes[n.id]) fail(`node ${n.id} has no position in the layout`);
    if (n.label.length > MAX_LABEL) fail(`node ${n.id} label is over ${MAX_LABEL} characters`);
    if (n.sub.length > MAX_SUB) fail(`node ${n.id} sub line is over ${MAX_SUB} characters`);
  }
  if (!data.caption) fail("caption is missing");

  const edgeKeys = new Set(data.edges.map((e) => edgeKey(e.from, e.to)));
  for (const key of Object.keys(layout.routes ?? {})) {
    if (!edgeKeys.has(key)) fail(`route ${key} does not match an edge`);
  }

  const resolvedEdges = data.edges.map((edge): ResolvedEdge => {
    const key = edgeKey(edge.from, edge.to);
    if (![2, 3].includes(edge.level)) fail(`edge ${key} has level ${edge.level}, use 2 or 3`);
    const from = byId.get(edge.from) ?? fail(`edge ${key}: unknown node ${edge.from}`);
    const to = byId.get(edge.to) ?? fail(`edge ${key}: unknown node ${edge.to}`);
    const a = box(layout.nodes[from.id]);
    const b = box(layout.nodes[to.id]);
    const via = layout.routes?.[key] ?? [];

    const pts: Point[] = [
      anchor(a, via[0] ?? [b.x, b.y]),
      ...via,
      anchor(b, via[via.length - 1] ?? [a.x, a.y]),
    ];

    // Right angles only, and never through a box.
    const boxes = data.nodes.map((n) => box(layout.nodes[n.id]));
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1];
      const q = pts[i];
      if (p[0] !== q[0] && p[1] !== q[1]) {
        fail(`edge ${key} has a diagonal segment, add a route in the layout`);
      }
      if (boxes.some((bx) => crosses(p, q, bx))) {
        fail(`edge ${key} passes through a box, adjust its route`);
      }
    }

    // Stop the line where the arrow head begins.
    const tip = pts[pts.length - 1];
    const prev = pts[pts.length - 2];
    const len = Math.hypot(tip[0] - prev[0], tip[1] - prev[1]) || 1;
    const dx = (tip[0] - prev[0]) / len;
    const dy = (tip[1] - prev[1]) / len;
    const base: Point = [tip[0] - dx * ARROW_LEN, tip[1] - dy * ARROW_LEN];
    const line = [...pts.slice(0, -1), base];

    const d = line
      .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`)
      .join(" ");
    const arrow = [
      tip,
      [base[0] - dy * ARROW_HALF, base[1] + dx * ARROW_HALF],
      [base[0] + dy * ARROW_HALF, base[1] - dx * ARROW_HALF],
    ]
      .map(([x, y]) => `${x},${y}`)
      .join(" ");

    return { ...edge, key, d, arrow };
  });

  for (const step of data.trace?.steps ?? []) {
    if (!byId.has(step.node)) fail(`trace step uses unknown node ${step.node}`);
    if (step.edgeFrom && !edgeKeys.has(edgeKey(step.edgeFrom, step.node))) {
      fail(`trace step has no edge ${edgeKey(step.edgeFrom, step.node)}`);
    }
  }

  return { ...data, layout, resolvedEdges };
}
