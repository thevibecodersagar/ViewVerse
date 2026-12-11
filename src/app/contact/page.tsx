import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact ViewVerse",
  description:
    "Contact ViewVerse support via email (support@viewverse.space), phone (+91-11-4000-0000), or Telegram.",
  alternates: { canonical: "https://viewverse.space/contact" },
};

export default function ContactPage() {
  return (
    <article className="info-page-container">
      <h1 className="info-page-title">Contact Us</h1>
      <p className="info-page-lead">
        Need help, want to report an issue, or have a business inquiry for ViewVerse? Reach us
        directly through any of the channels below.
      </p>

      <div className="info-contact-grid">
        <div className="info-contact-card">
          <Mail size={20} />
          <h2>Email Support</h2>
          <a href="mailto:support@viewverse.space">support@viewverse.space</a>
        </div>

        <div className="info-contact-card">
          <Phone size={20} />
          <h2>Telephone</h2>
          <a href="tel:+911140000000">+91-11-4000-0000</a>
        </div>

        <div className="info-contact-card">
          <MapPin size={20} />
          <h2>Address</h2>
          <p>Connaught Place, New Delhi, DL 110001, India</p>
        </div>

        <div className="info-contact-card">
          <MessageCircle size={20} />
          <h2>Community</h2>
          <a href="https://t.me/viewverseofficial" target="_blank" rel="noopener noreferrer">
            Telegram (@viewverseofficial)
          </a>
        </div>
      </div>

      <p className="info-page-note">
        Please also review our <Link href="/terms">Terms of Service</Link> and{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </article>
  );
}
