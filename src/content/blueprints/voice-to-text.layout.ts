import type { BlueprintLayout } from "./types";

// Hand placed positions for The voice to text AI blueprint, in SVG units.
// Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// A small blueprint, so it uses only the middle three columns and stays
// centred in the frame. Columns at x 300, 500, 700, rows at y 70, 200, 330.
//
//            c1            c2          c3
//   A        hotkey        recorder    transcriber
//   B        dictionary    cleanup     insert
//   C        neverAnswers* timeLimit*  fallback*
//
// (* level 3, drawn dashed.) The sentence reads like two lines of text: row A
// left to right, a wrap back to the dictionary, then row B left to right. The
// AI cleanup takes its two guards on two ports underneath.
const layout: BlueprintLayout = {
  width: 1000,
  height: 400,
  nodes: {
    hotkey: { x: 300, y: 70 },
    recorder: { x: 500, y: 70 },
    transcriber: { x: 700, y: 70 },

    dictionary: { x: 300, y: 200 },
    cleanup: { x: 500, y: 200 },
    insert: { x: 700, y: 200 },

    neverAnswers: { x: 300, y: 330 },
    timeLimit: { x: 500, y: 330 },
    fallback: { x: 700, y: 330 },
  },
  routes: {
    // The wrap: down out of speech to text, back left, down into the dictionary.
    "transcriber>dictionary": [
      [700, 135],
      [300, 135],
    ],
    // Two separate ports on the bottom of the AI cleanup.
    "neverAnswers>cleanup": [
      [300, 265],
      [470, 265],
    ],
    "timeLimit>cleanup": [[530, 265]],
  },
};

export default layout;
