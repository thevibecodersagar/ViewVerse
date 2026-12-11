"use client";

import { useRouter } from "next/navigation";
import { Play } from "lucide-react";
import { SMARTLINK_URL } from "@/lib/ads";

interface PlayButtonProps {
  movieId: number;
  slug?: string;
}

export default function PlayButton({ movieId, slug }: PlayButtonProps) {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();

    // Open Smartlink ad in new tab
    window.open(SMARTLINK_URL, "_blank");

    // Route background tab to video player page
    router.push(`/play/movie/${slug || movieId}`);
  };

  return (
    <button
      onClick={handleClick}
      className="btn btn-primary"
      style={{ padding: "14px 40px", border: "none", cursor: "pointer" }}
    >
      <Play size={20} fill="currentColor" />
      Play Now
    </button>
  );
}
