import type { BlueprintLayout } from "./types";

// Hand placed positions for the SME sales CRM blueprint, in SVG units.
// Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// Grid: columns at x 100, 300, 500, 700, 900 and rows at y 70, 200, 330, 460.
//
//            c0          c1          c2          c3          c4
//   R0       leadList    untouched   cadence     outcome     renewal
//   R1                               touches
//   R2                   inviteOnly* database
//   R3                   undo*       board       keyboard*
//
// (* level 3, drawn dashed.) A lead's journey runs along the top row, left to
// right. Every touch drops out of the cadence and down the middle column to
// the database and the live board, with the engineering parts either side.
const layout: BlueprintLayout = {
  width: 1000,
  height: 530,
  nodes: {
    leadList: { x: 100, y: 70 },
    untouched: { x: 300, y: 70 },
    cadence: { x: 500, y: 70 },
    outcome: { x: 700, y: 70 },
    renewal: { x: 900, y: 70 },

    touches: { x: 500, y: 200 },

    inviteOnly: { x: 300, y: 330 },
    database: { x: 500, y: 330 },

    undo: { x: 300, y: 460 },
    board: { x: 500, y: 460 },
    keyboard: { x: 700, y: 460 },
  },
};

export default layout;
