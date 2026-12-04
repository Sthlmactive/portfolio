// Build guard for the build blueprints (src/components/Blueprint.tsx).
//
// Runs after `next build` (npm "postbuild"), so a failure fails the build,
// locally and on Vercel. It reads the static HTML that the build rendered for
// every page, finds each blueprint from src/content/blueprints/*.json, and
// checks that:
//   0. every data file is registered in the blueprints index, linked from a
//      build in site.ts, and rendered exactly once;
//   1. every node is rendered as a box with its label, and every edge as a
//      line with an arrow head;
//   2. nothing in that markup hides them in its default state: no inline
//      style, no `hidden` attribute, and no CSS rule in the built stylesheets
//      that applies without script state and makes them invisible.
//
// Default state means: only the attributes the server rendered are present,
// and no :hover, :focus or similar is active. A rule that only applies once
// the script adds an attribute (like data-draw) is fine, since the server
// HTML is visible without it.
//
// Usage: node scripts/check-blueprints.mjs   (after next build)

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const DATA_DIR = join(ROOT, "src/content/blueprints");
const HTML_DIR = join(ROOT, ".next/server/app");
const CSS_DIR = join(ROOT, ".next/static");

const errors = [];
const fail = (msg) => errors.push(msg);

function walk(dir, ext) {
  let out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out = out.concat(walk(p, ext));
    else if (name.endsWith(ext)) out.push(p);
  }
  return out;
}

// React escapes text content like this.
const esc = (s) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");

const count = (s, re) => (s.match(re) ?? []).length;

// ---- 1. The rendered markup ------------------------------------------------

const blueprints = readdirSync(DATA_DIR)
  .filter((f) => f.endsWith(".json"))
  .map((f) => ({ file: f, data: JSON.parse(readFileSync(join(DATA_DIR, f), "utf8")) }));

if (blueprints.length === 0) fail(`no blueprint JSON files in ${relative(ROOT, DATA_DIR)}`);

const pages = walk(HTML_DIR, ".html").map((p) => ({ path: p, html: readFileSync(p, "utf8") }));

// Every data file must be registered and linked from a build entry, so a new
// blueprint cannot be forgotten (and then silently skip the checks below).
const registry = readFileSync(join(DATA_DIR, "index.ts"), "utf8");
const siteSource = readFileSync(join(ROOT, "src/content/site.ts"), "utf8");
for (const { file, data } of blueprints) {
  const base = file.replace(/\.json$/, "");
  if (!registry.includes(`"./${base}.json"`) || !registry.includes(`${data.id}: defineBlueprint(`)) {
    fail(`${file}: not registered as "${data.id}" in src/content/blueprints/index.ts`);
  }
  if (!siteSource.includes(`blueprint: "${data.id}"`)) {
    fail(`${file}: no build in src/content/site.ts has blueprint: "${data.id}"`);
  }
}

// Each blueprint is rendered exactly once across all pages.
const roots = pages.reduce((n, p) => n + count(p.html, /<div class="bp"[ >]/g), 0);
if (roots !== blueprints.length) {
  fail(`found ${roots} rendered blueprints for ${blueprints.length} data files`);
}

// Every element, class and attribute used inside the blueprints, for the CSS check.
const bpClasses = new Set();
const bpAttrs = new Set();
const pageClasses = new Set();

