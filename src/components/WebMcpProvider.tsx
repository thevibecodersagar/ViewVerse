"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { OTT_PROVIDERS } from "@/lib/tmdb";
import { providerPath } from "@/lib/seo";

interface ModelContextTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown>;
}

interface NavigatorWithModelContext extends Navigator {
  modelContext?: {
    registerTool: (tool: ModelContextTool) => void;
  };
}

export default function WebMcpProvider() {
  const router = useRouter();

  useEffect(() => {
    const nav = navigator as NavigatorWithModelContext;
    if (!nav?.modelContext || typeof nav.modelContext.registerTool !== "function") {
      return;
    }

    try {
      nav.modelContext.registerTool({
        name: "search_viewverse_catalog",
        description: "Search movies, TV shows, and anime on ViewVerse (supports typo tolerance).",
        inputSchema: {
          type: "object",
          properties: {
            query: { type: "string", description: "Title or keyword to search" },
            type: { type: "string", enum: ["all", "movie", "tv", "anime"] },
          },
          required: ["query"],
        },
        execute: async ({ query, type }) => {
          const q = String(query || "").trim();
          const t = typeof type === "string" ? type : "all";
          const target = `/search?q=${encodeURIComponent(q)}&type=${encodeURIComponent(t)}`;
          router.push(target);
          return { navigatedTo: target, query: q, type: t };
        },
      });

      nav.modelContext.registerTool({
        name: "browse_ott_platform",
        description: "Open a streaming provider catalog on ViewVerse (e.g., Netflix, Amazon Prime, JioHotstar).",
        inputSchema: {
          type: "object",
          properties: {
            providerName: { type: "string", description: "OTT platform name" },
          },
          required: ["providerName"],
        },
        execute: async ({ providerName }) => {
          const needle = String(providerName || "").toLowerCase();
          const match = OTT_PROVIDERS.find((p) => p.name.toLowerCase().includes(needle));
          if (!match) {
            return {
              found: false,
              availableProviders: OTT_PROVIDERS.map((p) => p.name),
            };
          }
          const path = providerPath(match);
          router.push(path);
          return { found: true, provider: match.name, navigatedTo: path };
        },
      });

      nav.modelContext.registerTool({
        name: "get_versestream_app_link",
        description: "Get the official VerseStream Android app download website URL.",
        inputSchema: { type: "object", properties: {} },
        execute: async () => ({
          appName: "VerseStream",
          url: "https://versestreamapp.com/",
          platform: "Android / Android TV",
        }),
      });
    } catch {
      // Ignore if browser's modelContext rejects duplicate registrations
    }
  }, [router]);

  return null;
}
