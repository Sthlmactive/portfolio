import type { BlueprintLayout } from "./types";

// Hand placed positions for the Team performance blueprint, in SVG units.
// Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// A smaller blueprint, centred on x 500: columns at x 200, 400, 600, 800 and
// rows at y 70, 200, 330.
//
//            200         400           600         800
//   R0                   assistant     activity    costPrivacy*
//   R1       crm         leads         metrics     performance
//   R2                   ownSection*   overview    inviteOnly*
//
// (* level 3, drawn dashed.) A customer runs along the middle row from the
// CRM to the performance view. Each other input arrives from directly above
// or below the part it feeds, so every line is straight.
const layout: BlueprintLayout = {
  width: 1000,
  height: 400,
  nodes: {
    assistant: { x: 400, y: 70 },
    activity: { x: 600, y: 70 },
    costPrivacy: { x: 800, y: 70 },

    crm: { x: 200, y: 200 },
    leads: { x: 400, y: 200 },
    metrics: { x: 600, y: 200 },
    performance: { x: 800, y: 200 },

    ownSection: { x: 400, y: 330 },
    overview: { x: 600, y: 330 },
    inviteOnly: { x: 800, y: 330 },
  },
};

export default layout;