for (const { file, data } of blueprints) {
  const titleTag = `>${esc(data.title)} blueprint</title>`;
  const page = pages.find((p) => p.html.includes(titleTag));
  if (!page) {
    fail(`${file}: no prerendered page contains the "${data.title}" blueprint`);
    continue;
  }

  for (const m of page.html.matchAll(/class="([^"]*)"/g)) {
    m[1].split(/\s+/).forEach((c) => c && pageClasses.add(c));
  }

  // From the blueprint's root div to the end of its SVG.
  const titleAt = page.html.indexOf(titleTag);
  const start = page.html.lastIndexOf('<div class="bp"', titleAt);
  const end = page.html.indexOf("</svg>", titleAt);
  if (start < 0 || end < 0) {
    fail(`${file}: could not find the blueprint root and SVG in ${relative(ROOT, page.path)}`);
    continue;
  }
  const chunk = page.html.slice(start, end);
  const where = `${file} in ${relative(ROOT, page.path)}`;

  const nodes = count(chunk, /<g class="bp-node"/g);
  const boxes = count(chunk, /<rect class="bp-node-box"/g);
  if (nodes !== data.nodes.length || boxes !== data.nodes.length) {
    fail(`${where}: expected ${data.nodes.length} node boxes, found ${nodes} groups and ${boxes} boxes`);
  }
  for (const n of data.nodes) {
    if (!chunk.includes(`>${esc(n.label)}</text>`)) fail(`${where}: label "${n.label}" is not rendered`);
  }

  const edges = count(chunk, /<g class="bp-edge"/g);
  const lines = count(chunk, /<path d="M[^"]+"[^>]*class="bp-edge-line/g);
  const arrows = count(chunk, /<polygon points="[^"]+" class="bp-edge-arrow"/g);
  if (edges !== data.edges.length || lines !== data.edges.length || arrows !== data.edges.length) {
    fail(
      `${where}: expected ${data.edges.length} lines, found ${edges} groups, ${lines} paths, ${arrows} arrow heads`,
    );
  }

  // Inline styles and attributes that hide by default.
  for (const m of chunk.matchAll(/style="([^"]*)"/g)) {
    if (/(^|;)\s*(opacity:\s*0(\.0*)?\s*(;|$)|display:\s*none|visibility:\s*hidden)/.test(m[1])) {
      fail(`${where}: inline style hides an element: style="${m[1]}"`);
    }
  }
  // Look at attribute names only: drop quoted values first, so text that
  // merely contains the word "hidden" (a label or explanation) cannot match.
  for (const tag of chunk.match(/<[a-zA-Z][^>]*>/g) ?? []) {
    if (/\shidden(\s|=|\/?>)/.test(tag.replace(/="[^"]*"/g, '=""'))) {
      fail(`${where}: an element has the hidden attribute: ${tag.slice(0, 80)}`);
    }
  }

  for (const m of chunk.matchAll(/class="([^"]*)"/g)) {
    m[1].split(/\s+/).forEach((c) => c && bpClasses.add(c));
  }
  for (const m of chunk.matchAll(/\s([a-zA-Z][\w-]*)=/g)) bpAttrs.add(m[1].toLowerCase());
  for (const m of chunk.matchAll(/\s(data-[\w-]+)(?=[\s>])/g)) bpAttrs.add(m[1].toLowerCase());
}

// ---- 2. The built CSS --------------------------------------------------------

// Flatten a stylesheet into { selector, body } rules, descending into @media,
// @supports and @layer, skipping @keyframes and other at rules.
function parseRules(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [];
  const parse = (src) => {
    let i = 0;
    while (i < src.length) {
      const open = src.indexOf("{", i);
      if (open < 0) break;
      const semi = src.indexOf(";", i);
      if (semi >= 0 && semi < open) {
        i = semi + 1; // e.g. @import or @layer a, b;
        continue;
      }
      const prelude = src.slice(i, open).trim();
      let depth = 1;
      let j = open + 1;
      while (j < src.length && depth > 0) {
        if (src[j] === "{") depth++;
        else if (src[j] === "}") depth--;
        j++;
      }
      const body = src.slice(open + 1, j - 1);
      if (/^@(media|supports|layer|container)\b/.test(prelude)) parse(body);
      else if (!prelude.startsWith("@")) rules.push({ selector: prelude, body });
      i = j;
    }
  };
  parse(css);
  return rules;
}

