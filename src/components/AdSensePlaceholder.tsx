"use client";

interface AdSenseProps {
  slotId?: string;
  format?: "leaderboard" | "rectangle" | "in-article";
  className?: string;
}

/**
 * Avoids rendering empty dashed "Advertisement / Reserved Area" dummy boxes
 * during Google AdSense review or before real numeric ad unit IDs are configured.
 * Google Auto Ads (via adsbygoogle.js in layout.tsx) handles placements automatically.
 */
export function AdSensePlaceholder({
  slotId: _slotId,
  format: _format,
  className: _className,
}: AdSenseProps) {
  return null;
}
