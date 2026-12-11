import { NextRequest, NextResponse } from "next/server";
import { OTT_PROVIDERS, searchMulti } from "@/lib/tmdb";
import { contentUrl, providerUrl } from "@/lib/seo";

const TOOLS = [
  {
    name: "search_catalog",
    description: "Search movies, TV shows, and anime on ViewVerse.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Movie, TV show, or anime title" },
      },
      required: ["query"],
    },
  },
  {
    name: "list_ott_providers",
    description: "List supported OTT streaming platforms and their ViewVerse URLs.",
    inputSchema: { type: "object", properties: {} },
  },
];

export async function POST(req: NextRequest) {
  let body: { id?: unknown; method?: string; params?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } },
      { status: 400 }
    );
  }

  const id = body.id ?? null;

  if (body.method === "initialize") {
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2025-03-26",
        serverInfo: { name: "viewverse", version: "1.0.0" },
        capabilities: { tools: { listChanged: false } },
      },
    });
  }

  if (body.method === "tools/list") {
    return NextResponse.json({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
  }

  if (body.method === "tools/call") {
    const name = String(body.params?.name || "");
    const args = (body.params?.arguments as Record<string, unknown>) || {};

    if (name === "list_ott_providers") {
      const providers = OTT_PROVIDERS.map((p) => ({ id: p.id, name: p.name, url: providerUrl(p) }));
      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify(providers) }] },
      });
    }

    if (name === "search_catalog") {
      const query = String(args.query || "").trim();
      if (!query) {
        return NextResponse.json({
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: "Missing required argument: query" },
        });
      }
      try {
        const res = await searchMulti(query, 1);
        const items = res.results
          .filter((i) => i.media_type === "movie" || i.media_type === "tv")
          .slice(0, 10)
          .map((i) => ({
            id: i.id,
            type: i.media_type,
            title: i.title || i.name,
            url: contentUrl(i.media_type === "tv" ? "tv" : "movie", i),
          }));
        return NextResponse.json({
          jsonrpc: "2.0",
          id,
          result: { content: [{ type: "text", text: JSON.stringify(items) }] },
        });
      } catch {
        return NextResponse.json({
          jsonrpc: "2.0",
          id,
          result: { content: [{ type: "text", text: "[]" }] },
        });
      }
    }

    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Unknown tool: ${name}` },
    });
  }

  return NextResponse.json({
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: `Method not found: ${body.method}` },
  });
}

export async function GET() {
  return NextResponse.json({
    name: "viewverse",
    version: "1.0.0",
    card: "https://viewverse.space/.well-known/mcp/server-card.json",
  });
}
