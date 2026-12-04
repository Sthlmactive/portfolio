import {
  absoluteUrl,
  agentCountLine,
  site,
  type AgentNode,
  type Build,
  type Chapter,
} from "@/content/site";

// /llms.txt: a plain markdown summary of the site for language models,
// generated from src/content/site.ts so it never drifts from the pages.
export const dynamic = "force-static";

function buildLine(build: Build): string {
  const status = (build.statusLabel ?? build.status).toLowerCase();
  const link = build.links[0] ? ` ${build.links[0].href}` : "";
  return `- ${build.name} (${build.year}, ${status}): ${build.description}${link}`;
}

// One bullet per Story chapter, in page order, with the page's own copy.
function chapterLine(ch: Chapter): string {
  const name = ch.lines.join(ch.joinLines ? "" : " ");
  const meta = [ch.index, ch.status].filter(Boolean).join(", ");
  const text = [ch.desc, ch.proof, ...(ch.links ?? []).map((l) => l.href)]
    .filter(Boolean)
    .join(" ");
  return `- ${name} (${meta}): ${text}`;
}

// One markdown bullet per node, indented by depth, every level included.
function treeLines(node: AgentNode, depth = 0): string[] {
  const role = node.role ? ` (${node.role})` : "";
  const line = `${"  ".repeat(depth)}- ${node.name}${role}: ${node.description}`;
  return [line, ...(node.children ?? []).flatMap((c) => treeLines(c, depth + 1))];
}

function render(): string {
  const { pages, howIWork: hiw } = site;

  const lines: string[] = [
    `# ${site.name}`,
    "",
    `> ${site.pages.home.description}`,
    "",
    "## Who I am",
    "",
    site.summary,
    "",
    "## Story",
    "",
    ...site.chapters.map(chapterLine),
    "",
    // One section per group, in page order (Builds, then Ventures), so every
    // build is listed exactly once.
    ...site.builds.groups.flatMap((group) => [
      `## ${group.label}`,
      "",
      ...group.builds.map(buildLine),
      "",
    ]),
    "## How I work",
    "",
    `${hiw.headline} One person runs both companies; these are the agents that do the work.`,
    "",
    ...hiw.companies.flatMap((company) => [
      `### ${company.label} (${agentCountLine(company.tree)})`,
      "",
      ...treeLines(company.tree),
      "",
      company.caption,
      "",
    ]),
    "## Recognition",
    "",
    ...site.about.recognition.map((r) => `- ${r}`),
    "",
    "## Contact",
    "",
    `- Book a meeting: ${site.links.booking}`,
    `- LinkedIn: ${site.links.linkedin}`,
    `- Instagram: ${site.links.instagram}`,
    `- Based in ${site.location.city}, ${site.location.country}`,
    "",
    "## Pages",
    "",
    ...Object.values(pages).map(
      (p) => `- [${p.title}](${absoluteUrl(p.path)}): ${p.description}`,
    ),
    `- [Sitemap](${absoluteUrl("/sitemap.xml")})`,
    "",
  ];
  return lines.join("\n");
}

export function GET() {
  return new Response(render(), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
