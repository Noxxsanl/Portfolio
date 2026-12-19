/**
 * The shape of src/content/portfolio.json. Importing the JSON through src/content/index.ts checks
 * it against these types at build time, so a typo or a missing field fails the build instead of
 * breaking the page.
 */

export type Link = { label: string; url: string };

export type Fact = { label: string; value: string; detail?: string };

export type Strength = { title: string; body: string; evidence: string };

export type LayerColumn = { name: string; short: string };
/** One project's row in the six-layer matrix: 1 = it touches that layer, 0 = it doesn't. */
export type LayerRow = { label: string; cells: number[] };

/** A titled group of bullets, for projects described in numbered parts. */
export type ContributionGroup = { title: string; items: string[] };

export type Project = {
  slug: string;
  title: string;
  subtitle?: string;
  /** Short label on the card's header strip (company, competition, thesis…). */
  badge: string;
  /** thesis | work | program | research | course | hardware | personal — picks the cover's colour and label. */
  kind: string;
  period?: string;
  status?: string;
  role?: string;
  context?: string;
  /** Filter tags: Nhúng, IoT, Bảo mật, AI, Fullstack, Vi mạch. */
  tags: string[];
  stack: string[];
  tools?: string[];
  /** How it works, shown on the card as input → output (3–5 short stops). */
  flow: string[];
  /** Data flows both ways along it (data up, commands down): shown with ⇄ instead of →. */
  duplex?: boolean;
  /** One or two sentences for the card. */
  summary: string;
  problem?: string;
  architecture?: string;
  contributions: (string | ContributionGroup)[];
  /** Measured results only. Leave empty until there are real numbers. */
  results?: string[];
  note?: string;
  links?: Link[];
  /** A photo in /public for the card's cover, e.g. "/projects/hrgenie.jpg". Empty = a drawn cover. */
  cover?: string;
  /** Featured projects take the full width of the grid. */
  featured?: boolean;
};

export type InProgress = { title: string; context?: string; status: string; summary: string; stack: string[] };

export type Job = {
  id: string;
  org: string;
  orgFull?: string;
  role: string;
  period: string;
  project?: string;
  stack: string[];
  points: string[];
  context?: string;
  /** Scope caveats worth stating up front. */
  note?: string;
};

export type SkillLayer = { part: string; name: string; pins: string[]; usedIn: string };
export type SkillGroup = { name: string; items: string; usedIn: string };

export type Education = { school: string; period: string; degree: string; points: string[] };
export type Award = { date: string; title: string; area?: string };
export type Doc = { title: string; size: string; about: string };
export type Channel = { name: string; handle?: string; url: string; about: string; topics: string[] };
export type Hobby = { name: string; detail: string };

/** A version of the portfolio tuned for one kind of role (open it with ?focus=<id>). */
export type Focus = {
  id: string;
  label: string;
  headline: string;
  tags: string[];
  /** Project slugs to put first, in order. */
  projects: string[];
  skills: string;
};

export type Portfolio = {
  meta: { lang: string; updated: string; title: string; description: string };
  profile: {
    name: string;
    nickname: string;
    displayName: string;
    nameLines: string[];
    monogram: string;
    headline: string;
    tagline: string;
    summary: string;
    positioning: string;
    bioShort: string;
    bio: string[];
    goal: string;
    status: string;
    location: string;
    timeZone: string;
    utc: string;
    /** A photo in /public, e.g. "/me.jpg". Empty = the first letter of the nickname. */
    avatar: string;
    coreStack: string[];
    facts: Fact[];
  };
  /**
   * Full URLs. An empty email, website, CV or work mode is simply not shown; an empty social profile
   * (linkedin … facebook) still shows its icon, greyed out as "đang cập nhật".
   */
  contact: {
    email: string;
    linkedin: string;
    github: string;
    instagram: string;
    youtube: string;
    tiktok: string;
    facebook: string;
    website: string;
    cvVi: string;
    cvEn: string;
    workMode: string;
  };
  highlights: string[];
  strengths: Strength[];
  layers: { title: string; caption: string; columns: LayerColumn[]; rows: LayerRow[] };
  skills: {
    layers: SkillLayer[];
    groups: SkillGroup[];
    learning: string[];
    languages: string[];
    soft: string[];
  };
  experience: Job[];
  projects: Project[];
  inProgress: InProgress[];
  education: Education[];
  awards: Award[];
  courses: string[];
  docs: Doc[];
  channels: Channel[];
  hobbies: Hobby[];
  focus: Focus[];
};
