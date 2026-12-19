import { NextResponse } from "next/server";
import { getSubSitemapEntries, renderUrlSetXml } from "@/lib/sitemapXml";

export const revalidate = 3600;

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const entries = await getSubSitemapEntries(slug);

  if (!entries) {
    return new NextResponse("Sitemap not found", { status: 404 });
  }

  const xml = renderUrlSetXml(entries);
  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

