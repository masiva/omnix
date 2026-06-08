"use client";

import { useState } from "react";
import { Loader2, Unplug } from "lucide-react";
import { disconnectSocialAccount } from "@/lib/actions/social-account";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Platform } from "@/generated/prisma/client";

// ---- Platform config ----

const PLATFORM_META: Record<
  Platform,
  { label: string; color: string; bg: string }
> = {
  INSTAGRAM: { label: "Instagram", color: "#E4405F", bg: "rgba(228,64,95,0.12)" },
  FACEBOOK: { label: "Facebook", color: "#1877F2", bg: "rgba(24,119,242,0.12)" },
  TWITTER: { label: "X (Twitter)", color: "#000000", bg: "rgba(255,255,255,0.08)" },
  LINKEDIN: { label: "LinkedIn", color: "#0A66C2", bg: "rgba(10,102,194,0.12)" },
  TIKTOK: { label: "TikTok", color: "#00f2ea", bg: "rgba(0,242,234,0.10)" },
  YOUTUBE: { label: "YouTube", color: "#FF0000", bg: "rgba(255,0,0,0.10)" },
  PINTEREST: { label: "Pinterest", color: "#E60023", bg: "rgba(230,0,35,0.10)" },
};

interface ConnectedAccountCardProps {
  id: string;
  platform: Platform;
  username: string;
  displayName: string | null;
  followerCount: number;
  onDisconnected: () => void;
}

export function ConnectedAccountCard({
  id,
  platform,
  username,
  displayName,
  followerCount,
  onDisconnected,
}: ConnectedAccountCardProps): React.ReactElement {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const meta = PLATFORM_META[platform];

  async function handleDisconnect(): Promise<void> {
    setIsDisconnecting(true);
    try {
      const result = await disconnectSocialAccount(id);
      if (result.success) {
        setConfirmOpen(false);
        onDisconnected();
      }
    } catch {
      // silently handle
    } finally {
      setIsDisconnecting(false);
    }
  }

  const formattedFollowers =
    followerCount >= 1000
      ? `${(followerCount / 1000).toFixed(1)}K`
      : String(followerCount);

  return (
    <>
      <div
        className="group relative flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:border-border/80 hover:shadow-md"
        id={`connected-account-${id}`}
      >
        {/* Platform dot */}
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white"
          style={{ backgroundColor: meta.color }}
        >
          {meta.label.charAt(0)}
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">{meta.label}</span>
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
              style={{ backgroundColor: meta.bg, color: meta.color }}
            >
              ● Bağlı
            </span>
          </div>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            {username}
            {displayName && displayName !== username.replace("@", "") && (
              <span className="ml-1.5 text-xs opacity-60">({displayName})</span>
            )}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formattedFollowers} takipçi
          </p>
        </div>

        {/* Disconnect */}
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
          onClick={() => setConfirmOpen(true)}
          id={`disconnect-${id}`}
        >
          <Unplug className="mr-1.5 h-3.5 w-3.5" />
          Kes
        </Button>
      </div>

      {/* Confirm dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive">Bağlantıyı Kes</DialogTitle>
            <DialogDescription>
              <strong>{username}</strong> ({meta.label}) hesabının bağlantısını
              kesmek istediğinize emin misiniz? Bu işlem geri alınabilir.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setConfirmOpen(false)}
              disabled={isDisconnecting}
            >
              İptal
            </Button>
            <Button
              variant="destructive"
              onClick={handleDisconnect}
              disabled={isDisconnecting}
              id={`confirm-disconnect-${id}`}
            >
              {isDisconnecting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Kesiliyor…
                </>
              ) : (
                "Bağlantıyı Kes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
