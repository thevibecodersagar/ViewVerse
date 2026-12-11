import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for using ViewVerse (viewverse.space).",
  alternates: { canonical: "https://viewverse.space/terms" },
};

export default function TermsPage() {
  return (
    <article className="info-page-container">
      <h1 className="info-page-title">Terms of Service</h1>
      <p className="info-page-lead">Last updated: December 2026</p>

      <section className="info-page-section">
        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or using ViewVerse (<a href="https://viewverse.space">viewverse.space</a>),
          you agree to comply with these Terms of Service and all applicable laws.
        </p>
      </section>

      <section className="info-page-section">
        <h2>2. Service Description &amp; Content Metadata</h2>
        <p>
          ViewVerse is an entertainment discovery index that aggregates publicly available movie,
          TV show, and anime metadata (including TMDB metadata) and links to external streaming
          providers. ViewVerse does not host media files on its own servers.
        </p>
      </section>

      <section className="info-page-section">
        <h2>3. Acceptable Use</h2>
        <p>
          Automated scraping for AI model training is not permitted (`ai-train=no` in{" "}
          <Link href="/robots.txt">robots.txt</Link>). Search indexing and user-assisted discovery
          are permitted.
        </p>
      </section>

      <section className="info-page-section">
        <h2>4. Contact</h2>
        <p>
          Questions about these terms? Email{" "}
          <a href="mailto:support@viewverse.space">support@viewverse.space</a> or visit{" "}
          <Link href="/contact">Contact Us</Link>.
        </p>
      </section>
    </article>
  );
}
