import type { BlueprintLayout } from "./types";

// Hand placed positions for the My boring game app blueprint, in SVG units.
// Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// A small blueprint, kept centred and symmetric around x 500. Rows at y 70,
// 200, 330; row A uses x 300, 500, 700 and rows B and C use x 200 to 800.
//
//   A                 wordBuilder   dictionary   answers
//   B        levels   engines       phone        lazyLoad*
//   C                 opponent*     noBackend*
//
// (* level 3, drawn dashed.) The words read along row A, wrap back to the
// game engines, then go right to the phone. Everything else feeds the engines
// or the phone from the side or from underneath.
const layout: BlueprintLayout = {
  width: 1000,
  height: 400,
  nodes: {
    wordBuilder: { x: 300, y: 70 },
    dictionary: { x: 500, y: 70 },
    answers: { x: 700, y: 70 },

    levels: { x: 200, y: 200 },
    engines: { x: 400, y: 200 },
    phone: { x: 600, y: 200 },
    lazyLoad: { x: 800, y: 200 },

    opponent: { x: 400, y: 330 },
    noBackend: { x: 600, y: 330 },
  },
  routes: {
    // The wrap: down out of the answer pool, back left, down into the engines.
    "answers>engines": [
      [700, 135],
      [400, 135],
    ],
  },
};

export default layout;
