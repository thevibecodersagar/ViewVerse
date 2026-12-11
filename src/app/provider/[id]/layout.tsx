import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { OTT_PROVIDERS } from "@/lib/tmdb";
import { parseContentId, providerPath, providerSlug, providerUrl } from "@/lib/seo";

interface ProviderLayoutProps {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id: slugParam } = await params;
  const id = parseContentId(slugParam);
  const provider = id ? OTT_PROVIDERS.find((p) => p.id === id) : undefined;
  const name = provider?.name || "OTT Platform";
  const canonical = provider ? providerUrl(provider) : `https://viewverse.space/provider/${slugParam}`;

  return {
    title: `${name} - Watch Movies, TV Shows & Web Series on ${name}`,
    description: `Browse and watch trending movies, TV shows, and anime streaming on ${name}. Filter by genre, year, and rating on ViewVerse.`,
    keywords: [name, `${name} movies`, `${name} TV shows`, `${name} web series`, `${name} streaming`, "OTT platform"],
    alternates: { canonical },
    openGraph: {
      title: `${name} - Movies & TV Shows | ViewVerse`,
      description: `Discover movies, TV shows, and anime on ${name}. Stream now on ViewVerse.`,
      url: canonical,
    },
  };
}

export default async function ProviderLayout({ children, params }: ProviderLayoutProps) {
  const { id: slugParam } = await params;
  const id = parseContentId(slugParam);
  const provider = id ? OTT_PROVIDERS.find((p) => p.id === id) : undefined;
  if (provider && decodeURIComponent(slugParam) !== providerSlug(provider)) {
    permanentRedirect(providerPath(provider));
  }
  return <>{children}</>;
}
