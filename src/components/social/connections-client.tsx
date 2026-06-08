"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Unplug, Plus, ExternalLink, CheckCircle2, AlertTriangle, Info, RefreshCw } from "lucide-react";
import { PlatformIcon } from "@/components/shared/platform-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  connectSocialAccount,
  disconnectSocialAccount,
} from "@/lib/actions/social-account";
import type { SocialAccountItem } from "@/lib/actions/social-account";
import type { Platform } from "@/generated/prisma/client";

// ---- Platform config ----

interface PlatformMeta {
  platform: Platform;
  label: string;
  color: string;
  gradient: string;
  description: string;
  placeholder: string;
  oauthSupported: boolean; // true = gerçek OAuth, false = mock
}

const ALL_PLATFORMS: PlatformMeta[] = [
  {
    platform: "INSTAGRAM",
    label: "Instagram",
    color: "#E4405F",
    gradient: "linear-gradient(135deg, #833AB4, #E4405F, #FCAF45)",
    description: "Fotoğraf ve video paylaşımları",
    placeholder: "@kullanici_adi",
    oauthSupported: true,
  },
  {
    platform: "FACEBOOK",
    label: "Facebook",
    color: "#1877F2",
    gradient: "linear-gradient(135deg, #1877F2, #42a5f5)",
    description: "Sayfa ve grup yönetimi",
    placeholder: "SayfaAdi",
    oauthSupported: true,
  },
  {
    platform: "TWITTER",
    label: "X (Twitter)",
    color: "#000000",
    gradient: "linear-gradient(135deg, #14171a, #657786)",
    description: "Kısa mesaj ve gündemler",
    placeholder: "@kullanici",
    oauthSupported: true,
  },
  {
    platform: "LINKEDIN",
    label: "LinkedIn",
    color: "#0A66C2",
    gradient: "linear-gradient(135deg, #0A66C2, #0e8ad6)",
    description: "Profesyonel ağ ve B2B",
    placeholder: "SirketAdi",
    oauthSupported: false,
  },
  {
    platform: "TIKTOK",
    label: "TikTok",
    color: "#00f2ea",
    gradient: "linear-gradient(135deg, #010101, #00f2ea, #ff0050)",
    description: "Kısa video içerikleri",
    placeholder: "@kullanici",
    oauthSupported: true,
  },
  {
    platform: "YOUTUBE",
    label: "YouTube",
    color: "#FF0000",
    gradient: "linear-gradient(135deg, #FF0000, #cc0000)",
    description: "Video ve Shorts yayınları",
    placeholder: "@KanalAdi",
    oauthSupported: true,
  },
  {
    platform: "PINTEREST",
    label: "Pinterest",
    color: "#E60023",
    gradient: "linear-gradient(135deg, #E60023, #bd081c)",
    description: "Görsel keşif ve pin'ler",
    placeholder: "@kullanici",
    oauthSupported: false,
  },
];

// ---- Component ----

interface ConnectionsClientProps {
  brandId: string;
  initialAccounts: SocialAccountItem[];
}

