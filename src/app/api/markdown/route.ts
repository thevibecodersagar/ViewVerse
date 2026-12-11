import { NextResponse } from "next/server";
import { OTT_PROVIDERS, getTrending } from "@/lib/tmdb";
import { SITE_URL, contentUrl, getItemTitle, providerUrl } from "@/lib/seo";

export const revalidate = 3600;

export async function GET() {
  let trendingLines = "";
  try {
    const trending = await getTrending("all", "day");
    if (trending.length > 0) {
      trendingLines =
        "\n## Trending Today\n\n" +
        trending
          .slice(0, 10)
          .map((item) => {
            const isTv = item.media_type === "tv" || (!item.title && !!item.name);
            const title = getItemTitle(item);
            const url = contentUrl(isTv ? "tv" : "movie", item);
            return `- [${title}](${url}) (${isTv ? "TV" : "Movie"})`;
          })
          .join("\n") +
        "\n";
    }
  } catch {
    // Fallback cleanly if TMDB is unreachable
  }

  const providerLines = OTT_PROVIDERS.slice(0, 12)
    .map((p) => `- [${p.name}](${providerUrl(p)})`)
    .join("\n");

  const markdown = `# ViewVerse — Watch Movies, TV Shows & Anime Online

> Official site: ${SITE_URL}

ViewVerse is an entertainment discovery and streaming directory covering movies, TV shows, anime, and web series across 28+ OTT platforms.

## Navigation

- [Movies](${SITE_URL}/movies)
- [TV Shows](${SITE_URL}/tv-shows)
- [Anime](${SITE_URL}/anime)
- [OTT Platforms](${SITE_URL}/providers)
- [Search](${SITE_URL}/search)
${trendingLines}
## Popular OTT Platforms

${providerLines}

## VerseStream Official App

- Download the VerseStream Android app: https://versestreamapp.com/

## Company, Contact & Legal

- [About ViewVerse](${SITE_URL}/about)
- [Contact Us](${SITE_URL}/contact) — Email: support@viewverse.space | Tel: +91-11-4000-0000
- [Terms of Service](${SITE_URL}/terms)
- [Privacy Policy](${SITE_URL}/privacy)
- [llms.txt](${SITE_URL}/llms.txt)
- [MCP Server Card](${SITE_URL}/.well-known/mcp/server-card.json)
`;

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Vary": "Accept",
      "Link":
        '</llms.txt>; rel="describedby"; type="text/plain", </api/markdown>; rel="alternate"; type="text/markdown", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"',
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
