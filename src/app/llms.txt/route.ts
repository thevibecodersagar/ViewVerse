import { NextResponse } from "next/server";

export async function GET() {
  const content = `# ViewVerse

> ViewVerse (https://viewverse.space) is an entertainment discovery and streaming directory for movies, TV shows, anime, and web series across 28+ OTT platforms including Netflix, Amazon Prime, JioHotstar, Apple TV+, Sony LIV, Zee5, and Crunchyroll.

## Key Pages

- [Home](https://viewverse.space/): Trending movies, TV shows, anime, OTT platforms, and the official VerseStream app.
- [Movies](https://viewverse.space/movies): Browse and filter trending, popular, Bollywood, Hollywood, and regional movies.
- [TV Shows](https://viewverse.space/tv-shows): Browse trending series, web shows, and dramas.
- [Anime](https://viewverse.space/anime): Explore Japanese animation series and popular anime.
- [OTT Platforms](https://viewverse.space/providers): Browse catalogs by streaming provider (Netflix, Prime Video, JioHotstar, Crunchyroll, etc.).
- [Search](https://viewverse.space/search): Typo-tolerant instant search across movies, TV shows, and anime.

## Company, Contact & Legal

- [About ViewVerse](https://viewverse.space/about): Mission, platform coverage, and official VerseStream Android app details.
- [Contact Us](https://viewverse.space/contact): Support email (mailto:support@viewverse.space), phone (+91-11-4000-0000), and Telegram community.
- [Terms of Service](https://viewverse.space/terms): Usage terms and disclaimers.
- [Privacy Policy](https://viewverse.space/privacy): Data, analytics, and privacy practices.

## Machine-Readable Endpoints

- [XML Sitemap](https://viewverse.space/sitemap.xml): Up to 2,000 canonical movie, TV show, anime, and OTT provider URLs.
- [Markdown Representation](https://viewverse.space/api/markdown): Send \`Accept: text/markdown\` to \`/\` or fetch \`/api/markdown\`.
- [MCP Server Card](https://viewverse.space/.well-known/mcp/server-card.json): SEP-1649 Model Context Protocol server metadata and endpoint.
`;

  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
