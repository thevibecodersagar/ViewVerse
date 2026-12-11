import { NextResponse } from "next/server";

export async function GET() {
  const card = {
    $schema: "https://modelcontextprotocol.io/schemas/server-card/v1",
    serverInfo: {
      name: "viewverse",
      title: "ViewVerse Entertainment Catalog",
      version: "1.0.0",
      description:
        "Search and browse trending movies, TV shows, anime, and OTT platform catalogs on viewverse.space.",
    },
    endpoint: "https://viewverse.space/api/mcp",
    transport: "streamable-http",
    capabilities: {
      tools: { listChanged: false },
      resources: { subscribe: false, listChanged: false },
    },
    tools: [
      {
        name: "search_catalog",
        description: "Search movies, TV shows, and anime on ViewVerse (supports typo tolerance).",
        inputSchema: {
          type: "object",
          properties: {
            query: { type: "string", description: "Movie, TV show, or anime title" },
            type: { type: "string", enum: ["all", "movie", "tv", "anime"] },
          },
          required: ["query"],
        },
      },
      {
        name: "list_ott_providers",
        description: "List supported OTT streaming platforms and their ViewVerse catalog URLs.",
        inputSchema: { type: "object", properties: {} },
      },
    ],
    documentation: "https://viewverse.space/llms.txt",
  };

  return NextResponse.json(card, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
