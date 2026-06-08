"use client";

import { FaInstagram, FaFacebook, FaLinkedinIn, FaTiktok, FaYoutube, FaPinterestP } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import type { IconType } from "react-icons";

// ---- Config ----

interface PlatformConfig {
  icon: IconType;
  color: string;
  gradient?: string;
  label: string;
}

const PLATFORM_MAP: Record<string, PlatformConfig> = {
  INSTAGRAM: {
    icon: FaInstagram,
    color: "#E4405F",
    gradient: "linear-gradient(135deg, #f9ce34, #ee2a7b, #6228d7)",
    label: "Instagram",
  },
  FACEBOOK: {
    icon: FaFacebook,
    color: "#1877F2",
    label: "Facebook",
  },
  TWITTER: {
    icon: FaXTwitter,
    color: "#536471",
    label: "X",
  },
  LINKEDIN: {
    icon: FaLinkedinIn,
    color: "#0A66C2",
    label: "LinkedIn",
  },
  TIKTOK: {
    icon: FaTiktok,
    color: "#69C9D0",
    label: "TikTok",
  },
  YOUTUBE: {
    icon: FaYoutube,
    color: "#FF0000",
    label: "YouTube",
  },
  PINTEREST: {
    icon: FaPinterestP,
    color: "#E60023",
    label: "Pinterest",
  },
};

// ---- Component ----

interface PlatformIconProps {
  platform: string;
  size?: number;
  className?: string;
  /** Show as a colored square badge with white icon inside */
  badge?: boolean;
  /** Badge border radius class override */
  badgeClass?: string;
}

/**
 * Renders a platform-specific icon with proper brand color.
 *
 * - Default: colored icon on transparent bg
 * - badge=true: white icon on colored (or gradient for IG) background
 */
export function PlatformIcon({
  platform,
  size = 24,
  className = "",
  badge = false,
  badgeClass,
}: PlatformIconProps): React.ReactElement {
  const config = PLATFORM_MAP[platform.toUpperCase()];

  if (!config) {
    // Fallback — first letter in a circle
    return (
      <span
        className={`inline-flex items-center justify-center rounded-xl bg-muted text-muted-foreground font-bold ${className}`}
        style={{ width: size, height: size, fontSize: size * 0.45 }}
      >
        {platform.charAt(0).toUpperCase()}
      </span>
    );
  }

  const Icon = config.icon;
  const iconSize = badge ? size * 0.55 : size;

  if (badge) {
    return (
      <span
        className={`inline-flex items-center justify-center text-white ${badgeClass ?? "rounded-2xl"} ${className}`}
        style={{
          width: size,
          height: size,
          background: config.gradient ?? config.color,
        }}
      >
        <Icon size={iconSize} />
      </span>
    );
  }

  // Plain colored icon
  return (
    <Icon
      size={iconSize}
      className={className}
      style={{ color: config.color }}
    />
  );
}

/** Get the brand color for a platform */
export function getPlatformColor(platform: string): string {
  return PLATFORM_MAP[platform.toUpperCase()]?.color ?? "#888888";
}

/** Get the label for a platform */
export function getPlatformLabel(platform: string): string {
  return PLATFORM_MAP[platform.toUpperCase()]?.label ?? platform;
}
