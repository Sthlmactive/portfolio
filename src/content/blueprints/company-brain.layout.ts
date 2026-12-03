import type { BlueprintLayout } from "./types";

// Hand placed positions for the Company brain blueprint, in SVG units.
// Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// Grid: columns at x 100, 300, 500, 700, 900 and rows at y 70, 200, 330, 460.
//
//            c0          c1          c2          c3          c4
//   R0                                           review
//   R1       sources     gate        archive     ledger      now
//   R2                   live*       door        agents
//   R3                               cited*      newHire*
//
// (* level 3, drawn dashed.) A meeting reads like two lines of text: row R1
// left to right through the three layers, a wrap back to the one door, then
// on to every agent. The one door takes the wrap from above, live state from
// the left and cited answers from below, and hands on to the right.
const layout: BlueprintLayout = {
  width: 1000,
  height: 530,
  nodes: {
    review: { x: 700, y: 70 },

    sources: { x: 100, y: 200 },
    gate: { x: 300, y: 200 },
    archive: { x: 500, y: 200 },
    ledger: { x: 700, y: 200 },
    now: { x: 900, y: 200 },

    live: { x: 300, y: 330 },
    door: { x: 500, y: 330 },
    agents: { x: 700, y: 330 },

    cited: { x: 500, y: 460 },
    newHire: { x: 700, y: 460 },
  },
  routes: {
    // The wrap: down out of the now pages, back left, down into the one door.
    "now>door": [
      [900, 265],
      [500, 265],
    ],
  },
};

export default layout;
