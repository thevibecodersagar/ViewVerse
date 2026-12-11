import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const LINK_HEADER =
  '</llms.txt>; rel="describedby"; type="text/plain", </api/markdown>; rel="alternate"; type="text/markdown", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accept = request.headers.get("accept") || "";

  // Serve Markdown when an agent asks for text/markdown on the homepage
  if (pathname === "/" && accept.toLowerCase().includes("text/markdown")) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/markdown";
    const response = NextResponse.rewrite(url);
    response.headers.set("Link", LINK_HEADER);
    response.headers.set("Vary", "Accept");
    return response;
  }

  const response = NextResponse.next();
  if (pathname === "/") {
    response.headers.set("Link", LINK_HEADER);
    response.headers.set("Vary", "Accept");
  }
  return response;
}

export const config = {
  matcher: ["/"],
};
