// ---------------------------------------------------------------------------
// All site copy lives here. Components, llms.txt, structured data, the sitemap
// and the share images read from this file, so an update is one file change.
//
// Copy rules for every visible string (see README):
//   no em dashes, no hyphens used as connectors, no underscores;
//   never "deals" or "affiliate";
//   no traction figures, the only figure allowed is "over 10M SEK in sales
//   generated";
//   never name the sales employer; never call BackingNordics free, supplier
//   funded, or say it has signed supplier partners; never "courses" for Cohortz.
// ---------------------------------------------------------------------------

import type { BlueprintId } from "@/content/blueprints";

export type SiteLink = { label: string; href: string };

export type Chapter = {
  index: string;
  lines: string[];
  /**
   * The lines spell one name split across lines (BackingNordics): no space
   * goes between them, so the heading text reads as the single name. Write the
   * lines in normal casing; CSS uppercases them.
   */
  joinLines?: boolean;
  desc: string;
  /** Optional proof line, rendered under the description. */
  proof?: string;
  /** Optional status line; leave out to show none. */
  status?: string;
  year: string;
  links?: SiteLink[];
  /** Shows the "See all builds" link under the chapter. */
  buildsCta?: boolean;
};

export type BuildStatus = "LIVE" | "BUILDING" | "ARCHIVED";

export type Build = {
  name: string;
  /** Short one liner, always visible at rest. */
  teaser: string;
  /** Longer line, revealed on hover (desktop) or tap (touch). */
  description: string;
  /**
   * Objective, third person version of `description` for structured data only,
   * when the visible copy is written in the first person. Never shown.
   */
  jsonLdDescription?: string;
  /** Tags, display is capped to the first 4. */
  stack: string[];
  year: string;
  status: BuildStatus;
  /** Optional visible label, color and dot still come from `status`. */
  statusLabel?: string;
  links: SiteLink[];
  /** "private" shows a muted, non clickable PRIVATE label. */
  repo?: "public" | "private";
  /** System design blueprint shown under the description, from src/content/blueprints. */
  blueprint?: BlueprintId;
};

export type BuildGroup = { label: string; builds: Build[] };

export type Book = {
  title: string;
  /** As shown on the page, may be shortened ("Willink & Babin"). */
  author: string;
  desc: string;
  /** Full author names for structured data, when `author` is shortened. */
  authors?: string[];
};

export type PageMeta = {
  path: string;
  title: string;
  description: string;
  /** Large line on the share image. */
  ogHeadline: string;
};

/** One node in an agent family tree. Any depth works. */
export type AgentNode = {
  name: string;
  /** Short title shown under the name, e.g. "Head of outbound". */
  role?: string;
  /** One line description, shown on hover, focus or tap. */
  description: string;
  children?: AgentNode[];
};

export type AgentCompany = {
  /** Also the URL hash that opens this side, e.g. #sthlmactive. */
  id: string;
  label: string;
  tree: AgentNode;
  caption: string;
};

const BOOKING_URL = "https://book.oskartang.com";

/** Sthlmactive today, shared by its Story chapter and its Ventures entry. */
const STHLMACTIVE_NOW = {
  desc: "An experiment: the first professional network and education platform run entirely by AI.",
  proof: "Preparing the world for AGI.",
};

/** Types a list against its declared item type (full checking, no literal unions). */
const list = <T,>(items: T[]): T[] => items;

