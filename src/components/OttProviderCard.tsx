"use client";

import Link from "next/link";
import { OTTProvider, getImageUrl } from "@/lib/tmdb";
import { providerPath } from "@/lib/seo";
import { triggerSmartlink } from "@/lib/ads";

interface OttProviderCardProps {
  provider: OTTProvider;
  size?: "slider" | "grid";
}

export default function OttProviderCard({ provider, size = "slider" }: OttProviderCardProps) {
  const isGrid = size === "grid";

  return (
    <Link
      href={providerPath(provider)}
      onClick={() => triggerSmartlink()}
      className="ott-card"
      style={{
        ...(isGrid ? { width: "100%", height: "140px" } : {}),
        "--hover-glow": provider.brandColor,
      } as React.CSSProperties}
      draggable={false}
    >
      <img
        src={getImageUrl(provider.logo, "w200")}
        alt={provider.name}
        className="ott-logo-img"
        style={isGrid ? { width: "64px", height: "64px" } : undefined}
        draggable={false}
      />
      <span className="ott-card-name" style={isGrid ? { fontSize: "14px" } : undefined}>
        {provider.name}
      </span>
    </Link>
  );
}