export function ConnectionsClient({
  brandId,
  initialAccounts,
}: ConnectionsClientProps): React.ReactElement {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Toast/notification state
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Check URL params for OAuth result
  useEffect(() => {
    const success = searchParams.get("success");
    const error = searchParams.get("error");

    if (success === "meta") {
      setSuccessMessage("Facebook ve Instagram hesaplarınız başarıyla bağlandı! 🎉");
      const url = new URL(window.location.href);
      url.searchParams.delete("success");
      window.history.replaceState({}, "", url.toString());
    } else if (success === "meta_fb_only") {
      setSuccessMessage("Facebook hesabınız başarıyla bağlandı! Instagram Business hesabı bulunamadı — Instagram'ı bağlamak için bir Facebook sayfasına bağlı Business veya Creator hesabınız olmalıdır.");
      const url = new URL(window.location.href);
      url.searchParams.delete("success");
      window.history.replaceState({}, "", url.toString());
    } else if (success === "youtube") {
      setSuccessMessage("YouTube kanalınız başarıyla bağlandı! 🎉");
      const url = new URL(window.location.href);
      url.searchParams.delete("success");
      window.history.replaceState({}, "", url.toString());
    } else if (success === "twitter") {
      setSuccessMessage("X (Twitter) hesabınız başarıyla bağlandı! 🎉");
      const url = new URL(window.location.href);
      url.searchParams.delete("success");
      window.history.replaceState({}, "", url.toString());
    } else if (success === "tiktok") {
      setSuccessMessage("TikTok hesabınız başarıyla bağlandı! 🎉");
      const url = new URL(window.location.href);
      url.searchParams.delete("success");
      window.history.replaceState({}, "", url.toString());
    }

    if (error) {
      const errorMessages: Record<string, string> = {
        meta_denied: "Meta hesap bağlantısını reddettiniz.",
        meta_missing_params: "OAuth parametreleri eksik.",
        meta_csrf: "Güvenlik doğrulaması başarısız. Tekrar deneyin.",
        meta_no_brand: "Marka bilgisi bulunamadı.",
        meta_expired: "OAuth oturumu süresi doldu. Lütfen tekrar bağlanmayı deneyin.",
        no_pages: "Yönettiğiniz bir Facebook sayfası bulunamadı. Lütfen facebook.com'dan bir sayfa oluşturun ve Instagram Business hesabınızı bu sayfaya bağlayın.",
        meta_failed: "Meta bağlantısı sırasında bir hata oluştu.",
        youtube_denied: "YouTube hesap bağlantısını reddettiniz.",
        youtube_csrf: "Güvenlik doğrulaması başarısız. Tekrar deneyin.",
        youtube_no_brand: "Marka bilgisi bulunamadı.",
        youtube_failed: "YouTube bağlantısı sırasında bir hata oluştu.",
        twitter_denied: "X hesap bağlantısını reddettiniz.",
        twitter_csrf: "Güvenlik doğrulaması başarısız. Tekrar deneyin.",
        twitter_no_brand: "Marka bilgisi bulunamadı.",
        twitter_failed: "X bağlantısı sırasında bir hata oluştu.",
        tiktok_denied: "TikTok hesap bağlantısını reddettiniz.",
        tiktok_csrf: "Güvenlik doğrulaması başarısız. Tekrar deneyin.",
        tiktok_no_brand: "Marka bilgisi bulunamadı.",
        tiktok_failed: "TikTok bağlantısı sırasında bir hata oluştu.",
      };
      setErrorMessage(errorMessages[error] ?? "Bilinmeyen bir hata oluştu.");
      const url = new URL(window.location.href);
      url.searchParams.delete("error");
      window.history.replaceState({}, "", url.toString());
    }
  }, [searchParams]);

  // Connect dialog (for non-OAuth platforms)
  const [connectPlatform, setConnectPlatform] = useState<PlatformMeta | null>(null);
  const [username, setUsername] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);

  // Disconnect dialog
  const [disconnectAccount, setDisconnectAccount] = useState<SocialAccountItem | null>(null);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  // Map connected accounts by platform
  const [accounts, setAccounts] = useState<SocialAccountItem[]>(initialAccounts);
  const accountMap = new Map<Platform, SocialAccountItem>();
  for (const a of accounts) {
    accountMap.set(a.platform, a);
  }

  const connectedCount = accounts.length;

  // ---- Refresh profile ----
  const [refreshingId, setRefreshingId] = useState<string | null>(null);

  async function handleRefresh(accountId: string, platformLabel: string): Promise<void> {
    setRefreshingId(accountId);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/social-accounts/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Profil güncellenemedi");
      }

      // Update local state with fresh data
      setAccounts((prev) =>
        prev.map((a) =>
          a.id === accountId
            ? {
                ...a,
                displayName: data.account.displayName ?? a.displayName,
                avatarUrl: data.account.avatarUrl ?? a.avatarUrl,
                username: data.account.username ?? a.username,
                followerCount: data.account.followerCount ?? a.followerCount,
              }
            : a
        )
      );

      setSuccessMessage(`${platformLabel} profil bilgileri güncellendi ✅`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Bilinmeyen hata";
      setErrorMessage(`${platformLabel} profili güncellenemedi: ${msg}`);
    } finally {
      setRefreshingId(null);
    }
  }

  // ---- OAuth Connect (Meta) ----
  function startMetaOAuth(): void {
    window.location.href = `/api/auth/meta?brandId=${brandId}`;
  }

  // ---- OAuth Connect (YouTube) ----
  function startYouTubeOAuth(): void {
    window.location.href = `/api/auth/youtube?brandId=${brandId}`;
  }

  // ---- OAuth Connect (Twitter/X) ----
  function startTwitterOAuth(): void {
    window.location.href = `/api/auth/twitter?brandId=${brandId}`;
  }

  // ---- OAuth Connect (TikTok) ----
  function startTikTokOAuth(): void {
    window.location.href = `/api/auth/tiktok?brandId=${brandId}`;
  }

  // ---- Connect (mock for non-OAuth) ----
  function openConnect(meta: PlatformMeta): void {
    // Meta OAuth (Instagram + Facebook)
    if (meta.oauthSupported && (meta.platform === "INSTAGRAM" || meta.platform === "FACEBOOK")) {
      startMetaOAuth();
      return;
    }

    // YouTube OAuth
    if (meta.oauthSupported && meta.platform === "YOUTUBE") {
      startYouTubeOAuth();
      return;
    }

    // Twitter/X OAuth
    if (meta.oauthSupported && meta.platform === "TWITTER") {
      startTwitterOAuth();
      return;
    }

    // TikTok OAuth
    if (meta.oauthSupported && meta.platform === "TIKTOK") {
      startTikTokOAuth();
      return;
    }

    setConnectPlatform(meta);
    setUsername("");
    setConnectError(null);
  }

  async function handleConnect(): Promise<void> {
    if (!connectPlatform || username.trim().length < 2) return;
    setIsConnecting(true);
    setConnectError(null);

    try {
      const result = await connectSocialAccount(brandId, connectPlatform.platform, username.trim());
      if (result.success) {
        setConnectPlatform(null);
        router.refresh();
      } else {
        setConnectError(result.error ?? "Bağlantı hatası.");
      }
    } catch {
      setConnectError("Bağlantı hatası.");
    } finally {
      setIsConnecting(false);
    }
  }

  // ---- Disconnect ----
  async function handleDisconnect(): Promise<void> {
    if (!disconnectAccount) return;
    setIsDisconnecting(true);

    try {
      const result = await disconnectSocialAccount(disconnectAccount.id);
      if (result.success) {
        setDisconnectAccount(null);
        router.refresh();
      }
    } catch {
      // silently handle
    } finally {
      setIsDisconnecting(false);
    }
  }

  function formatFollowers(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
    return String(n);
  }

  function getAccountTypeLabel(platform: Platform, _platformUserId: string, username: string): string {
    if (platform === "INSTAGRAM") {
      return "Business";
    }
    if (platform === "FACEBOOK") {
      // Pages have page IDs (numeric, long), personal profiles also numeric
      // Best heuristic: pages are saved with page name as username, personal profiles too
      // We can check if username starts with @ — but FB doesn't use @
      // Just label based on whether it looks like a page or not
      return username.startsWith("@") ? "Kişisel Hesap" : "Sayfa";
    }
    return "Hesap";
  }

  return (
    <div className="space-y-6">
      {/* Success notification */}
      {successMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {successMessage}
          <button
            type="button"
            className="ml-auto text-emerald-500 hover:text-emerald-400"
            onClick={() => setSuccessMessage(null)}
          >
            ✕
          </button>
        </div>
      )}

      {/* Error notification */}
      {errorMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {errorMessage}
          <button
            type="button"
            className="ml-auto text-destructive hover:opacity-80"
            onClick={() => setErrorMessage(null)}
          >
            ✕
          </button>
        </div>
      )}

      {/* Summary */}
      <p className="text-sm text-muted-foreground">
        {connectedCount > 0
          ? `${connectedCount} / ${ALL_PLATFORMS.length} platform bağlı`
          : "Platformlarınızı bağlayarak başlayın"}
      </p>

      {/* Platform Grid — ALL platforms always visible */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ALL_PLATFORMS.map((meta) => {
          const account = accountMap.get(meta.platform);
          const isConnected = !!account;

          return (
            <div
              key={meta.platform}
              className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 ${
                isConnected
                  ? "border-border bg-card shadow-md hover:shadow-lg"
                  : "border-border/50 bg-card/60 hover:border-border hover:bg-card hover:shadow-md"
              }`}
              id={`platform-card-${meta.platform.toLowerCase()}`}
            >
              {/* Top gradient strip */}
              <div
                className="h-1"
                style={{
                  background: meta.gradient,
                  opacity: isConnected ? 1 : 0.35,
                }}
              />

              {/* Connected badge — top right */}
              {isConnected && (
                <div className="absolute right-4 top-5">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: `${meta.color}18`,
                      color: meta.color,
                    }}
                  >
                    <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                    Bağlı
                  </span>
                </div>
              )}

              <div className="p-6">
                {/* Icon + Title block */}
                <div className="flex flex-col items-center text-center">
                  <div
                    className={`shadow-lg transition-transform duration-300 group-hover:scale-110 ${
                      !isConnected ? "opacity-60 grayscale" : ""
                    }`}
                  >
                    <PlatformIcon platform={meta.platform} size={56} badge />
                  </div>
                  <h3 className="mt-4 text-xl font-bold">{meta.label}</h3>
                  <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                    {meta.description}
                  </p>
                </div>

                {/* Connected state */}
                {isConnected && account ? (
                  <div className="mt-5 space-y-3">
                    {/* Account info with avatar */}
                    <div className="flex items-center gap-3 rounded-xl bg-muted/50 px-4 py-3">
                      {/* Avatar */}
                      {account.avatarUrl ? (
                        <img
                          src={account.avatarUrl}
                          alt={account.displayName ?? account.username}
                          className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-background"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ring-2 ring-background"
                          style={{ backgroundColor: meta.color }}
                        >
                          {(account.displayName ?? account.username).charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          {account.displayName ?? account.username}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="truncate">{account.username}</span>
                          {account.followerCount > 0 && (
                            <>
                              <span>·</span>
                              <span className="shrink-0">{formatFollowers(account.followerCount)} takipçi</span>
                            </>
                          )}
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        {getAccountTypeLabel(meta.platform, account.platformUserId, account.username)}
                      </span>
                    </div>

                    {/* Refresh + Disconnect */}
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex-1 text-muted-foreground hover:text-primary"
                        onClick={() => handleRefresh(account.id, meta.label)}
                        disabled={refreshingId === account.id}
                        id={`refresh-${meta.platform.toLowerCase()}`}
                      >
                        <RefreshCw className={`mr-2 h-4 w-4 ${refreshingId === account.id ? "animate-spin" : ""}`} />
                        {refreshingId === account.id ? "Yenileniyor..." : "Yenile"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex-1 text-muted-foreground hover:text-destructive"
                        onClick={() => setDisconnectAccount(account)}
                        id={`disconnect-${meta.platform.toLowerCase()}`}
                      >
                        <Unplug className="mr-2 h-4 w-4" />
                        Bağlantıyı Kes
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 space-y-3">
                    <Button
                      variant="outline"
                      className="w-full h-11 text-sm font-medium"
                      onClick={() => openConnect(meta)}
                      id={`connect-${meta.platform.toLowerCase()}`}
                    >
                      {meta.oauthSupported ? (
                        <>
                          <ExternalLink className="mr-2 h-4 w-4" />
                          {meta.platform === "YOUTUBE"
                            ? "Google ile Bağlan"
                            : meta.platform === "TWITTER"
                              ? "X ile Bağlan"
                              : meta.platform === "TIKTOK"
                                ? "TikTok ile Bağlan"
                                : "Facebook ile Bağlan"}
                        </>
                      ) : (
                        <>
                          <Plus className="mr-2 h-4 w-4" />
                          Bağla
                        </>
                      )}
                    </Button>
                    {meta.oauthSupported && (
                      <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        {meta.platform === "INSTAGRAM"
                          ? "Instagram, Facebook hesabınız üzerinden bağlanır. İkisi birlikte bağlanacaktır."
                          : meta.platform === "YOUTUBE"
                            ? "YouTube kanalınız Google hesabınız üzerinden bağlanır."
                            : meta.platform === "TWITTER"
                              ? "X hesabınız Twitter üzerinden bağlanır."
                              : meta.platform === "TIKTOK"
                                ? "TikTok hesabınız TikTok üzerinden bağlanır."
                                : "Facebook ve Instagram hesaplarınız birlikte bağlanacaktır."}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ---- Connect Dialog (Mock — for non-OAuth platforms) ---- */}
      <Dialog
        open={!!connectPlatform}
        onOpenChange={(open) => {
          if (!open) setConnectPlatform(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {connectPlatform && (
                <span
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-white"
                  style={{ backgroundColor: connectPlatform.color }}
                >
                  {connectPlatform.label.charAt(0)}
                </span>
              )}
              {connectPlatform?.label} Bağla
            </DialogTitle>
            <DialogDescription>
              Mock kullanıcı adı girin. Gerçek OAuth ileride eklenecek.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div className="space-y-2">
              <Label htmlFor="connect-username">Kullanıcı Adı</Label>
              <Input
                id="connect-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={connectPlatform?.placeholder ?? "@kullanici"}
                disabled={isConnecting}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter" && username.trim().length >= 2) {
                    void handleConnect();
                  }
                }}
              />
            </div>
            {connectError && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {connectError}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setConnectPlatform(null)} disabled={isConnecting}>
              İptal
            </Button>
            <Button
              onClick={handleConnect}
              disabled={isConnecting || username.trim().length < 2}
              id="connect-confirm"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Bağlanıyor…
                </>
              ) : (
                "Bağla"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ---- Disconnect Dialog ---- */}
      <Dialog
        open={!!disconnectAccount}
        onOpenChange={(open) => {
          if (!open) setDisconnectAccount(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive">Bağlantıyı Kes</DialogTitle>
            <DialogDescription>
              <strong>{disconnectAccount?.username}</strong> hesabının bağlantısını
              kesmek istediğinize emin misiniz?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDisconnectAccount(null)} disabled={isDisconnecting}>
              İptal
            </Button>
            <Button
              variant="destructive"
              onClick={handleDisconnect}
              disabled={isDisconnecting}
              id="confirm-disconnect"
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
    </div>
  );
}