export const site = {
  url: "https://oskartang.com",
  name: "Oskar Tang",
  jobTitle: "Founder",
  location: { city: "Stockholm", country: "Sweden", countryCode: "SE" },

  /** Factual third person summary, used by llms.txt. */
  summary:
    "Oskar Tang is a 21 year old founder in Stockholm, Sweden. He started building at 17 (websites, automations, and his own versions of the software companies kept trying to sell him), generated over 10M SEK in sales, and founded Sthlmactive at 20. He now builds BackingNordics, an AI procurement department for European SMEs, and runs it as a one person enterprise: AI agents handle outbound, inbound, knowledge and goals, and he makes the calls.",

  knowsAbout: [
    "AI agents",
    "Agentic systems",
    "One person enterprises",
    "Procurement",
    "Go to market",
    "Sales",
    "Building with AI",
  ],

  links: {
    booking: BOOKING_URL,
    instagram: "https://www.instagram.com/tang.oskar/",
    linkedin: "https://www.linkedin.com/in/oskar-tang-662743273",
  },

  organizations: [
    { name: "BackingNordics", url: "https://backingnordics.com" },
    { name: "Sthlmactive", url: "https://sthlmactive.com" },
    { name: "Cohortz", url: "https://www.cohortz.dev" },
  ],

  nav: [
    { label: "Story", href: "/story" },
    { label: "Builds", href: "/builds" },
    { label: "How I work", href: "/how-i-work" },
    { label: "About", href: "/story#about" },
    { label: "Books", href: "/books" },
    { label: "Contact", href: BOOKING_URL, external: true },
  ] as { label: string; href: string; external?: boolean }[],

  loader: { line: "Oskar Tang", foot: "Portfolio · 2026" },

  /**
   * Home page intro: two big lines above the row of agent cards, a small
   * byline below it.
   * Each card shows only its role, never the agent's name. The heads are
   * exported from the boardroom app into public/agents.
   */
  orbit: {
    above: ["One person", "Enterprise"],
    byline: "By Oskar Tang",
    agents: [
      { role: "Agent · Outbound", head: "/agents/outbound.svg" },
      { role: "Agent · Inbound", head: "/agents/inbound.svg" },
      { role: "Agent · Pricing", head: "/agents/pricing.svg" },
      { role: "Agent · Knowledge", head: "/agents/knowledge.svg" },
      { role: "Agent · Goals", head: "/agents/goals.svg" },
    ],
  },

  island: { status: "Available · Stockholm", cta: "Let's talk" },

  hero: {
    kicker: "Founder · Stockholm · 21",
    headline: "On my way to enabling one person enterprises.",
    sub: "Designing the agentic systems that let one person run an entire enterprise.",
    placeholder: "your@email.com",
    button: "Follow along",
    success: "You're in.",
    error: "Something went wrong. Try again.",
    /** Quiet text link under the form, home page only. */
    buildsLink: { label: "See the builds", href: "/builds" },
  },

  pages: {
    home: {
      path: "/",
      title: "Oskar Tang · Founder building one person enterprises",
      description:
        "On my way to enabling one person enterprises. Designing the agentic systems that let one person run an entire enterprise.",
      ogHeadline: "On my way to enabling one person enterprises.",
    },
    story: {
      path: "/story",
      title: "Story · Oskar Tang",
      description:
        "How Oskar Tang went from freelancing at 17 to over 10M SEK in sales, founding Sthlmactive at 20 and building BackingNordics in Stockholm.",
      ogHeadline: "Freelanced. Sold. Built. Now scaling.",
    },
    builds: {
      path: "/builds",
      title: "Builds · Oskar Tang",
      description:
        "The systems I have built so one person can run an entire enterprise.",
      ogHeadline: "Builds",
    },
    howIWork: {
      path: "/how-i-work",
      title: "How I work · Oskar Tang",
      description:
        "The family tree of AI agents behind BackingNordics and Sthlmactive, run by one person.",
      ogHeadline: "One person. An entire enterprise.",
    },
    books: {
      path: "/books",
      title: "Books · Oskar Tang",
      description:
        "The books that shaped how Oskar Tang thinks about building companies, selling, money and leading, from Zero to One to Thinking in Systems.",
      ogHeadline: "Books",
    },
  } satisfies Record<string, PageMeta>,

  story: {
    eyebrow: "The story so far",
    headline: ["Freelanced.", "Sold.", "Built.", "Now scaling."],
    scroll: "Scroll",
    buildsCta: "See all builds",
    closer: "Creating momentum to scale.",
  },

  // Newest first.
  chapters: list<Chapter>([
    {
      index: "01 · 2026 → now",
      lines: ["Backing", "Nordics"],
      joinLines: true,
      desc: "An AI procurement department for European SMEs. Making enterprise advantages available without being an enterprise.",
      status: "Live in production",
      year: "2026",
      links: [
        { label: "backingnordics.com", href: "https://backingnordics.com" },
        {
          label: "Book a meeting",
          href: "https://book.oskartang.com/get-to-know-backingnordics",
        },
      ],
    },
    {
      index: "02 · 2026 → now",
      lines: ["Sthlmactive"],
      desc: STHLMACTIVE_NOW.desc,
      proof: STHLMACTIVE_NOW.proof,
      status: "Live",
      year: "2026",
      links: [
        { label: "www.sthlmactive.com", href: "https://www.sthlmactive.com" },
      ],
    },
    {
      index: "03 · 2024",
      lines: ["Sthlmactive V1"],
      desc: "Creating buying power for SMEs on software, so even small companies get the best tools at a better price.",
      proof: "Founded at 20. Covered by Dagens Industri.",
      year: "2024",
    },
    {
      index: "04 · 2024",
      lines: ["SALES"],
      desc: "B2B and B2C sales. Where I learned how to close, and how much companies overpay along the way.",
      proof:
        "Over 10M SEK in sales generated. Youngest person to win Best Salesperson of the Year, at 19.",
      status: "B2B · B2C",
      year: "2024",
    },
    {
      index: "05 · Since 2023",
      lines: ["FREELANCE"],
      desc: "Where it all started. Building since 17: websites, automations, whatever needed building.",
      status: "Self taught",
      year: "2023",
      buildsCta: true,
    },
  ]),

  about: {
    eyebrow: "About",
    headline: ["Building,", "from Stockholm."],
    paragraphs: [
      "I'm 21. I started building at 17: websites, automations, and my own versions of YC startups. After high school I took a corporate sales job to learn how to actually sell the software I was building. By 20 I had generated over 10M SEK in sales.",
      "That same year I founded Sthlmactive. I kept seeing SMEs pay different prices for the same software, and lose every negotiation because they had no leverage. So the first version of Sthlmactive brought together hundreds of Swedish SMEs and used the group's combined buying power to negotiate better prices for all of them.",
      "The more companies I worked with, the more I saw a bigger problem. Even midsized companies with 100+ employees had no structure around pricing and procurement. That went for new purchases and for everything they were already paying for. They had no clear systems, because there was never budget for a procurement team. That's why I started BackingNordics. It gives midsized companies an AI procurement hire, so they get a procurement team without paying for one.",
      "Helping companies find and buy the right software taught me how software gets built, one feature at a time. I started reverse engineering products and adding an agent layer on top of them. The more I built, the clearer it became that software could be run by AI agents and deliver the outcome with minimal human work. That's how I run BackingNordics today. AI agents handle outbound, inbound, knowledge and goals, and I make the calls. In my extra time I'm building Sthlmactive v2, an experiment in agent systems that let one person run a whole enterprise.",
    ],
    stackLabel: "Stack for building",
    stack: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Zapier",
      "Apify",
      "Sentry",
      "Supabase",
      "Vercel",
      "Next.js",
      "Make",
      "Loops",
      "Seedance",
      "Wispr Flow",
      "Claude",
      "ElevenLabs",
      "Canva",
      "Remotion",
      "Neon",
      "Apollo",
      "Granola",
      "Resend",
      "Stripe",
      "GLM",
      "and more",
    ],
    recognitionLabel: "Recognition",
    recognition: [
      "Top 5, global finance hackathon tour on CFO problems",
      "Top 30, BLING competition for innovative ideas in Sweden",
      "Top 10, Connect Sverige pitch competition",
      "Alpha at Web Summit Lisbon 2026",
      "Sthlmactive covered by Dagens Industri",
      "Best Salesperson of the Year at 19, top ranked on CSAT and conversion rate",
      "Closed over 10M SEK in sales at the age of 20",
    ],
    connectLabel: "Connect",
    meta: "Stockholm · Founder",
  },

  builds: {
    eyebrow: "Selected work",
    title: "Builds",
    sub: "The systems I have built so one person can run an entire enterprise. Shipped and in progress.",
    groups: list<BuildGroup>([
      {
        label: "Builds",
        builds: [
          {
            name: "AI native inbox",
            teaser: "Sorts the email so I only see what needs me.",
            description:
              "My own email app across three mailboxes. It surfaces what needs attention, labels every reply, tracks every outreach conversation and follow up, and sends warm leads to the CRM with one click.",
            stack: [],
            year: "2026",
            status: "LIVE",
            statusLabel: "LIVE / INTERNAL USE",
            links: [],
            blueprint: "intelligentInbox",
          },
          {
            name: "AI native CRM",
            teaser: "Every lead, every company, and what happens next.",
            description:
              "Our own agentic CRM. It holds the whole market we sell to with a live status for every company, researches new leads by itself and pulls in meeting notes automatically, so the next step is always clear.",
            stack: [],
            year: "2026",
            status: "LIVE",
            statusLabel: "LIVE / INTERNAL USE",
            links: [],
            blueprint: "intelligentCrm",
          },
          {
            name: "Agentic content and social growth",
            teaser: "Finds viral reels and remakes them as our own.",
            description:
              "It finds reels that went far beyond their creator's normal reach, then remakes them cut for cut with our own script, character, voice and music, across several Instagram accounts. It learns from what performs and builds the next reels from the winners.",
            stack: [],
            year: "2026",
            status: "LIVE",
            statusLabel: "LIVE / INTERNAL USE",
            links: [],
            blueprint: "viralReelEngine",
          },
          {
            name: "Content research engine",
            teaser: "Kill the search for viral content.",
            description:
              "A content research engine for creators. You describe your niche, your location, and the brand you are building. The AI then finds creators like you, scans the last 90 days of their output, and returns a ranked list of what actually went viral. Instead of scrolling for hours looking for inspiration, you get proven formats you can rebuild for your own audience.",
            stack: [],
            year: "2025",
            status: "LIVE",
            statusLabel: "LIVE / INTERNAL USE",
            links: [],
            blueprint: "contentResearch",
          },
          {
            name: "My boring game app",
            teaser: "Seven games, two languages, shipped.",
            description:
              "Didn't know what to do when I was bored, and there are no games on airplanes. So I put all the classic brain games in one boring app. Free, no ads, built for myself. Something to play at 30,000 feet and whenever else I have nothing to do.",
            stack: [],
            year: "2025",
            status: "LIVE",
            links: [],
            blueprint: "boringGame",
          },
          {
            name: "AI headquarters",
            teaser: "Where all my AI agents work, in one place.",
            description:
              "The headquarters of my AI company. Every agent sits in one family tree with the company brain at the top, so I can see what each one is doing and step in when something needs changing.",
            stack: [],
            year: "2026",
            status: "LIVE",
            statusLabel: "LIVE / INTERNAL USE",
            links: [],
            blueprint: "aiHeadquarters",
          },
          {
            name: "Company brain",
            teaser: "The company brain every agent reads.",
            description:
              "Everything the company knows in one place: decisions, rules, experiments, lessons, and every person and company we talk to. A librarian agent keeps it correct, and every other agent reads from it before it acts.",
            stack: [],
            year: "2026",
            status: "BUILDING",
            links: [],
            blueprint: "companyBrain",
          },
          {
            name: "AI GTM engineer",
            teaser: "Finds who is worth talking to, and how to reach them.",
            description:
              "Our head of outbound. Every weekday it scans the market for companies that just became a fit, finds the right person, and writes a personal email built on what that company has actually been doing, which I review and send. Every Sunday it delivers a weekly newspaper on what worked and what to change.",
            stack: [],
            year: "2026",
            status: "LIVE",
            statusLabel: "LIVE / INTERNAL USE",
            links: [],
            blueprint: "gtmEngineer",
          },
          {
            name: "AI marketing department",
            teaser: "Plans campaigns, ships them, then grades itself.",
            description:
              "Our head of inbound. Every day it researches viral content, competitor news and new launches, turns those insights into campaigns, and keeps watching them once they are live. It also owns SEO and visibility in AI search.",
            stack: [],
            year: "2026",
            status: "LIVE",
            statusLabel: "LIVE / INTERNAL USE",
            links: [],
            blueprint: "marketingDept",
          },
          {
            name: "Applicant tracking",
            teaser: "Every applicant, from careers page to decision.",
            description:
              "Our own applicant tracking system. Applications from the BackingNordics careers pages land in it automatically.",
            stack: [],
            year: "2026",
            status: "LIVE",
            statusLabel: "LIVE / INTERNAL USE",
            links: [],
            blueprint: "applicantTracking",
          },
          {
            name: "Booking page",
            teaser: "Book a meeting with me.",
            description:
              "My own booking page. It reads my calendar live, offers different meeting types and sends reminders.",
            stack: [],
            year: "2026",
            status: "LIVE",
            links: [{ label: "LIVE", href: BOOKING_URL }],
            blueprint: "bookingPage",
          },
          {
            name: "The voice to text AI",
            teaser: "Talk and it writes. Nothing leaves the machine.",
            description:
              "Turns speech into clear, polished writing in every app on the Mac. Built on Apple Intelligence, so it runs on the machine.",
            stack: [],
            year: "2026",
            status: "LIVE",
            statusLabel: "LIVE / INTERNAL USE",
            links: [],
            repo: "private",
            blueprint: "voiceToText",
          },
          {
            name: "AI CEO",
            teaser: "An AI that runs my founder network.",
            description:
              "The AI CEO of Sthlmactive. It reviews every application, finds and pitches partners, plans growth and writes a weekly board memo. Nothing leaves without my yes.",
            stack: [],
            year: "2026",
            status: "LIVE",
            statusLabel: "LIVE / INTERNAL USE",
            links: [],
            blueprint: "aiCeo",
          },
          {
            name: "SME sales CRM",
            teaser: "A live sales board for a small sales team.",
            description:
              "A sales CRM in Swedish where every company moves from untouched through mail, call and SMS steps to won, with every touch logged and a reminder to call again before the contract runs out.",
            stack: [],
            year: "2026",
            status: "LIVE",
            links: [],
            blueprint: "smeCrm",
          },
          {
            name: "Team performance",
            teaser: "What each person's work actually moves.",
            description:
              "Shows how much each team member moves the company: outcomes first, then the funnel, then activity, with the return on every hire. Leads sync straight from the CRM.",
            stack: [],
            year: "2026",
            status: "LIVE",
            statusLabel: "LIVE / INTERNAL USE",
            links: [],
            blueprint: "teamPerformance",
          },
          {
            name: "LinkedIn to CRM bridge",
            teaser: "LinkedIn conversations, straight into the CRM.",
            description:
              "A private browser extension that logs invites, messages and replies from the LinkedIn pages I already have open into the CRM, so LinkedIn outreach counts like email.",
            stack: [],
            year: "2026",
            status: "BUILDING",
            links: [],
            blueprint: "linkedinBridge",
          },
        ],
      },
      {
        label: "Ventures",
        builds: [
          {
            name: "BackingNordics",
            teaser: "An AI procurement department for European SMEs.",
            description:
              "Our AI procurement agent goes through a company's software and AI spend, shows where it pays more than it should, and helps negotiate or switch. For new purchases it finds the right supplier at a fair price. Built to fight supplier price discrimination, where the same product costs different customers different amounts.",
            stack: ["NEXT.JS", "TYPESCRIPT", "POSTGRES", "LLM"],
            year: "2026",
            status: "LIVE",
            links: [{ label: "LIVE", href: "https://backingnordics.com" }],
          },
          {
            name: "Sthlmactive",
            teaser: "The network for the next generation of AI builders.",
            description: `${STHLMACTIVE_NOW.desc} ${STHLMACTIVE_NOW.proof}`,
            stack: ["NEXT.JS", "TAILWIND", "SUPABASE"],
            year: "2024",
            status: "LIVE",
            links: [{ label: "LIVE", href: "https://sthlmactive.com" }],
          },
          {
            name: "Cohortz",
            teaser: "Build your startup without a developer.",
            description:
              "My own community platform, built from scratch, where founders without a developer learn to build with AI tools. A classroom, perks in partnership with Sthlmactive, and missions where members use what they learn to get paid.",
            jsonLdDescription:
              "A community platform, built from scratch, where founders without a developer learn to build with AI tools. A classroom, perks in partnership with Sthlmactive, and missions where members use what they learn to get paid.",
            stack: ["NEXT.JS", "SUPABASE", "STRIPE"],
            year: "2026",
            status: "LIVE",
            links: [{ label: "LIVE", href: "https://www.cohortz.dev" }],
          },
        ],
      },
    ]),
  },

  howIWork: {
    eyebrow: "How I work",
    headline: "The agents that run my companies.",
    switchLabel: "Show the agents of",
    // Front of the card first, back second.
    companies: list<AgentCompany>([
      {
        id: "backingnordics",
        label: "BackingNordics",
        caption:
          "Every agent reads from the company brain before it acts, and writes back what it learned.",
        tree: {
          name: "BackingNordics",
          description: "An AI procurement department for European SMEs, run by agents.",
          children: [
            {
              name: "Napoleon",
              role: "Head of outbound",
              description:
                "Finds the right companies, reaches the right people, and learns what books meetings.",
              children: [
                { name: "Market scan agent", description: "Maps every company in our market and keeps a live status for each one." },
                { name: "Why now agent", description: "Watches for the moment a company becomes a fit: news, new leaders, change." },
                { name: "Prospect agent", description: "Finds the right person to talk to at each company." },
                { name: "Research agent", description: "Reads up on every company and person before we reach out." },
                { name: "Writer agent", description: "Writes a personal first email and every follow up, in my voice." },
                { name: "Reply agent", description: "Labels every reply and drafts the answer for me to send." },
                { name: "Mailbox health agent", description: "Keeps every mailbox sending at a safe pace." },
                { name: "Analyst agent", description: "Finds what books meetings and writes Napoleon Weekly every Sunday." },
              ],
            },
            {
              name: "Freud",
              role: "Head of inbound",
              description: "Brings the right people to us and turns visits into meetings.",
              children: [
                { name: "Trend agent", description: "Tracks viral content, competitor news and new launches every day." },
                { name: "Campaign agent", description: "Turns those insights into campaigns and watches them once they are live." },
                { name: "AI search agent", description: "Asks AI assistants what buyers ask, every night, and tracks who gets named." },
                { name: "Publishing agent", description: "Writes and publishes articles to the website." },
                { name: "Reel agent", description: "Finds proven viral formats and remakes them for our accounts." },
                { name: "Lead source agent", description: "Knows exactly which page and campaign every lead came from." },
              ],
            },
            {
              name: "Darwin",
              role: "The product",
              description: "Saves our customers money on software and AI.",
              children: [
                { name: "Needs agent", description: "Asks the few questions that matter to understand what a customer needs." },
                { name: "Invoice reader", description: "Reads any invoice the way a head of finance would." },
                { name: "Inbox agent", description: "Finds new invoices in a customer's email and adds them automatically." },
                { name: "Spend agent", description: "Sorts all spend and flags overpayment, unused seats and licenses nobody needs." },
                { name: "Fair price agent", description: "Compares every price with what companies actually pay after negotiating." },
                { name: "Negotiation agent", description: "Prepares everything needed to negotiate or switch." },
                { name: "Supplier agent", description: "Finds the right supplier at a fair price for new purchases." },
              ],
            },
            {
              name: "Descartes",
              role: "Knowledge",
              description: "Keeps everything the company knows correct, and teaches it.",
              children: [
                { name: "Librarian agent", description: "Keeps every fact, decision and rule correct and dated." },
                { name: "Meeting agent", description: "Brings in the notes from every meeting, automatically." },
                { name: "Identity agent", description: "Knows that the same person in email, the CRM and a meeting is one person." },
                { name: "Experiment agent", description: "Keeps new experiments apart from what we do by default." },
                { name: "Teacher agent", description: "Answers questions and gets new teammates up to speed." },
              ],
            },
            {
              name: "Aurelius",
              role: "Goals",
              description: "Keeps the whole company pointed at its goals.",
              children: [
                { name: "Goal agent", description: "Tracks outcomes only, never busywork." },
                { name: "Drift agent", description: "Flags the moment we fall behind a goal." },
              ],
            },
          ],
        },
      },
      {
        id: "sthlmactive",
        label: "Sthlmactive",
        caption: "Ronan recommends. I make the final calls.",
        tree: {
          name: "Sthlmactive",
          description: "The network for the next generation of AI builders, run by an AI CEO.",
          children: [
            {
              name: "Ronan",
              role: "The AI CEO",
              description: "Runs Sthlmactive day to day. I make the final calls.",
              children: [
                {
                  name: "Growth team",
                  description: "Grows the network.",
                  children: [
                    { name: "Growth planner", description: "Writes the weekly growth plan and checks it every day." },
                    { name: "Content agent", description: "Makes a post and a reel every weekday, ready for approval." },
                    { name: "Viral research agent", description: "Finds what goes viral and recreates it in our style." },
                    { name: "Stats agent", description: "Tracks visitors, new members and views, and what actually works." },
                  ],
                },
                {
                  name: "Members team",
                  description: "Takes care of everyone in the network.",
                  children: [
                    { name: "Applications agent", description: "Reviews every application and recommends yes or no." },
                    { name: "Welcome agent", description: "Welcomes new members and opens their perks the day after." },
                    { name: "Perks agent", description: "Handles every perk request from a member." },
                  ],
                },
                {
                  name: "Partners team",
                  description: "Brings in and looks after partners.",
                  children: [
                    { name: "Partner outreach agent", description: "Reaches out to new software and AI partners." },
                    { name: "Partner tracking agent", description: "Keeps track of every partner and what they bring." },
                  ],
                },
              ],
            },
          ],
        },
      },
    ]),
    close: {
      headline: "One person. An entire enterprise.",
      signupLine: "Follow along as I build it.",
    },
  },

  books: {
    eyebrow: "Reading list",
    title: "Books",
    sub: "Some books I have read.",
    note: "Feel free to recommend more.",
    list: list<Book>([
      { title: "Zero to One", author: "Peter Thiel", desc: "Why building something new beats copying what already works." },
      { title: "$100M Offers", author: "Alex Hormozi", desc: "How to build offers people can't say no to." },
      { title: "The Cold Start Problem", author: "Andrew Chen", desc: "How network effect products get off the ground and scale." },
      { title: "The Dichotomy of Leadership", author: "Willink & Babin", authors: ["Jocko Willink", "Leif Babin"], desc: "Balancing the opposing forces of leading well." },
      { title: "Meditations", author: "Marcus Aurelius", desc: "A Roman emperor's private notes on staying grounded." },
      { title: "Never Split the Difference", author: "Chris Voss", desc: "An FBI negotiator's playbook for getting to yes." },
      { title: "The Courage to Be Disliked", author: "Kishimi & Koga", authors: ["Ichiro Kishimi", "Fumitake Koga"], desc: "Letting go of approval to live on your own terms." },
      { title: "Thinking, Fast and Slow", author: "Daniel Kahneman", desc: "The two ways your mind thinks, and where it fools you." },
      { title: "Think and Grow Rich", author: "Napoleon Hill", desc: "The mindset behind building wealth." },
      { title: "Rich Dad Poor Dad", author: "Robert Kiyosaki", desc: "Thinking about money like an investor, not an employee." },
      { title: "The Psychology of Money", author: "Morgan Housel", desc: "How behavior, not math, drives wealth." },
      { title: "Atomic Habits", author: "James Clear", desc: "Small habits that compound into big change." },
      { title: "How to Win Friends and Influence People", author: "Dale Carnegie", desc: "How to connect with and win over people." },
      { title: "Read People Like a Book", author: "Patrick King", desc: "Reading what people really think and feel." },
      { title: "Attached", author: "Levine & Heller", authors: ["Amir Levine", "Rachel Heller"], desc: "Why we bond the way we do in relationships." },
      { title: "$100M Leads", author: "Alex Hormozi", desc: "Getting a steady flow of interested buyers." },
      { title: "$100M Money Models", author: "Alex Hormozi", desc: "Pricing that funds your own growth." },
      { title: "Can't Hurt Me", author: "David Goggins", desc: "Pushing past your limits through discipline." },
      { title: "The Subtle Art of Not Giving a F*ck", author: "Mark Manson", desc: "Caring about less, but better." },
      { title: "Your Next Five Moves", author: "Patrick Bet-David", desc: "Thinking moves ahead like a strategist." },
      { title: "Emotional Intelligence", author: "Daniel Goleman", desc: "Why handling emotions beats raw IQ." },
      { title: "Expert Secrets", author: "Russell Brunson", desc: "Turning your message into a movement." },
      { title: "The E-Myth Revisited", author: "Michael Gerber", desc: "Building a business that runs without you." },
      { title: "Profit First", author: "Mike Michalowicz", desc: "Taking profit off the top, every time." },
      { title: "The Millionaire Fastlane", author: "MJ DeMarco", desc: 'Building wealth fast, not "someday."' },
      { title: "Thinking in Systems", author: "Donella Meadows", desc: "Seeing the systems that shape everything." },
      { title: "The New Model of Selling", author: "Miner & Acuff", authors: ["Jeremy Miner", "Jerry Acuff"], desc: "Selling by asking, not pushing." },
      { title: "The Richest Man in Babylon", author: "George S. Clason", desc: "Timeless money lessons in simple parables." },
      { title: "The Millionaire Next Door", author: "Stanley & Danko", authors: ["Thomas J. Stanley", "William D. Danko"], desc: "The quiet habits of the truly wealthy." },
    ]),
  },
};

