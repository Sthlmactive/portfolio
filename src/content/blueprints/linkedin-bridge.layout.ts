import type { BlueprintLayout } from "./types";

// Hand placed positions for the LinkedIn to CRM bridge blueprint, in SVG
// units. Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// Grid: columns at x 100, 300, 500, 700, 900 and rows at y 70, 200, 350.
//
//            c0          c1          c2          c3              c4
//   R0                                           trackFrom*
//   R1       pages       extension   identity    events          crm
//   R2       lockedHub*  hub                     confirmedOnly*
//
// (* level 3, drawn dashed.) A reply runs along the middle row from the page
// to the CRM. The hub is a side branch that drops out of the extension; its
// row sits a little lower than the usual spacing so it reads as set apart
// from the main line. The two event guards sit above and below the events.
const layout: BlueprintLayout = {
  width: 1000,
  height: 420,
  nodes: {
    trackFrom: { x: 700, y: 70 },

    pages: { x: 100, y: 200 },
    extension: { x: 300, y: 200 },
    identity: { x: 500, y: 200 },
    events: { x: 700, y: 200 },
    crm: { x: 900, y: 200 },

    lockedHub: { x: 100, y: 350 },
    hub: { x: 300, y: 350 },
    confirmedOnly: { x: 700, y: 350 },
  },
};

export default layout;
