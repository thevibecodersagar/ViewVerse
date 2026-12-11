import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for ViewVerse (viewverse.space).",
  alternates: { canonical: "https://viewverse.space/privacy" },
};

export default function PrivacyPage() {
  return (
    <article className="info-page-container">
      <h1 className="info-page-title">Privacy Policy</h1>
      <p className="info-page-lead">Last updated: December 2026</p>

      <section className="info-page-section">
        <h2>1. Information We Collect</h2>
        <p>
          ViewVerse does not require user registration to browse movies, TV shows, or anime. We use
          privacy-focused analytics (Vercel Analytics and Microsoft Clarity) to understand aggregate
          traffic and improve performance.
        </p>
      </section>

      <section className="info-page-section">
        <h2>2. Local Storage &amp; Caching</h2>
        <p>
          Your browser&apos;s local storage may be used to cache search results and remember popup
          dismissal preferences during your session.
        </p>
      </section>

      <section className="info-page-section">
        <h2>3. Third-Party Links</h2>
        <p>
          External links (including OTT platforms and{" "}
          <a href="https://versestreamapp.com/" target="_blank" rel="noopener noreferrer">
            versestreamapp.com
          </a>
          ) are governed by their respective privacy policies.
        </p>
      </section>

      <section className="info-page-section">
        <h2>4. Contact</h2>
        <p>
          For privacy requests, contact{" "}
          <a href="mailto:support@viewverse.space">support@viewverse.space</a> or{" "}
          <Link href="/contact">view all contact details</Link>.
        </p>
      </section>
    </article>
  );
}
