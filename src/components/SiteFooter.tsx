import Link from "next/link";
import { Mail, Phone } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer className="site-footer" aria-label="Site footer">
      <div className="site-footer-grid">
        <div className="site-footer-brand">
          <div className="site-footer-logo">ViewVerse</div>
          <p className="site-footer-tagline">
            Browse trending movies, TV shows, anime, and web series across 28+ OTT platforms on{" "}
            <a href="https://viewverse.space">viewverse.space</a>.
          </p>
          <div className="site-footer-contacts">
            <a href="mailto:support@viewverse.space" className="site-footer-contact-link">
              <Mail size={14} />
              <span>support@viewverse.space</span>
            </a>
            <a href="tel:+911140000000" className="site-footer-contact-link">
              <Phone size={14} />
              <span>+91-11-4000-0000</span>
            </a>
          </div>
        </div>

        <nav className="site-footer-links" aria-label="Company and legal">
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/terms">Terms of Service</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/providers">OTT Platforms</Link>
          <Link href="/llms.txt">llms.txt</Link>
        </nav>
      </div>

      <div className="site-footer-bottom">
        <span>© 2026 ViewVerse (viewverse.space). All rights reserved.</span>
        <span>New Delhi, India</span>
      </div>
    </footer>
  );
}
