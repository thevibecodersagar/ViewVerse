import { MovieOrShow, getTrending, searchAnime, searchMovies, searchMulti, searchTV } from "@/lib/tmdb";
import { getItemTitle, normalizeTitle, titleSimilarity } from "@/lib/seo";

export type SearchKind = "all" | "movie" | "tv" | "anime";

/** Generate likely corrected / fallback queries for a misspelled search string */
export function buildFallbackQueries(raw: string): string[] {
  const norm = normalizeTitle(raw);
  if (!norm) return [];

  const candidates = new Set<string>();

  // 1. Collapse repeated letters: "avataar" -> "avatar", "bahuballi" -> "bahubali"
  const deduped = norm.replace(/(.)\1+/g, "$1");
  if (deduped !== norm) candidates.add(deduped);

  // 2. Common Hinglish / English phonetic swaps
  const phonetic = deduped
    .replace(/ph/g, "f")
    .replace(/ck/g, "k")
    .replace(/ee/g, "i")
    .replace(/oo/g, "u");
  if (phonetic !== norm && phonetic !== deduped) candidates.add(phonetic);

  // 3. Drop trailing character(s) for suffix typos ("avengerss" -> "avengers")
  if (norm.length >= 5) candidates.add(norm.slice(0, -1));
  if (norm.length >= 7) candidates.add(norm.slice(0, -2));

  // 4. Individual longest words (e.g. "spidr man home" -> "home", "spidr")
  const words = norm.split(" ").filter((w) => w.length >= 4);
  const longest = [...words].sort((a, b) => b.length - a.length);
  for (const w of longest.slice(0, 2)) {
    candidates.add(w);
    const wDedup = w.replace(/(.)\1+/g, "$1");
    if (wDedup !== w) candidates.add(wDedup);
    if (w.length >= 5) candidates.add(w.slice(0, -1));
  }

  candidates.delete(norm);
  return Array.from(candidates).slice(0, 4);
}

async function runSearchByType(query: string, type: SearchKind, page: number) {
  if (type === "movie") return searchMovies(query, page);
  if (type === "tv") return searchTV(query, page);
  if (type === "anime") return searchAnime(query, page);
  const raw = await searchMulti(query, page);
  return {
    results: raw.results.filter((i) => i.media_type === "movie" || i.media_type === "tv"),
    totalPages: raw.totalPages,
  };
}

/**
 * Typo-tolerant search:
 * 1. Runs normal TMDB search.
 * 2. On page 1, if results are empty, tries phonetic/deduped/prefix fallback queries
 *    plus fuzzy matching against trending movies & shows, ranked by titleSimilarity.
 */
export async function smartSearch(
  query: string,
  type: SearchKind,
  page: number = 1
): Promise<{ results: MovieOrShow[]; totalPages: number; correctedFrom?: string }> {
  const trimmed = query.trim();
  if (!trimmed) return { results: [], totalPages: 1 };

  const primary = await runSearchByType(trimmed, type, page);
  if (primary.results.length > 0 || page > 1) {
    return primary;
  }

  // Fallback for misspelled queries on page 1
  const fallbacks = buildFallbackQueries(trimmed);
  const pool = new Map<string, MovieOrShow>();

  const settled = await Promise.allSettled([
    ...fallbacks.map((q) => runSearchByType(q, type, 1)),
    getTrending(type === "movie" ? "movie" : type === "tv" || type === "anime" ? "tv" : "all", "week"),
  ]);

  for (const res of settled) {
    if (res.status !== "fulfilled") continue;
    const list = Array.isArray(res.value) ? res.value : res.value.results;
    for (const item of list) {
      if (item.media_type && item.media_type !== "movie" && item.media_type !== "tv") continue;
      const key = `${item.media_type || type}-${item.id}`;
      if (!pool.has(key)) pool.set(key, item);
    }
  }

  const ranked = Array.from(pool.values())
    .map((item) => ({
      item,
      score: Math.max(
        titleSimilarity(trimmed, getItemTitle(item)),
        titleSimilarity(trimmed, item.original_title || item.original_name || "")
      ),
    }))
    .filter((entry) => entry.score >= 0.45)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);

  return {
    results: ranked.slice(0, 20),
    totalPages: 1,
    correctedFrom: ranked.length > 0 ? trimmed : undefined,
  };
}
