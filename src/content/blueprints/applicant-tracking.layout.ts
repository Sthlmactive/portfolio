import type { BlueprintLayout } from "./types";

// Hand placed positions for the Applicant tracking blueprint, in SVG units.
// Every box is BOX_W x BOX_H (see types.ts) and x/y is its centre.
//
// Grid: columns at x 100, 300, 500, 700, 900 and rows at y 70, 200, 330.
//
//            c0          c1          c2          c3          c4
//   R0       roles       notify      privacy*    adminLogin*
//   R1       careers     intake      database    pipeline    emails
//   R2                   cvUpload                noAi*
//
// (* level 3, drawn dashed.) The application path is the middle row, left to
// right. The CV takes the parallel path underneath and rejoins at the
// database from below. The pipeline board gets its two engineering inputs
// from above and below.
const layout: BlueprintLayout = {
  width: 1000,
  height: 400,
  nodes: {
    roles: { x: 100, y: 70 },
    notify: { x: 300, y: 70 },
    privacy: { x: 500, y: 70 },
    adminLogin: { x: 700, y: 70 },

    careers: { x: 100, y: 200 },
    intake: { x: 300, y: 200 },
    database: { x: 500, y: 200 },
    pipeline: { x: 700, y: 200 },
    emails: { x: 900, y: 200 },

    cvUpload: { x: 300, y: 330 },
    noAi: { x: 700, y: 330 },
  },
  routes: {
    // Down out of the careers page, then right into the CV upload.
    "careers>cvUpload": [[100, 330]],
    // Right out of the CV upload, then up into the database.
    "cvUpload>database": [[500, 330]],
  },
};

export default layout;
