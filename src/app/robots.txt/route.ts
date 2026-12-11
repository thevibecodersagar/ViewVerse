import { NextResponse } from "next/server";

export async function GET() {
  const body = [
    "User-Agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Content-Signal: search=yes, ai-train=no",
    "",
    "Sitemap: https://viewverse.space/sitemap.xml",
    "Host: https://viewverse.space",
    "",
  ].join("\n");

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
