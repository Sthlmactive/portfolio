import type { BlueprintLayout } from "./types";

// Hand placed positions for the Viral reel engine blueprint, in SVG units.
// Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// Grid: columns at x 100, 300, 500, 700, 900 and rows at y 70, 200, 330, 460.
//
//            c0          c1          c2           c3          c4
//   T        finder                  viewerTest*
//   R0       analysis    voice       render       approval    checks*
//   R1       recipe      script      twoMachines* calendar    copyGuard*
//   R2                   evolution   capture      instagram
//
// (* level 3, drawn dashed.) The lead in runs down the left column into the
// script writer. From there the production loop is a ring, clockwise: up to
// the voice, along the top to approval, down to Instagram, back along the
// bottom to the evolution engine, and up into the script writer again. The
// return line is the ring's left side, so it never crosses a box. The render
// engine sits mid side so its two engineering inputs arrive from above and
// from the middle of the ring.
const layout: BlueprintLayout = {
  width: 1000,
  height: 530,
  nodes: {
    // Lead in
    finder: { x: 100, y: 70 },
    analysis: { x: 100, y: 200 },
    recipe: { x: 100, y: 330 },

    // The production loop
    script: { x: 300, y: 330 },
    voice: { x: 300, y: 200 },
    render: { x: 500, y: 200 },
    approval: { x: 700, y: 200 },
    calendar: { x: 700, y: 330 },
    instagram: { x: 700, y: 460 },
    capture: { x: 500, y: 460 },
    evolution: { x: 300, y: 460 },

    // Level 3 around the parts they feed
    viewerTest: { x: 500, y: 70 },
    twoMachines: { x: 500, y: 330 },
    checks: { x: 900, y: 200 },
    copyGuard: { x: 900, y: 330 },
  },
};

export default layout;
