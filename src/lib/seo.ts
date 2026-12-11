// Central SEO helpers for viewverse.space
// Safe to import from both server and client components.

export const SITE_URL = "https://viewverse.space";
export const SITE_NAME = "ViewVerse";
export const SITE_ALT_NAMES = ["View Verse", "Viewverse", "ViewVerse Movies", "viewverse.space"];

export type ContentType = "movie" | "tv";

interface SluggableItem {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  release_date?: string;
  first_air_date?: string;
}

/** Convert any title into a clean URL slug: "Spider-Man: No Way Home" -> "spider-man-no-way-home" */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // strip accents
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function getItemTitle(item: SluggableItem): string {
  return item.title || item.name || item.original_title || item.original_name || "";
}

export function getItemYear(item: SluggableItem): string {
  const date = item.release_date || item.first_air_date;
  return date ? String(new Date(date).getFullYear()) : "";
}

/** "1375441-avatar-fire-and-ash-2025" (content code + name + year) */
export function contentSlug(item: SluggableItem): string {
  const titleSlug = slugify(getItemTitle(item));
  const year = getItemYear(item);
  const parts = [String(item.id)];
  if (titleSlug) parts.push(titleSlug);
  if (year && titleSlug && !titleSlug.endsWith(year)) parts.push(year);
  return parts.join("-");
}

/** Relative detail path, e.g. /movie/1375441-avatar-fire-and-ash-2025 */
export function contentPath(type: ContentType, item: SluggableItem): string {
  return `/${type}/${contentSlug(item)}`;
}

export function contentUrl(type: ContentType, item: SluggableItem): string {
  return `${SITE_URL}${contentPath(type, item)}`;
}

export function playPath(type: ContentType, item: SluggableItem, season: number = 1, episode: number = 1): string {
  const slug = contentSlug(item);
  return type === "movie" ? `/play/movie/${slug}` : `/play/tv/${slug}/${season}/${episode}`;
}

export function providerSlug(provider: { id: number; name: string }): string {
  const nameSlug = slugify(provider.name);
  return nameSlug ? `${provider.id}-${nameSlug}` : String(provider.id);
}

export function providerPath(provider: { id: number; name: string }): string {
  return `/provider/${providerSlug(provider)}`;
}

export function providerUrl(provider: { id: number; name: string }): string {
  return `${SITE_URL}${providerPath(provider)}`;
}

/** Extract the numeric TMDB id from "1375441-some-title" (or plain "1375441"). Returns null if invalid. */
export function parseContentId(param: string): number | null {
  const decoded = decodeURIComponent(param);
  const match = decoded.match(/^(\d+)/);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isFinite(id) && id > 0 ? id : null;
}

/** Lowercase, remove punctuation, collapse spaces */
export function normalizeTitle(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Real-world spelling variants people actually type for a title:
 * - without punctuation ("spider man no way home")
 * - joined words for hyphenated names ("spiderman no way home")
 * - without leading article ("dark knight")
 * - number <-> roman / digit forms ("part 2" / "part ii")
 */
export function titleSpellingVariants(titles: string[]): string[] {
  const variants = new Set<string>();
  const romans: Record<string, string> = { "2": "ii", "3": "iii", "4": "iv", "5": "v", "ii": "2", "iii": "3", "iv": "4", "v": "5" };

  for (const raw of titles) {
    if (!raw) continue;
    const normalized = normalizeTitle(raw);
    if (!normalized) continue;
    variants.add(normalized);

    // Joined hyphenated words: "spider-man" -> "spiderman"
    const joined = raw.toLowerCase().replace(/(\w)-(\w)/g, "$1$2");
    const joinedNorm = normalizeTitle(joined);
    if (joinedNorm) variants.add(joinedNorm);

    // Without colon subtitle: "Avatar: Fire and Ash" -> "avatar"
    if (raw.includes(":")) {
      const main = normalizeTitle(raw.split(":")[0]);
      if (main.length > 3) variants.add(main);
    }

    // Drop leading "the"
    if (normalized.startsWith("the ")) variants.add(normalized.slice(4));

    // Fully joined (short titles only), e.g. "kung fu panda" -> "kungfu panda" style is noisy; only for 2-word titles
    const words = normalized.split(" ");
    if (words.length === 2) variants.add(words.join(""));

    // Roman / digit swap for sequels
    const swapped = words.map((w) => romans[w] ?? w).join(" ");
    if (swapped !== normalized) variants.add(swapped);
  }

  return Array.from(variants).slice(0, 12);
}

/** Search-intent keywords for a movie / show page */
export function buildContentKeywords(opts: {
  type: ContentType;
  title: string;
  originalTitle?: string;
  year?: string;
  genres?: string[];
  altTitles?: string[];
  cast?: string[];
}): string[] {
  const { type, title, originalTitle, year, genres = [], altTitles = [], cast = [] } = opts;
  const kind = type === "movie" ? "movie" : "web series";
  const base = [
    title,
    year ? `${title} ${year}` : "",
    `watch ${title} online`,
    `${title} full ${type === "movie" ? "movie" : "episodes"}`,
    `${title} ${kind} online`,
    `${title} hindi dubbed`,
    `${title} ott release`,
    `${title} where to watch`,
    `${title} cast`,
    `${title} review`,
    type === "tv" ? `${title} all seasons` : `${title} release date`,
    originalTitle && originalTitle !== title ? originalTitle : "",
  ];

  const variants = titleSpellingVariants([title, originalTitle || "", ...altTitles.slice(0, 5)]);
  const all = [...base, ...variants, ...altTitles.slice(0, 6), ...genres.map((g) => `${g} ${kind}s`), ...cast.slice(0, 3).map((c) => `${c} ${kind}`)];

  const seen = new Set<string>();
  return all
    .map((k) => k.trim())
    .filter((k) => {
      if (!k) return false;
      const key = k.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 30);
}

/** ISO 8601 duration from minutes: 148 -> PT2H28M */
export function isoDuration(minutes?: number): string | undefined {
  if (!minutes || minutes <= 0) return undefined;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}`;
}

/** Safe JSON-LD serialization (prevents </script> injection) */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Damerau-free Levenshtein distance, used for typo-tolerant search ranking */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = curr;
  }
  return prev[b.length];
}

/** 0..1 similarity score between a user query and a title */
export function titleSimilarity(query: string, title: string): number {
  const q = normalizeTitle(query);
  const t = normalizeTitle(title);
  if (!q || !t) return 0;
  if (t === q) return 1;
  if (t.startsWith(q) || q.startsWith(t)) return 0.9;
  if (t.includes(q)) return 0.8;
  // Compare against the same-length prefix of the title so long titles aren't penalised
  const prefix = t.slice(0, Math.max(q.length, 1));
  const dist = Math.min(levenshtein(q, t), levenshtein(q, prefix));
  return Math.max(0, 1 - dist / Math.max(q.length, 1));
}
