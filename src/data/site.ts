/**
 * Every piece of copy on the site lives here.
 * All of it is placeholder content: swap it for Salman's real details, then set
 * `isPlaceholder` to false so search engines are allowed to index the site.
 */
export const site = {
  isPlaceholder: true,
  url: "https://example.com",
  firstName: "Salman",
  lastName: "Zumri",
  role: "Developer & Designer",
  tagline: ["Making ideas", "you can click."],
  description: "Portfolio of Salman Zumri, a developer and designer building interfaces, 3D and web products.",
  ribbon: ["Interfaces", "3D & motion", "Product design", "Web engineering"],
  badge: "Designer • Developer • Problem solver • ",
  /** Square cutout with a transparent background. Set to null to show the 3D character instead. */
  portrait: "/me/hero.webp" as string | null,
  /** 4:5 photo, shown in a frame. Set to null to show the 3D character instead. */
  aboutPhoto: "/me/about.webp" as string | null,
  email: "hello@example.com",
};

export const nav = [
  { label: "Work", href: "#work" },
  { label: "Skills", href: "#skills" },
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
];

export type Project = {
  slug: string;
  name: string;
  blurb: string;
  stack: string[];
  cover: string;
  /** Three colours for the project page backdrop. */
  colors: [string, string, string];
  github?: string;
  live?: string;
  summary: string;
  features: { title: string; text: string }[];
};

export const projects: Project[] = [
  {
    slug: "tidewater",
    name: "Tidewater",
    blurb: "Tide, wind and swell on one screen, readable from a moving boat.",
    stack: ["Next.js", "D3", "PostgreSQL"],
    cover: "/work/tidewater.webp",
    colors: ["#0b5e6b", "#0a2f4f", "#e8734a"],
    github: "https://github.com",
    live: "https://example.com",
    summary:
      "Forecast sites are built for desks. Tidewater takes the same data and turns it into one big picture you can read in two seconds with wet hands.",
    features: [
      { title: "One curve", text: "The whole day is a single line. Your position on it is the only thing that moves." },
      { title: "Works offline", text: "The next seven days are saved to the phone before you leave the harbour." },
      { title: "Plain warnings", text: "No colour codes to learn. It says when to go and when to come back." },
      { title: "Shared trips", text: "Send a link and the person on shore sees the same screen you do." },
    ],
  },
  {
    slug: "pantry",
    name: "Pantry",
    blurb: "Tells you what to cook with the food you already have.",
    stack: ["React", "Node.js", "MongoDB"],
    cover: "/work/pantry.webp",
    colors: ["#d5412b", "#8a1f3c", "#f2b33d"],
    github: "https://github.com",
    live: "https://example.com",
    summary:
      "Scan a receipt and Pantry keeps track of what is in the kitchen, what is about to go off, and what those two facts add up to for dinner.",
    features: [
      { title: "Scan once", text: "A receipt photo becomes a stocked shelf, with quantities and dates filled in." },
      { title: "Use it up", text: "Recipes are ranked by what would otherwise be thrown away this week." },
      { title: "One list", text: "Everyone at home shares the same shopping list, updated live." },
      { title: "Cook mode", text: "Large steps, built-in timers and a screen that stays awake." },
    ],
  },
  {
    slug: "loopline",
    name: "Loopline",
    blurb: "A drum machine in the browser that friends can play together.",
    stack: ["TypeScript", "Web Audio", "WebSockets"],
    cover: "/work/loopline.webp",
    colors: ["#5b2be0", "#1b1040", "#ff5fa8"],
    github: "https://github.com",
    summary:
      "Open a room, share the link, and every person who joins gets a row of the sequencer. Nobody needs an account and nobody needs to know music theory.",
    features: [
      { title: "In time", text: "Clients agree on a clock first, so a beat lands together on every laptop." },
      { title: "Sixteen steps", text: "A grid that anyone can understand in the time it takes to loop once." },
      { title: "Own sounds", text: "Drop in a recording and it is sliced, tuned and ready to play." },
      { title: "Take it home", text: "Export the loop as audio, or as stems for a proper studio." },
    ],
  },
  {
    slug: "margin",
    name: "Margin",
    blurb: "Quotes, invoices and cash flow for one-person studios.",
    stack: ["Next.js", "Prisma", "PostgreSQL"],
    cover: "/work/margin.webp",
    colors: ["#3f6b4a", "#16241b", "#cfe8a9"],
    github: "https://github.com",
    live: "https://example.com",
    summary:
      "Freelancers do not need accounting software, they need to know if they can pay rent. Margin answers that question first and does the paperwork second.",
    features: [
      { title: "Runway first", text: "The home screen is one number: how many weeks you are covered for." },
      { title: "Quote to invoice", text: "An accepted quote turns into an invoice without retyping a line." },
      { title: "Gentle nudges", text: "Late payers get a polite reminder, so you do not have to write it." },
      { title: "Tax set aside", text: "Every payment is split the moment it arrives." },
    ],
  },
  {
    slug: "nightbus",
    name: "Nightbus",
    blurb: "A live map of every bus still running after midnight.",
    stack: ["Three.js", "Go", "Redis"],
    cover: "/work/nightbus.webp",
    colors: ["#1c2f8f", "#070b24", "#f6d13b"],
    github: "https://github.com",
    live: "https://example.com",
    summary:
      "Daytime route planners fall apart at 2 am. Nightbus only knows about the night network, which makes it small, fast and usually right.",
    features: [
      { title: "Only what runs", text: "Routes that have finished for the night are simply not on the map." },
      { title: "Moves for real", text: "Vehicles glide between position updates instead of jumping." },
      { title: "Walk me there", text: "Directions prefer lit main roads over the shortest path." },
      { title: "Low battery", text: "Below 15 percent it switches to a text-only board." },
    ],
  },
];

