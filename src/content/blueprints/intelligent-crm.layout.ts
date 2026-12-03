import type { BlueprintLayout } from "./types";

// Hand placed positions for the Intelligent CRM blueprint, in SVG units.
// Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// Grid: columns at x 100, 300, 500, 700, 900 and rows at y 70, 200, 330.
//
//            c0          c1          c2          c3          c4
//   A        signals     market      outreach    sources
//   B        meetings    door        rules       database    board
//   C        assistant*  tools*      catchup*    research    fieldSources*
//
// (* level 3, drawn dashed.) The trace reads like two lines of text: row A
// left to right, then a wrap from Lead sources down and back to One door in,
// then row B left to right. One door in takes the main line on top, meeting
// notes on the left and the two engineering inputs side by side underneath;
// its only exit is the rule engine on the right. The database gets the rule
// engine on the left and research plus field sources underneath.
const layout: BlueprintLayout = {
  width: 1000,
  height: 400,
  nodes: {
    // Row A: from the market to a lead
    signals: { x: 100, y: 70 },
    market: { x: 300, y: 70 },
    outreach: { x: 500, y: 70 },
    sources: { x: 700, y: 70 },

    // Row B: through the one door to the board
    meetings: { x: 100, y: 200 },
    door: { x: 300, y: 200 },
    rules: { x: 500, y: 200 },
    database: { x: 700, y: 200 },
    board: { x: 900, y: 200 },

    // Row C: what feeds the door and the database from below
    assistant: { x: 100, y: 330 },
    tools: { x: 300, y: 330 },
    catchup: { x: 500, y: 330 },
    research: { x: 700, y: 330 },
    fieldSources: { x: 900, y: 330 },
  },
  // Bend points, keyed "from>to". Ends attach to the box side facing the
  // first and last point. The gaps between rows sit at y 135 and y 265.
  routes: {
    // The wrap: down out of Lead sources, back left, down into the door.
    "sources>door": [
      [700, 135],
      [300, 135],
    ],
    // Two separate ports on the bottom of the door.
    "tools>door": [[270, 265]],
    "catchup>door": [
      [500, 265],
      [330, 265],
    ],
    // Two separate ports on the bottom of the database.
    "research>database": [[670, 265]],
    "fieldSources>database": [
      [900, 265],
      [730, 265],
    ],
  },
};

export default layout;