/** Absolute URL for a site path. */
export function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}

/** Every build, flattened in display order (numbering continues across groups). */
export const allBuilds: Build[] = site.builds.groups.flatMap((g) => g.builds);

/** Counts for the line under the switch: agents (first level), teams (any
 *  deeper node with children) and sub agents (deeper leaves). */
export function countAgents(root: AgentNode) {
  let teams = 0;
  let subAgents = 0;
  const walk = (node: AgentNode, depth: number) => {
    for (const child of node.children ?? []) {
      if (depth >= 1) {
        if (child.children?.length) teams++;
        else subAgents++;
      }
      walk(child, depth + 1);
    }
  };
  walk(root, 0);
  return { agents: root.children?.length ?? 0, teams, subAgents };
}

/** "5 agents · 28 sub agents", or "1 agent · 3 teams · 9 sub agents". */
export function agentCountLine(root: AgentNode): string {
  const { agents, teams, subAgents } = countAgents(root);
  const part = (n: number, one: string, many: string) =>
    `${n} ${n === 1 ? one : many}`;
  return [
    part(agents, "agent", "agents"),
    teams > 0 ? part(teams, "team", "teams") : null,
    part(subAgents, "sub agent", "sub agents"),
  ]
    .filter(Boolean)
    .join(" · ");
}
