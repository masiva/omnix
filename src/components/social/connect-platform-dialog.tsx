"use client";

import { useState } from "react";
import { Loader2, Link as LinkIcon } from "lucide-react";
import { connectSocialAccount } from "@/lib/actions/social-account";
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
import type { Platform } from "@/generated/prisma/client";

// ---- Platform config ----

interface PlatformOption {
  platform: Platform;
  label: string;
  color: string;
  description: string;
  placeholder: string;
}

const PLATFORMS: PlatformOption[] = [
  {
    platform: "INSTAGRAM",
    label: "Instagram",
    color: "#E4405F",
    description: "Fotoğraf ve video paylaşımları",
    placeholder: "@kullanici_adi",
  },
  {
    platform: "FACEBOOK",
    label: "Facebook",
    color: "#1877F2",
    description: "Sayfa ve grup yönetimi",
    placeholder: "SayfaAdi",
  },
  {
    platform: "TWITTER",
    label: "X (Twitter)",
    color: "#14171a",
    description: "Kısa mesaj ve gündemler",
    placeholder: "@kullanici",
  },
  {
    platform: "LINKEDIN",
    label: "LinkedIn",
    color: "#0A66C2",
    description: "Profesyonel ağ ve B2B",
    placeholder: "SirketAdi",
  },
  {
    platform: "TIKTOK",
    label: "TikTok",
    color: "#00f2ea",
    description: "Kısa video içerikleri",
    placeholder: "@kullanici",
  },
  {
    platform: "YOUTUBE",
    label: "YouTube",
    color: "#FF0000",
    description: "Video ve Shorts yayınları",
    placeholder: "@KanalAdi",
  },
  {
    platform: "PINTEREST",
    label: "Pinterest",
    color: "#E60023",
    description: "Görsel keşif ve pin'ler",
    placeholder: "@kullanici",
  },
];

// ---- Component ----

interface ConnectPlatformDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: string;
  connectedPlatforms: Platform[];
  onConnected: () => void;
}

export function ConnectPlatformDialog({
  open,
  onOpenChange,
  brandId,
  connectedPlatforms,
  onConnected,
}: ConnectPlatformDialogProps): React.ReactElement {
  const [step, setStep] = useState<"select" | "username">("select");
  const [selected, setSelected] = useState<PlatformOption | null>(null);
  const [username, setUsername] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset(): void {
    setStep("select");
    setSelected(null);
    setUsername("");
    setError(null);
    setIsConnecting(false);
  }

  function handleClose(value: boolean): void {
    if (!value) reset();
    onOpenChange(value);
  }

  function handleSelectPlatform(platform: PlatformOption): void {
    setSelected(platform);
    setUsername("");
    setError(null);
    setStep("username");
  }

  async function handleConnect(): Promise<void> {
    if (!selected || !username.trim()) return;

    setIsConnecting(true);
    setError(null);

    try {
      const result = await connectSocialAccount(
        brandId,
        selected.platform,
        username.trim()
      );

      if (result.success) {
        handleClose(false);
        onConnected();
      } else {
        setError(result.error ?? "Bağlantı hatası.");
      }
    } catch {
      setError("Bağlantı hatası.");
    } finally {
      setIsConnecting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <LinkIcon className="h-5 w-5" />
            {step === "select" ? "Hesap Bağla" : `${selected?.label} Bağla`}
          </DialogTitle>
          <DialogDescription>
            {step === "select"
              ? "Bağlamak istediğiniz platformu seçin."
              : "Mock kullanıcı adı girin (gerçek OAuth henüz aktif değil)."}
          </DialogDescription>
        </DialogHeader>

        {step === "select" ? (
          <div className="grid grid-cols-2 gap-3 py-2 sm:grid-cols-3">
            {PLATFORMS.map((p) => {
              const isConnected = connectedPlatforms.includes(p.platform);
              return (
                <button
                  key={p.platform}
                  type="button"
                  disabled={isConnected}
                  onClick={() => handleSelectPlatform(p)}
                  className={`group relative flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-all duration-200 ${
                    isConnected
                      ? "cursor-not-allowed border-border/50 opacity-40"
                      : "border-border hover:border-foreground/20 hover:shadow-lg hover:-translate-y-0.5"
                  }`}
                  id={`platform-select-${p.platform.toLowerCase()}`}
                >
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white transition-transform duration-200 group-hover:scale-110"
                    style={{ backgroundColor: p.color }}
                  >
                    {p.label.charAt(0)}
                  </div>
                  <span className="text-xs font-medium">{p.label}</span>
                  <span className="text-[10px] text-muted-foreground leading-tight">
                    {isConnected ? "Zaten bağlı" : p.description}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4 py-2">
            {/* Selected platform preview */}
            <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-white"
                style={{ backgroundColor: selected?.color }}
              >
                {selected?.label.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-medium">{selected?.label}</p>
                <p className="text-xs text-muted-foreground">{selected?.description}</p>
              </div>
            </div>

            {/* Username input */}
            <div className="space-y-2">
              <Label htmlFor="mock-username">Kullanıcı Adı</Label>
              <Input
                id="mock-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={selected?.placeholder ?? "@kullanici"}
                disabled={isConnecting}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter" && username.trim().length >= 2) {
                    void handleConnect();
                  }
                }}
              />
            </div>

            {error && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
        )}

        <DialogFooter>
          {step === "username" && (
            <>
              <Button variant="ghost" onClick={() => setStep("select")} disabled={isConnecting}>
                Geri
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
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
