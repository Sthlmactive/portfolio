import type { BlueprintLayout } from "./types";

// Hand placed positions for the Content research engine blueprint, in SVG
// units. Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// A small blueprint, so it uses only the middle three columns and stays
// centred in the frame. Columns at x 300, 500, 700, rows at y 70, 200, 330.
//
//            c1            c2          c3
//   A        profile       collector   filter
//   B        analysis      database    scripts
//   C        outputCheck*  costs*
//
// (* level 3, drawn dashed.) The run reads like two lines of text: row A left
// to right, a wrap back to the AI analysis, then row B left to right. Each
// engineering part sits right under the part it guards.
const layout: BlueprintLayout = {
  width: 1000,
  height: 400,
  nodes: {
    profile: { x: 300, y: 70 },
    collector: { x: 500, y: 70 },
    filter: { x: 700, y: 70 },

    analysis: { x: 300, y: 200 },
    database: { x: 500, y: 200 },
    scripts: { x: 700, y: 200 },

    outputCheck: { x: 300, y: 330 },
    costs: { x: 500, y: 330 },
  },
  routes: {
    // The wrap: down out of the filter, back left, down into the analysis.
    "filter>analysis": [
      [700, 135],
      [300, 135],
    ],
  },
};

export default layout;
