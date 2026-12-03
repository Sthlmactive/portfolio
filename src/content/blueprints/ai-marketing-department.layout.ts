import type { BlueprintLayout } from "./types";

// Hand placed positions for the AI marketing department blueprint, in SVG
// units. Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// Grid: columns at x 100, 300, 500, 700, 900 and rows at y 70, 200, 330.
//
//            c0               c1          c2          c3          c4
//   R0       oneNumber*       plan        search      blog
//   R1       aiVisibility     weekly      forecasts   brief       approval
//   R2       allowedSources*  leads       evidence*
//
// (* level 3, drawn dashed.) The campaign runs along the middle row. The
// weekly run has six lines (five in, one out) and four sides, so its right
// side is the way out, the AI check arrives from the left, the plan and
// search data share the top through two ports, and lead data and allowed
// sources share the bottom the same way.
const layout: BlueprintLayout = {
  width: 1000,
  height: 400,
  nodes: {
    oneNumber: { x: 100, y: 70 },
    plan: { x: 300, y: 70 },
    search: { x: 500, y: 70 },
    blog: { x: 700, y: 70 },

    aiVisibility: { x: 100, y: 200 },
    weekly: { x: 300, y: 200 },
    forecasts: { x: 500, y: 200 },
    brief: { x: 700, y: 200 },
    approval: { x: 900, y: 200 },

    allowedSources: { x: 100, y: 330 },
    leads: { x: 300, y: 330 },
    evidence: { x: 500, y: 330 },
  },
  routes: {
    // Two separate ports on top of the weekly run.
    "plan>weekly": [[270, 135]],
    "search>weekly": [
      [440, 135],
      [330, 135],
    ],
    // Two separate ports on the bottom of the weekly run.
    "leads>weekly": [[330, 265]],
    "allowedSources>weekly": [
      [100, 265],
      [270, 265],
    ],
  },
};

export default layout;
