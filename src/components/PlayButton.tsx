"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { triggerSmartlink } from "@/lib/ads";

interface PlayButtonProps {
  movieId: number;
  slug?: string;
}

export default function PlayButton({ movieId, slug }: PlayButtonProps) {
  return (
    <Link
      href={`/play/movie/${slug || movieId}`}
      onClick={() => triggerSmartlink({ force: true })}
      className="btn btn-primary"
      style={{ padding: "14px 40px", border: "none", cursor: "pointer" }}
    >
      <Play size={20} fill="currentColor" />
      Play Now
    </Link>
  );
}
