import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About ViewVerse",
  description:
    "Learn about ViewVerse (viewverse.space), our movie, TV show, and anime discovery platform across 28+ OTT services, and the VerseStream Android app.",
  alternates: { canonical: "https://viewverse.space/about" },
};

export default function AboutPage() {
  return (
    <article className="info-page-container">
      <h1 className="info-page-title">About ViewVerse</h1>
      <p className="info-page-lead">
        ViewVerse (<a href="https://viewverse.space">viewverse.space</a>) is an entertainment discovery
        and catalog directory that helps viewers explore trending movies, TV shows, web series, and
        anime across 28+ OTT platforms in one place.
      </p>

      <section className="info-page-section">
        <h2>What We Offer</h2>
        <p>
          Whether you are looking for Hollywood blockbusters, Bollywood hits, Korean dramas, or
          Japanese anime, ViewVerse organizes titles by OTT provider—including Netflix, Amazon Prime
          Video, JioHotstar, Apple TV+, Sony LIV, Zee5, and Crunchyroll—with cast details, genres,
          trailers, and typo-tolerant instant search.
        </p>
      </section>

      <section className="info-page-section">
        <h2>VerseStream Official App</h2>
        <p>
          For mobile and Android TV users, our companion app{" "}
          <a href="https://versestreamapp.com/" target="_blank" rel="noopener noreferrer">
            VerseStream
          </a>{" "}
          provides an ad-free, 4K streaming and offline download experience.
        </p>
      </section>

      <section className="info-page-section">
        <h2>Get in Touch</h2>
        <p>
          Have feedback, partnership inquiries, or content questions? Visit our{" "}
          <Link href="/contact">Contact page</Link> or email{" "}
          <a href="mailto:support@viewverse.space">support@viewverse.space</a>.
        </p>
      </section>
    </article>
  );
}
