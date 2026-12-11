import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Play, Info, Star } from "lucide-react";
import { getTrending, getAnime, getMovies, getImageUrl, OTT_PROVIDERS } from "@/lib/tmdb";
import MovieCard from "@/components/MovieCard";
import ScrollSlider from "@/components/ScrollSlider";
import HeroSlider from "@/components/HeroSlider";
import AppDownloadBanner from "@/components/AppDownloadBanner";
import { SITE_URL, contentUrl, getItemTitle, jsonLdString, providerPath } from "@/lib/seo";

export const metadata: Metadata = {
  title: "ViewVerse - Watch Movies, TV Shows & Anime Online Free | Your Passport to Diverse Entertainment",
  description:
    "Discover trending movies, TV shows, anime, and web series on ViewVerse. Stream Bollywood, Hollywood, Korean dramas, Japanese anime from Netflix, Amazon Prime, JioHotstar & 20+ OTT platforms. Updated daily.",
  alternates: { canonical: "https://viewverse.space" },
};

export const revalidate = 3600; // Revalidate home page data every hour

export default async function Home() {
  // Fetch lists in parallel
  const [
    trendingAll,
    trendingMovies,
    trendingTV,
    animeList,
    actionMovies,
  ] = await Promise.all([
    getTrending("all", "day").catch(() => []),
    getTrending("movie", "week").catch(() => []),
    getTrending("tv", "week").catch(() => []),
    getAnime({ sortBy: "popularity.desc" }).then(res => res.results).catch(() => []),
    getMovies({ genre: "28", sortBy: "popularity.desc" }).then(res => res.results).catch(() => []),
  ]);

  // Select the top 10 items for the Hero Slider
  const heroItems = trendingAll.length >= 10
    ? trendingAll.slice(0, 10)
    : [...trendingAll, ...trendingMovies].slice(0, 10);

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/#homepage`,
        url: SITE_URL,
        name: "ViewVerse - Watch Movies, TV Shows & Anime Online",
        description:
          "Browse trending movies, TV shows, anime, and web series across 28+ OTT platforms on viewverse.space.",
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      {
        "@type": "SoftwareApplication",
        name: "VerseStream App",
        operatingSystem: "Android",
        applicationCategory: "EntertainmentApplication",
        url: "https://versestreamapp.com/",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.9",
          ratingCount: "1250",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "What can I watch on ViewVerse?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "ViewVerse indexes trending movies, TV shows, web series, and Japanese anime across 28+ OTT platforms including Netflix, Amazon Prime Video, JioHotstar, Apple TV+, Sony LIV, Zee5, and Crunchyroll.",
            },
          },
          {
            "@type": "Question",
            name: "How do I download the VerseStream Android app?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Visit https://versestreamapp.com/ using any Download App button on ViewVerse to get the official VerseStream Android app.",
            },
          },
          {
            "@type": "Question",
            name: "Does ViewVerse search work if I misspell a movie name?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes, ViewVerse search includes typo-tolerant matching for misspelled movie, TV show, and anime titles.",
            },
          },
        ],
      },
      ...(heroItems.length > 0
        ? [
            {
              "@type": "ItemList",
              name: "Trending Movies & TV Shows",
              itemListElement: heroItems.slice(0, 10).map((item, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: getItemTitle(item),
                url: contentUrl(
                  item.media_type === "tv" || (!item.title && !!item.name) ? "tv" : "movie",
                  item
                ),
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <div style={{ width: "100%" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(homeJsonLd) }}
      />
      {/* Hero Banner Slider Section (always keep exactly 1 H1 on homepage) */}
      {heroItems.length > 0 ? (
        <HeroSlider items={heroItems} />
      ) : (
        <h1 className="sr-only">ViewVerse - Watch Movies, TV Shows &amp; Anime Online</h1>
      )}

      {/* Row: Trending OTT Platforms */}
      <section className="horizontal-scroll-container" style={{ marginTop: "24px" }}>
        <div className="row-header">
          <h2 className="row-title">Explore OTT Platforms</h2>
          <Link href="/providers" style={{ fontSize: "14px", color: "var(--accent-cyan)", fontWeight: 600, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: "4px" }}>
            View All OTTs →
          </Link>
        </div>
        <ScrollSlider>
          {OTT_PROVIDERS.map((prov) => (
            <Link
              key={prov.id}
              href={providerPath(prov)}
              className="ott-card"
              style={{
                "--hover-glow": prov.brandColor,
              } as React.CSSProperties}
              draggable={false}
            >
              <img
                src={getImageUrl(prov.logo, "w200")}
                alt={prov.name}
                className="ott-logo-img"
                draggable={false}
              />
              <span className="ott-card-name">{prov.name}</span>
            </Link>
          ))}
        </ScrollSlider>
      </section>

      {/* Featured VerseStream App Download Card */}
      <AppDownloadBanner variant="featured" />

      {/* Row 1: Trending Movies */}
      <section className="horizontal-scroll-container">
        <div className="row-header">
          <h2 className="row-title">Trending Movies</h2>
          <Link href="/movies" style={{ fontSize: "14px", color: "var(--accent-cyan)", fontWeight: 600 }}>
            See All
          </Link>
        </div>
        <ScrollSlider>
          {trendingMovies.map((item) => (
            <MovieCard key={item.id} item={item} type="movie" />
          ))}
        </ScrollSlider>
      </section>

      {/* Row 2: Trending TV Shows */}
      <section className="horizontal-scroll-container">
        <div className="row-header">
          <h2 className="row-title">Trending TV Shows</h2>
          <Link href="/tv-shows" style={{ fontSize: "14px", color: "var(--accent-cyan)", fontWeight: 600 }}>
            See All
          </Link>
        </div>
        <ScrollSlider>
          {trendingTV.map((item) => (
            <MovieCard key={item.id} item={item} type="tv" />
          ))}
        </ScrollSlider>
      </section>

      {/* Row 3: Trending Anime */}
      <section className="horizontal-scroll-container">
        <div className="row-header">
          <h2 className="row-title">Trending Anime</h2>
          <Link href="/anime" style={{ fontSize: "14px", color: "var(--accent-cyan)", fontWeight: 600 }}>
            See All
          </Link>
        </div>
        <ScrollSlider>
          {animeList.map((item) => (
            <MovieCard key={item.id} item={item} type="tv" />
          ))}
        </ScrollSlider>
      </section>

      {/* Row 4: Popular Action Movies */}
      <section className="horizontal-scroll-container">
        <div className="row-header">
          <h2 className="row-title">Action Movies</h2>
        </div>
        <ScrollSlider>
          {actionMovies.map((item) => (
            <MovieCard key={item.id} item={item} type="movie" />
          ))}
        </ScrollSlider>
      </section>
    </div>
  );
}
