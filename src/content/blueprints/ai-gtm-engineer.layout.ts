import type { BlueprintLayout } from "./types";

// Hand placed positions for the AI GTM engineer blueprint, in SVG units.
// Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// Grid: columns at x 100, 300, 500, 700, 900 and rows at y 70, 200, 330.
//
//            c0          c1          c2          c3          c4
//   R0       noGuessing*             costGuard*  neverTwice* playbook*
//   R1       scan        market      pick        person      writer
//   R2       review      funnel      weekly      paper
//
// (* level 3, drawn dashed.) The company reads like two lines of text: row R1
// left to right to the email writer, a wrap back to my review, then row R2
// left to right to the weekly paper. The guards sit in the top row; the right
// person takes its two guards on two ports on top.
const layout: BlueprintLayout = {
  width: 1000,
  height: 400,
  nodes: {
    noGuessing: { x: 100, y: 70 },
    costGuard: { x: 500, y: 70 },
    neverTwice: { x: 700, y: 70 },
    playbook: { x: 900, y: 70 },

    scan: { x: 100, y: 200 },
    market: { x: 300, y: 200 },
    pick: { x: 500, y: 200 },
    person: { x: 700, y: 200 },
    writer: { x: 900, y: 200 },

    review: { x: 100, y: 330 },
    funnel: { x: 300, y: 330 },
    weekly: { x: 500, y: 330 },
    paper: { x: 700, y: 330 },
  },
  routes: {
    // The wrap: down out of the email writer, back left, down into my review.
    "writer>review": [
      [900, 265],
      [100, 265],
    ],
    // Two separate ports on top of the right person.
    "neverTwice>person": [[730, 135]],
    "costGuard>person": [
      [540, 135],
      [670, 135],
    ],
  },
};

export default layout;
