import type { MetadataRoute } from "next";
import {
  getTrending,
  getMovies,
  getTVShows,
  getAnime,
  OTT_PROVIDERS,
  MovieOrShow,
  TMDB_IMAGE_BASE,
} from "@/lib/tmdb";
import { SITE_URL, contentUrl, providerUrl, ContentType } from "@/lib/seo";

export const revalidate = 3600; // Regenerate sitemap every hour

const MAX_CONTENT_URLS = 2000;
const BATCH_SIZE = 25;
const TIME_BUDGET_MS = 25000;

function toEntry(
  type: ContentType,
  item: MovieOrShow,
  priority: number,
  changeFrequency: "daily" | "weekly",
  todayDate: string
): MetadataRoute.Sitemap[number] {
  const images: string[] = [];
  if (item.poster_path) images.push(`${TMDB_IMAGE_BASE}/w500${item.poster_path}`);
  if (item.backdrop_path) images.push(`${TMDB_IMAGE_BASE}/w1280${item.backdrop_path}`);

  // Use clean YYYY-MM-DD date within valid range (never pre-2020 or future) for Google Sitemap <lastmod>
  const releaseDate = item.release_date || item.first_air_date;
  const parsedDate = releaseDate ? new Date(releaseDate) : null;
  const minValid = new Date("2020-01-01T00:00:00Z");
  const now = new Date();
  const lastModified =
    parsedDate && !Number.isNaN(parsedDate.getTime()) && parsedDate >= minValid && parsedDate <= now
      ? parsedDate.toISOString().split("T")[0]
      : todayDate;

  return {
    url: contentUrl(type, item),
    lastModified,
    changeFrequency,
    priority,
    ...(images.length ? { images } : {}),
  };
}

interface FetchJob {
  kind: ContentType;
  priority: number;
  freq: "daily" | "weekly";
  run: () => Promise<MovieOrShow[] | { results: MovieOrShow[] }>;
}

function pageJobs(
  count: number,
  kind: ContentType,
  priority: number,
  freq: "daily" | "weekly",
  fetcher: (page: number) => Promise<{ results: MovieOrShow[] }>
): FetchJob[] {
  return Array.from({ length: count }, (_, idx) => ({
    kind,
    priority,
    freq,
    run: () => fetcher(idx + 1),
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date().toISOString().split("T")[0];

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/movies`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/tv-shows`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/anime`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/providers`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/search`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const providerPages: MetadataRoute.Sitemap = OTT_PROVIDERS.map((provider) => ({
    url: providerUrl(provider),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  const jobs: FetchJob[] = [
    // Trending daily & weekly
    { kind: "movie", priority: 0.95, freq: "daily", run: () => getTrending("movie", "day") },
    { kind: "movie", priority: 0.9, freq: "daily", run: () => getTrending("movie", "week") },
    { kind: "tv", priority: 0.95, freq: "daily", run: () => getTrending("tv", "day") },
    { kind: "tv", priority: 0.9, freq: "daily", run: () => getTrending("tv", "week") },

    // Popular & highly searched movies (25 + 15 = 40 pages = 800 movies)
    ...pageJobs(25, "movie", 0.85, "daily", (page) => getMovies({ page, sortBy: "popularity.desc" })),
    ...pageJobs(15, "movie", 0.8, "weekly", (page) => getMovies({ page, sortBy: "vote_count.desc" })),

    // Indian & regional hits (Hindi, Tamil, Telugu, Korean)
    ...pageJobs(10, "movie", 0.85, "daily", (page) => getMovies({ page, language: "hi", sortBy: "popularity.desc" })),
    ...pageJobs(3, "movie", 0.8, "weekly", (page) => getMovies({ page, language: "ta", sortBy: "popularity.desc" })),
    ...pageJobs(3, "movie", 0.8, "weekly", (page) => getMovies({ page, language: "te", sortBy: "popularity.desc" })),
    ...pageJobs(3, "movie", 0.8, "weekly", (page) => getMovies({ page, language: "ko", sortBy: "popularity.desc" })),

    // Popular & highly searched TV shows (25 + 10 = 35 pages = 700 shows)
    ...pageJobs(25, "tv", 0.85, "daily", (page) => getTVShows({ page, sortBy: "popularity.desc" })),
    ...pageJobs(10, "tv", 0.8, "weekly", (page) => getTVShows({ page, sortBy: "vote_count.desc" })),

    // Anime & K-dramas (10 + 5 = 15 pages = 300 shows)
    ...pageJobs(10, "tv", 0.85, "daily", (page) => getAnime({ page, sortBy: "popularity.desc" })),
    ...pageJobs(5, "tv", 0.8, "weekly", (page) => getTVShows({ page, language: "ko", sortBy: "popularity.desc" })),
  ];

  const movieMap = new Map<number, MetadataRoute.Sitemap[number]>();
  const tvMap = new Map<number, MetadataRoute.Sitemap[number]>();

  const startedAt = Date.now();

  // Run in batches to keep TMDB concurrency healthy and stay well under Next.js 60s static timeout
  for (let i = 0; i < jobs.length; i += BATCH_SIZE) {
    if (movieMap.size + tvMap.size >= MAX_CONTENT_URLS) break;
    if (Date.now() - startedAt > TIME_BUDGET_MS) break;

    const batch = jobs.slice(i, i + BATCH_SIZE);
    const settled = await Promise.allSettled(batch.map((job) => job.run()));

    let batchSuccesses = 0;
    settled.forEach((res, idx) => {
      if (res.status !== "fulfilled") return;
      batchSuccesses++;
      const job = batch[idx];
      const items = Array.isArray(res.value) ? res.value : res.value.results || [];
      const targetMap = job.kind === "movie" ? movieMap : tvMap;

      for (const item of items) {
        if (movieMap.size + tvMap.size >= MAX_CONTENT_URLS) break;
        if (!targetMap.has(item.id)) {
          targetMap.set(item.id, toEntry(job.kind, item, job.priority, job.freq, now));
        }
      }
    });

    // Fail fast if TMDB is unreachable on this network
    if (i === 0 && batchSuccesses === 0) break;
  }

  return [
    ...staticPages,
    ...providerPages,
    ...Array.from(movieMap.values()),
    ...Array.from(tvMap.values()),
  ];
}
