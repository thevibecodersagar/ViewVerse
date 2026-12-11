import type { Metadata } from "next";
import type { DetailResponse } from "@/lib/tmdb";
import {
  SITE_NAME,
  SITE_URL,
  ContentType,
  buildContentKeywords,
  contentPath,
  contentUrl,
  getItemTitle,
  getItemYear,
  isoDuration,
} from "@/lib/seo";

const TMDB_IMG = "https://image.tmdb.org/t/p";

export function getAltTitles(details: DetailResponse): string[] {
  const list = details.alternative_titles?.titles || details.alternative_titles?.results || [];
  const main = getItemTitle(details).toLowerCase();
  const seen = new Set<string>([main]);
  const out: string[] = [];
  // Prefer Indian / English-speaking regions first (most relevant for our audience)
  const priority = ["IN", "US", "GB"];
  const sorted = [...list].sort((a, b) => {
    const pa = priority.indexOf(a.iso_3166_1);
    const pb = priority.indexOf(b.iso_3166_1);
    return (pa === -1 ? 99 : pa) - (pb === -1 ? 99 : pb);
  });
  for (const t of sorted) {
    const title = t.title?.trim();
    if (!title) continue;
    // Keep only Latin-script titles (people search in English / Hinglish)
    if (!/^[\x20-\x7E\u00C0-\u024F]+$/.test(title)) continue;
    const key = title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(title);
    if (out.length >= 8) break;
  }
  const original = details.original_title || details.original_name;
  if (original && !seen.has(original.toLowerCase())) out.unshift(original);
  return out;
}

export function buildContentMetadata(type: ContentType, details: DetailResponse): Metadata {
  const title = getItemTitle(details) || "Untitled";
  const year = getItemYear(details);
  const genres = details.genres?.map((g) => g.name) || [];
  const cast = details.credits?.cast?.slice(0, 5).map((c) => c.name) || [];
  const altTitles = getAltTitles(details);
  const canonical = contentUrl(type, details);
  const kind = type === "movie" ? "Movie" : "Web Series";

  const seoTitle =
    type === "movie"
      ? `Watch ${title}${year ? ` (${year})` : ""} Full Movie Online in HD`
      : `Watch ${title}${year ? ` (${year})` : ""} All Seasons & Episodes Online`;

  const overview = details.overview?.trim() || "";
  const shortOverview = overview.length > 140 ? `${overview.slice(0, 137).trim()}...` : overview;
  const description = shortOverview
    ? `${shortOverview} Watch ${title}${year ? ` (${year})` : ""} ${kind.toLowerCase()} online in HD on ViewVerse.${genres.length ? ` ${genres.slice(0, 3).join(", ")}.` : ""}`
    : `Watch ${title}${year ? ` (${year})` : ""} ${kind.toLowerCase()} online in HD on ViewVerse. Cast, story, trailer & where to watch.`;

  const images = [
    details.poster_path ? { url: `${TMDB_IMG}/w500${details.poster_path}`, width: 500, height: 750, alt: `${title} poster` } : null,
    details.backdrop_path ? { url: `${TMDB_IMG}/w1280${details.backdrop_path}`, width: 1280, height: 720, alt: `${title} backdrop` } : null,
  ].filter(Boolean) as { url: string; width: number; height: number; alt: string }[];

  return {
    title: seoTitle,
    description,
    keywords: buildContentKeywords({
      type,
      title,
      originalTitle: details.original_title || details.original_name,
      year,
      genres,
      altTitles,
      cast,
    }),
    alternates: { canonical },
    openGraph: {
      title: `${title}${year ? ` (${year})` : ""} - Watch Online | ${SITE_NAME}`,
      description,
      url: canonical,
      siteName: SITE_NAME,
      type: type === "movie" ? "video.movie" : "video.tv_show",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title}${year ? ` (${year})` : ""} - Watch Online | ${SITE_NAME}`,
      description,
      images: images.map((i) => i.url),
    },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  };
}

export function buildContentJsonLd(type: ContentType, details: DetailResponse) {
  const title = getItemTitle(details) || "Untitled";
  const url = contentUrl(type, details);
  const altTitles = getAltTitles(details);
  const imdbId = details.imdb_id || details.external_ids?.imdb_id;
  const directors = details.credits?.crew?.filter((c) => c.job === "Director").slice(0, 3) || [];
  const trailer = details.videos?.results?.find((v) => v.site === "YouTube" && v.type === "Trailer");

  const mainEntity: Record<string, unknown> = {
    "@type": type === "movie" ? "Movie" : "TVSeries",
    "@id": `${url}#content`,
    name: title,
    url,
    description: details.overview || undefined,
    image: details.poster_path ? `${TMDB_IMG}/w500${details.poster_path}` : undefined,
    genre: details.genres?.map((g) => g.name),
    inLanguage: details.original_language,
    alternateName: altTitles.length ? altTitles : undefined,
    sameAs: imdbId ? [`https://www.imdb.com/title/${imdbId}/`] : undefined,
    actor: details.credits?.cast?.slice(0, 10).map((c) => ({ "@type": "Person", name: c.name })),
    countryOfOrigin: details.production_countries?.[0]
      ? { "@type": "Country", name: details.production_countries[0].name }
      : undefined,
  };

  if (type === "movie") {
    mainEntity.datePublished = details.release_date || undefined;
    mainEntity.duration = isoDuration(details.runtime);
    if (directors.length) mainEntity.director = directors.map((d) => ({ "@type": "Person", name: d.name }));
  } else {
    mainEntity.startDate = details.first_air_date || undefined;
    mainEntity.numberOfSeasons = details.number_of_seasons;
    mainEntity.numberOfEpisodes = details.number_of_episodes;
    if (details.created_by?.length) mainEntity.creator = details.created_by.map((c) => ({ "@type": "Person", name: c.name }));
  }

  if (trailer) {
    mainEntity.trailer = {
      "@type": "VideoObject",
      name: `${title} - ${trailer.name || "Official Trailer"}`,
      description: `Official trailer of ${title}.`,
      thumbnailUrl: `https://i.ytimg.com/vi/${trailer.key}/hqdefault.jpg`,
      embedUrl: `https://www.youtube.com/embed/${trailer.key}`,
      uploadDate: trailer.published_at || details.release_date || details.first_air_date || undefined,
    };
  }

  const listPath = type === "movie" ? "/movies" : "/tv-shows";
  const listName = type === "movie" ? "Movies" : "TV Shows";

  return {
    "@context": "https://schema.org",
    "@graph": [
      mainEntity,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: listName, item: `${SITE_URL}${listPath}` },
          { "@type": "ListItem", position: 3, name: title, item: url },
        ],
      },
    ],
  };
}

export { contentPath };
