import { NextResponse } from "next/server";
import { renderSitemapIndexXml } from "@/lib/sitemapXml";

export const revalidate = 3600;

const SUB_SITEMAPS = [
  "/sitemap/pages.xml",
  "/sitemap/movies-1.xml",
  "/sitemap/movies-2.xml",
  "/sitemap/tv-1.xml",
  "/sitemap/tv-2.xml",
  "/sitemap/anime-1.xml",
];

export async function GET() {
  const xml = renderSitemapIndexXml(SUB_SITEMAPS);
  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

