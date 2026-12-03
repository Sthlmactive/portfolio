import type { BlueprintLayout } from "./types";

// Hand placed positions for the Intelligent inbox blueprint, in SVG units.
// Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// Grid: columns at x 100, 300, 500, 700, 900 and rows at y 70, 190, 310, 430.
//
//            c0          c1          c2          c3          c4
//   R1                               labeler     voice*
//   R2       mailboxes   sync        database    inbox       crm
//   R3                   queue       followups
//   R4       dupGuard*   sendChecks* research*
//
// (* level 3, drawn dashed.) The empty cell under mailboxes is the corridor
// for the queue to mailboxes edge.
const layout: BlueprintLayout = {
  width: 1000,
  height: 500,
  nodes: {
    // Level 2 system
    labeler: { x: 500, y: 70 },
    mailboxes: { x: 100, y: 190 },
    sync: { x: 300, y: 190 },
    database: { x: 500, y: 190 },
    inbox: { x: 700, y: 190 },
    crm: { x: 900, y: 190 },
    queue: { x: 300, y: 310 },
    followups: { x: 500, y: 310 },

    // Level 3 engineering, placed around the level 2 boxes they feed
    voice: { x: 700, y: 70 },
    dupGuard: { x: 100, y: 430 },
    sendChecks: { x: 300, y: 430 },
    research: { x: 500, y: 430 },
  },
  // Bend points for edges that are not a straight line between two aligned
  // boxes. Ends attach to whichever box side faces the first / last point.
  routes: {
    // Up out of sync, then right into the side of the labeler.
    "sync>labeler": [[300, 70]],
    // Left out of the queue, along the empty corridor, up into mailboxes.
    "queue>mailboxes": [[100, 310]],
    // Two separate ports on the bottom of the queue so the lines never touch.
    "sendChecks>queue": [[270, 370]],
    "research>queue": [
      [500, 370],
      [330, 370],
    ],
  },
};

export default layout;
