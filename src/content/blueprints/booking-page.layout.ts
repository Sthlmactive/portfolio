import type { BlueprintLayout } from "./types";

// Hand placed positions for the Booking page blueprint, in SVG units.
// Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// Grid: columns at x 100, 300, 500, 700, 900 and rows at y 110, 240, 370.
//
//            c0          c1          c2          c3          c4
//   R0       calendars   slots       guest       confirm
//   R1       watchdog*   assistant*  rateLimit*  database    event
//   R2                                           reminders   manage
//
// (* level 3, drawn dashed.) The booking runs along the top row, drops into
// the database and fans out to the event, reminders and manage links. The
// top row starts lower than usual to leave room above it for the second
// calendar read, which runs over the slot engine and the guest straight into
// the confirm step. The engineering parts sit under the parts they protect.
const layout: BlueprintLayout = {
  width: 1000,
  height: 440,
  nodes: {
    calendars: { x: 100, y: 110 },
    slots: { x: 300, y: 110 },
    guest: { x: 500, y: 110 },
    confirm: { x: 700, y: 110 },

    watchdog: { x: 100, y: 240 },
    assistant: { x: 300, y: 240 },
    rateLimit: { x: 500, y: 240 },
    database: { x: 700, y: 240 },
    event: { x: 900, y: 240 },

    reminders: { x: 700, y: 370 },
    manage: { x: 900, y: 370 },
  },
  routes: {
    // Over the top of the row: calendars are read live again at confirm.
    "calendars>confirm": [
      [100, 45],
      [700, 45],
    ],
    // Two separate ports on the bottom of the database.
    "database>reminders": [[670, 305]],
    "database>manage": [
      [730, 305],
      [900, 305],
    ],
  },
};

export default layout;
