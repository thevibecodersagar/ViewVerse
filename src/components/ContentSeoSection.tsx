import type { DetailResponse } from "@/lib/tmdb";
import { ContentType, getItemTitle, getItemYear, jsonLdString } from "@/lib/seo";
import { buildContentJsonLd, getAltTitles } from "@/lib/contentSeo";

interface ContentSeoSectionProps {
  type: ContentType;
  details: DetailResponse;
}

/**
 * Renders structured data (JSON-LD) plus a crawlable "About" block with real facts:
 * genres, cast, director, release year and alternate titles ("Also known as").
 * Alternate titles help Google match the page for regional names / spellings.
 */
export default function ContentSeoSection({ type, details }: ContentSeoSectionProps) {
  const title = getItemTitle(details) || "Untitled";
  const year = getItemYear(details);
  const genres = details.genres?.map((g) => g.name) || [];
  const cast = details.credits?.cast?.slice(0, 4).map((c) => c.name) || [];
  const directors = details.credits?.crew?.filter((c) => c.job === "Director").slice(0, 2).map((d) => d.name) || [];
  const altTitles = getAltTitles(details);
  const languages = details.spoken_languages?.map((l) => l.english_name).filter(Boolean).slice(0, 4) || [];
  const kind = type === "movie" ? "movie" : "series";

  const sentences: string[] = [];
  sentences.push(
    `${title}${year ? ` (${year})` : ""} is ${genres.length ? `a ${genres.slice(0, 3).join(", ").toLowerCase()} ${kind}` : `a ${kind}`}${
      cast.length ? ` starring ${cast.join(", ")}` : ""
    }${directors.length ? `, directed by ${directors.join(" & ")}` : ""}.`
  );
  if (type === "tv" && details.number_of_seasons) {
    sentences.push(
      `The show has ${details.number_of_seasons} season${details.number_of_seasons > 1 ? "s" : ""}${
        details.number_of_episodes ? ` and ${details.number_of_episodes} episodes` : ""
      }.`
    );
  }
  if (languages.length) sentences.push(`Available languages: ${languages.join(", ")}.`);
  sentences.push(
    `Watch ${title} ${type === "movie" ? "full movie" : "all episodes"} online in HD on ViewVerse, or stream it ad-free in the VerseStream app.`
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(buildContentJsonLd(type, details)) }}
      />
      <section className="content-seo-about" aria-labelledby="content-about-heading">
        <h2 id="content-about-heading" className="detail-section-title">
          About {title}
          {year ? ` (${year})` : ""}
        </h2>
        <p>{sentences.join(" ")}</p>
        {altTitles.length > 0 && (
          <p className="content-seo-aka">
            <strong>Also known as:</strong> {altTitles.join(" • ")}
          </p>
        )}
      </section>
    </>
  );
}
