import type { BlueprintLayout } from "./types";

// Hand placed positions for the AI CEO blueprint, in SVG units.
// Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// Grid: columns at x 100, 300, 500, 700, 900 and rows at y 70, 200, 330, 460.
//
//            c0          c1          c2          c3          c4
//   R0                               playbooks   memory*
//   R1                   northStar   ceo         memo        selfReview*
//   R2       intake      firewall*   partners    growth
//   R3                   autonomy*   approvals   content
//
// (* level 3, drawn dashed.) The CEO sits in the centre: the goal comes in
// from the left, playbooks and memory from above on two ports, the board
// memo goes out to the right, and the team fans out below from three ports.
// The partner trace runs straight down the middle column. My approvals takes
// partners and intake from above on two ports, content from the right and
// the autonomy lanes from the left.
const layout: BlueprintLayout = {
  width: 1000,
  height: 530,
  nodes: {
    playbooks: { x: 500, y: 70 },
    memory: { x: 700, y: 70 },

    northStar: { x: 300, y: 200 },
    ceo: { x: 500, y: 200 },
    memo: { x: 700, y: 200 },
    selfReview: { x: 900, y: 200 },

    intake: { x: 100, y: 330 },
    firewall: { x: 300, y: 330 },
    partners: { x: 500, y: 330 },
    growth: { x: 700, y: 330 },

    autonomy: { x: 300, y: 460 },
    approvals: { x: 500, y: 460 },
    content: { x: 700, y: 460 },
  },
  // The gaps between rows sit at y 135, 265 and 395.
  routes: {
    // Two ports on top of the CEO.
    "playbooks>ceo": [[470, 135]],
    "memory>ceo": [
      [700, 135],
      [530, 135],
    ],
    // The team fans out from three ports underneath the CEO.
    "ceo>intake": [
      [450, 265],
      [100, 265],
    ],
    "ceo>growth": [
      [550, 265],
      [700, 265],
    ],
    // Two ports on top of my approvals.
    "intake>approvals": [
      [100, 395],
      [470, 395],
    ],
    "partners>approvals": [[530, 395]],
  },
};

export default layout;
