import {
  OTT_PROVIDERS,
  MovieOrShow,
  TMDB_IMAGE_BASE,
  getAnime,
  getMovies,
  getTVShows,
  getTrending,
} from "@/lib/tmdb";
import { ContentType, SITE_URL, contentUrl, providerUrl } from "@/lib/seo";

const BATCH_SIZE = 25;
const TIME_BUDGET_MS = 25000;

export interface SitemapUrlEntry {
  loc: string;
  lastmod: string;
  changefreq: "daily" | "weekly" | "monthly";
  priority: number;
  images?: string[];
}

export function todayIsoDate(): string {
  return new Date().toISOString().split("T")[0];
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function safeLastMod(item: MovieOrShow, fallback: string): string {
  const raw = item.release_date || item.first_air_date;
  if (!raw) return fallback;
  const parsed = new Date(raw);
  const minValid = new Date("2020-01-01T00:00:00Z");
  const now = new Date();
  if (Number.isNaN(parsed.getTime()) || parsed < minValid || parsed > now) {
    return fallback;
  }
  return parsed.toISOString().split("T")[0];
}

export function renderUrlSetXml(entries: SitemapUrlEntry[]): string {
  const rows = entries
    .map((e) => {
      const imgs = (e.images || [])
        .map((img) => `<image:image><image:loc>${escapeXml(img)}</image:loc></image:image>`)
        .join("");
      return `<url><loc>${escapeXml(e.loc)}</loc>${imgs}<lastmod>${e.lastmod}</lastmod><changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority></url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${rows}\n</urlset>`;
}

export function renderSitemapIndexXml(paths: string[]): string {
  const lastmod = todayIsoDate();
  const rows = paths
    .map((p) => `<sitemap><loc>${escapeXml(`${SITE_URL}${p}`)}</loc><lastmod>${lastmod}</lastmod></sitemap>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</sitemapindex>`;
}

export function getPagesSitemapEntries(): SitemapUrlEntry[] {
  const today = todayIsoDate();
  const staticEntries: SitemapUrlEntry[] = [
    { loc: SITE_URL, lastmod: today, changefreq: "daily", priority: 1.0 },
    { loc: `${SITE_URL}/movies`, lastmod: today, changefreq: "daily", priority: 0.9 },
    { loc: `${SITE_URL}/tv-shows`, lastmod: today, changefreq: "daily", priority: 0.9 },
    { loc: `${SITE_URL}/anime`, lastmod: today, changefreq: "daily", priority: 0.9 },
    { loc: `${SITE_URL}/providers`, lastmod: today, changefreq: "weekly", priority: 0.8 },
    { loc: `${SITE_URL}/search`, lastmod: today, changefreq: "weekly", priority: 0.7 },
    { loc: `${SITE_URL}/about`, lastmod: today, changefreq: "monthly", priority: 0.6 },
    { loc: `${SITE_URL}/contact`, lastmod: today, changefreq: "monthly", priority: 0.6 },
    { loc: `${SITE_URL}/terms`, lastmod: today, changefreq: "monthly", priority: 0.5 },
    { loc: `${SITE_URL}/privacy`, lastmod: today, changefreq: "monthly", priority: 0.5 },
  ];

  const providerEntries: SitemapUrlEntry[] = OTT_PROVIDERS.map((p) => ({
    loc: providerUrl(p),
    lastmod: today,
    changefreq: "weekly",
    priority: 0.75,
  }));

  return [...staticEntries, ...providerEntries];
}

interface FetchJob {
  priority: number;
  freq: "daily" | "weekly";
  run: () => Promise<MovieOrShow[] | { results: MovieOrShow[] }>;
}

function pageRangeJobs(
  startPage: number,
  endPage: number,
  priority: number,
  freq: "daily" | "weekly",
  fetcher: (page: number) => Promise<{ results: MovieOrShow[] }>
): FetchJob[] {
  const jobs: FetchJob[] = [];
  for (let p = startPage; p <= endPage; p++) {
    jobs.push({ priority, freq, run: () => fetcher(p) });
  }
  return jobs;
}

async function collectEntries(
  type: ContentType,
  jobs: FetchJob[],
  maxUrls: number = 1000
): Promise<SitemapUrlEntry[]> {
  const today = todayIsoDate();
  const map = new Map<number, SitemapUrlEntry>();
  const startedAt = Date.now();

  for (let i = 0; i < jobs.length; i += BATCH_SIZE) {
    if (map.size >= maxUrls) break;
    if (Date.now() - startedAt > TIME_BUDGET_MS) break;

    const batch = jobs.slice(i, i + BATCH_SIZE);
    const settled = await Promise.allSettled(batch.map((j) => j.run()));

    let successes = 0;
    settled.forEach((res, idx) => {
      if (res.status !== "fulfilled") return;
      successes++;
      const job = batch[idx];
      const items = Array.isArray(res.value) ? res.value : res.value.results || [];
      for (const item of items) {
        if (map.size >= maxUrls) break;
        if (!map.has(item.id)) {
          const images: string[] = [];
          if (item.poster_path) images.push(`${TMDB_IMAGE_BASE}/w500${item.poster_path}`);
          if (item.backdrop_path) images.push(`${TMDB_IMAGE_BASE}/w1280${item.backdrop_path}`);
          map.set(item.id, {
            loc: contentUrl(type, item),
            lastmod: safeLastMod(item, today),
            changefreq: job.freq,
            priority: job.priority,
            images,
          });
        }
      }
    });

    if (i === 0 && successes === 0) break;
  }

  return Array.from(map.values());
}

export async function getSubSitemapEntries(slug: string): Promise<SitemapUrlEntry[] | null> {
  switch (slug) {
    case "pages.xml":
      return getPagesSitemapEntries();

    case "movies-1.xml":
      return collectEntries("movie", [
        { priority: 0.95, freq: "daily", run: () => getTrending("movie", "day") },
        { priority: 0.9, freq: "daily", run: () => getTrending("movie", "week") },
        ...pageRangeJobs(1, 50, 0.85, "daily", (page) =>
          getMovies({ page, sortBy: "popularity.desc" })
        ),
      ]);

    case "movies-2.xml":
      return collectEntries("movie", [
        ...pageRangeJobs(1, 25, 0.8, "weekly", (page) =>
          getMovies({ page, sortBy: "vote_count.desc" })
        ),
        ...pageRangeJobs(1, 15, 0.85, "daily", (page) =>
          getMovies({ page, language: "hi", sortBy: "popularity.desc" })
        ),
        ...pageRangeJobs(1, 5, 0.8, "weekly", (page) =>
          getMovies({ page, language: "ta", sortBy: "popularity.desc" })
        ),
        ...pageRangeJobs(1, 5, 0.8, "weekly", (page) =>
          getMovies({ page, language: "te", sortBy: "popularity.desc" })
        ),
      ]);

    case "tv-1.xml":
      return collectEntries("tv", [
        { priority: 0.95, freq: "daily", run: () => getTrending("tv", "day") },
        { priority: 0.9, freq: "daily", run: () => getTrending("tv", "week") },
        ...pageRangeJobs(1, 50, 0.85, "daily", (page) =>
          getTVShows({ page, sortBy: "popularity.desc" })
        ),
      ]);

    case "tv-2.xml":
      return collectEntries("tv", [
        ...pageRangeJobs(1, 30, 0.8, "weekly", (page) =>
          getTVShows({ page, sortBy: "vote_count.desc" })
        ),
        ...pageRangeJobs(1, 15, 0.85, "daily", (page) =>
          getTVShows({ page, language: "ko", sortBy: "popularity.desc" })
        ),
        ...pageRangeJobs(1, 5, 0.8, "weekly", (page) =>
          getTVShows({ page, language: "hi", sortBy: "popularity.desc" })
        ),
      ]);

    case "anime-1.xml":
      return collectEntries("tv", [
        ...pageRangeJobs(1, 50, 0.85, "daily", (page) =>
          getAnime({ page, sortBy: "popularity.desc" })
        ),
      ]);

    default:
      return null;
  }
}