// The SVG parts that must be visible, by class, and the element types inside.
const TARGET_CLASSES = new Set([
  "bp",
  "bp-stage",
  "bp-svg",
  "bp-node",
  "bp-node-box",
  "bp-node-label",
  "bp-node-sub",
  "bp-edge",
  "bp-edge-line",
  "bp-edge-line--draw",
  "bp-edge-arrow",
]);
const TARGET_TYPES = new Set(["svg", "g", "rect", "text", "path", "polygon", "*"]);
const DYNAMIC = /:(hover|focus|focus-visible|focus-within|active|checked|target|visited|empty)\b|::?(before|after|placeholder|marker|selection)/;

// Does this selector match a blueprint part in the server rendered state?
function appliesByDefault(selector) {
  // A :not() around an absent attribute matches, so drop :not() entirely.
  const sel = selector.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, "");
  if (DYNAMIC.test(sel)) return false;
  for (const m of sel.matchAll(/\[\s*([\w-]+)/g)) {
    if (!bpAttrs.has(m[1].toLowerCase())) return false;
  }
  for (const m of sel.matchAll(/\.((?:\\.|[\w-])+)/g)) {
    const c = m[1].replace(/\\/g, "");
    if (!pageClasses.has(c) && !bpClasses.has(c)) return false;
  }
  // The subject (last compound) must be one of the parts.
  const subject = sel.trim().split(/\s*[\s>+~]\s*/).pop() ?? "";
  const classes = [...subject.matchAll(/\.((?:\\.|[\w-])+)/g)].map((m) => m[1]);
  if (classes.some((c) => TARGET_CLASSES.has(c))) return true;
  if (classes.length === 0) {
    const type = (subject.match(/^([a-z*][\w-]*|\*)/i) ?? [])[1];
    if (type && TARGET_TYPES.has(type.toLowerCase())) return true;
  }
  return false;
}

function hidingDeclaration(body) {
  const decls = body.split(";").map((d) => d.trim()).filter(Boolean);
  for (const d of decls) {
    const k = d.slice(0, d.indexOf(":")).trim().toLowerCase();
    const v = d.slice(d.indexOf(":") + 1).replace(/!important/, "").trim().toLowerCase();
    if (k === "opacity" && /^0*(\.0*)?%?$/.test(v)) return d;
    if (k === "visibility" && /^(hidden|collapse)$/.test(v)) return d;
    if (k === "display" && v === "none") return d;
    if (k === "stroke-dashoffset" && !/^0(px)?$/.test(v)) return d;
    if (k === "font-size" && /^0(px|em|rem)?$/.test(v)) return d;
    if (k === "stroke" && /^(none|transparent|#0000|#00000000)$/.test(v)) return d;
  }
  return null;
}

const cssFiles = walk(CSS_DIR, ".css");
if (cssFiles.length === 0) fail(`no built CSS in ${relative(ROOT, CSS_DIR)}, run next build first`);

let sawNodeBox = false;
for (const file of cssFiles) {
  for (const { selector, body } of parseRules(readFileSync(file, "utf8"))) {
    for (const sel of selector.split(",")) {
      if (/\.bp-node-box\b/.test(sel)) sawNodeBox = true;
      if (!appliesByDefault(sel)) continue;
      const bad = hidingDeclaration(body);
      if (bad) fail(`${relative(ROOT, file)}: "${sel.trim()}" hides blueprint parts by default (${bad})`);
    }
  }
}
if (cssFiles.length && !sawNodeBox) fail("built CSS has no .bp-node-box rule, blueprint styles are missing");

// ---- Report ---------------------------------------------------------------

if (errors.length) {
  console.error(`\nBlueprint check failed:\n${errors.map((e) => `  - ${e}`).join("\n")}\n`);
  process.exit(1);
}
console.log(`Blueprint check passed for ${blueprints.length} blueprints, nothing hidden by default:`);
for (const { data } of blueprints) {
  console.log(`  ${data.title}: ${data.nodes.length} parts, ${data.edges.length} links`);
}
