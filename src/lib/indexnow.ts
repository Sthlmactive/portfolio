// IndexNow lets Bing and other engines know when pages change. The key is
// public by design: engines fetch it from https://oskartang.com/<key>.txt to
// confirm the ping came from this site. This constant is the only copy:
// next.config.ts serves it at /<key>.txt (via src/app/indexnow-key), and
// .github/workflows/indexnow.yml reads it from this file.
export const INDEXNOW_KEY = "b0bfc5fc1ee2427da027122c2026a37b";