export type SkillGroup = "Frontend" | "Design" | "Backend" | "Tools";

/** `icon` is a simple-icons export name (https://simpleicons.org). */
export const skills: { name: string; group: SkillGroup; icon: string }[] = [
  { name: "HTML5", group: "Frontend", icon: "siHtml5" },
  { name: "CSS", group: "Frontend", icon: "siCss" },
  { name: "JavaScript", group: "Frontend", icon: "siJavascript" },
  { name: "TypeScript", group: "Frontend", icon: "siTypescript" },
  { name: "React", group: "Frontend", icon: "siReact" },
  { name: "Next.js", group: "Frontend", icon: "siNextdotjs" },
  { name: "Tailwind CSS", group: "Frontend", icon: "siTailwindcss" },
  { name: "Three.js", group: "Frontend", icon: "siThreedotjs" },
  { name: "Figma", group: "Design", icon: "siFigma" },
  { name: "Blender", group: "Design", icon: "siBlender" },
  { name: "Framer", group: "Design", icon: "siFramer" },
  { name: "Node.js", group: "Backend", icon: "siNodedotjs" },
  { name: "Express", group: "Backend", icon: "siExpress" },
  { name: "Python", group: "Backend", icon: "siPython" },
  { name: "GraphQL", group: "Backend", icon: "siGraphql" },
  { name: "PostgreSQL", group: "Backend", icon: "siPostgresql" },
  { name: "MongoDB", group: "Backend", icon: "siMongodb" },
  { name: "Redis", group: "Backend", icon: "siRedis" },
  { name: "Git", group: "Tools", icon: "siGit" },
  { name: "Linux", group: "Tools", icon: "siLinux" },
  { name: "Docker", group: "Tools", icon: "siDocker" },
  { name: "Vercel", group: "Tools", icon: "siVercel" },
];

export const about = {
  headline: ["Curious", "always."],
  left: "Placeholder bio. Two or three short lines about where Salman is from and how it all started.",
  right: "And a second thought here: what he cares about, or what he is working towards.",
};

export const story = [
  { when: "2021", title: "First line of code", text: "A small web page that did almost nothing, and felt like magic." },
  { when: "2022", title: "Studied design", text: "Learnt why some screens feel right and others do not." },
  { when: "2023", title: "First client", text: "A site for a local business, designed and built end to end." },
  { when: "2024", title: "Went full stack", text: "Started owning the whole product, from database to motion." },
  { when: "Now", title: "Open to new work", text: "Taking on freelance projects and looking for a good team." },
];

export const sharing = {
  headline: ["Design it.", "Build it.", "Share it."],
  text: "Short videos and notes on how things get made.",
  stats: [
    { value: 10000, label: "Views" },
    { value: 500, label: "Followers" },
    { value: 20, label: "Posts" },
  ],
  clips: [
    {
      title: "Layouts that breathe",
      text: "Spacing, rhythm, hierarchy",
      href: "https://www.instagram.com",
      photo: "/me/speaking-1.webp",
      colors: ["#ff7a45", "#7a1f3d"],
    },
    {
      title: "Motion with a reason",
      text: "Easing, timing, restraint",
      href: "https://www.instagram.com",
      photo: "/me/speaking-2.webp",
      colors: ["#4b6bff", "#141a4a"],
    },
    {
      title: "Ship it small",
      text: "Scope, feedback, iteration",
      href: "https://www.instagram.com",
      photo: "/me/speaking-3.webp",
      colors: ["#27b38a", "#0b3a3a"],
    },
  ],
};

export type SocialIcon = "github" | "linkedin" | "x" | "instagram";

export const socials: { name: string; handle: string; href: string; icon: SocialIcon }[] = [
  { name: "GitHub", handle: "@username", href: "https://github.com", icon: "github" },
  { name: "LinkedIn", handle: "/in/username", href: "https://www.linkedin.com", icon: "linkedin" },
  { name: "X", handle: "@username", href: "https://x.com", icon: "x" },
  { name: "Instagram", handle: "@username", href: "https://www.instagram.com", icon: "instagram" },
];

export const footer = { headline: ["Everyone's going somewhere.", "Glad you stopped here."] };
