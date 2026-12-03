import type { BlueprintLayout } from "./types";

// Hand placed positions for the AI headquarters blueprint, in SVG units.
// Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// Grid: columns at x 100, 300, 500, 700, 900 and rows at y 70, 200, 330, 460.
//
//            c0          c1          c2          c3          c4
//   R0                   brain       keys*
//   R1       systems     input       agents      briefs      goals
//   R2                   learning*   readOnly*               hq
//   R3                                                       me
//
// (* level 3, drawn dashed.) The week runs along the middle row to the goals
// agent, then down the right column to headquarters and my decisions. Briefs
// also go straight to headquarters, down and across underneath the goals
// agent. The AI agents box has five lines and only four sides, so its two
// lower guards share the bottom through separate ports.
const layout: BlueprintLayout = {
  width: 1000,
  height: 530,
  nodes: {
    brain: { x: 300, y: 70 },
    keys: { x: 500, y: 70 },

    systems: { x: 100, y: 200 },
    input: { x: 300, y: 200 },
    agents: { x: 500, y: 200 },
    briefs: { x: 700, y: 200 },
    goals: { x: 900, y: 200 },

    learning: { x: 300, y: 330 },
    readOnly: { x: 500, y: 330 },
    hq: { x: 900, y: 330 },

    me: { x: 900, y: 460 },
  },
  routes: {
    // Down out of the briefs, then right into headquarters.
    "briefs>hq": [[700, 330]],
    // Two separate ports on the bottom of the AI agents.
    "learning>agents": [
      [300, 265],
      [470, 265],
    ],
    "readOnly>agents": [[530, 265]],
  },
};

export default layout;
