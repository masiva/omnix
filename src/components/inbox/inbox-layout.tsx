"use client";

import { useEffect, useState } from "react";
import {
  Inbox,
  Search,
  MessageSquare,
  Mail,
  User,
  Send,
  ArrowLeft,
  CheckCircle,
  Clock,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { Platform } from "@/generated/prisma/client";
import { generateMockInbox, type InboxMessageItem } from "@/lib/mock/inbox";

interface InboxLayoutProps {
  brandId: string;
}

const PLATFORM_META: Record<
  Platform,
  { label: string; color: string; gradient: string }
> = {
  INSTAGRAM: {
    platform: "INSTAGRAM",
    label: "Instagram",
    color: "#E4405F",
    gradient: "linear-gradient(135deg, #833AB4, #E4405F, #FCAF45)",
  } as any,
  FACEBOOK: {
    platform: "FACEBOOK",
    label: "Facebook",
    color: "#1877F2",
    gradient: "linear-gradient(135deg, #1877F2, #42a5f5)",
  } as any,
  TWITTER: {
    platform: "TWITTER",
    label: "X (Twitter)",
    color: "#657786",
    gradient: "linear-gradient(135deg, #14171a, #657786)",
  } as any,
  LINKEDIN: {
    platform: "LINKEDIN",
    label: "LinkedIn",
    color: "#0A66C2",
    gradient: "linear-gradient(135deg, #0A66C2, #0e8ad6)",
  } as any,
  TIKTOK: {
    platform: "TIKTOK",
    label: "TikTok",
    color: "#000000",
    gradient: "linear-gradient(135deg, #010101, #00f2ea, #ff0050)",
  } as any,
  YOUTUBE: {
    platform: "YOUTUBE",
    label: "YouTube",
    color: "#FF0000",
    gradient: "linear-gradient(135deg, #FF0000, #cc0000)",
  } as any,
  PINTEREST: {
    platform: "PINTEREST",
    label: "Pinterest",
    color: "#E60023",
    gradient: "linear-gradient(135deg, #E60023, #bd081c)",
  } as any,
};

export function InboxLayout({ brandId }: InboxLayoutProps): React.ReactElement {
  // Inbox data state
  const [messages, setMessages] = useState<InboxMessageItem[]>([]);
  const [selectedMsgId, setSelectedMsgId] = useState<string | null>(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [activeType, setActiveType] = useState<"ALL" | "UNREAD" | "COMMENT" | "DM">("ALL");
  const [activePlatform, setActivePlatform] = useState<"ALL" | Platform>("ALL");

  // Mobile layout state ("LIST" or "DETAIL")
  const [mobilePanel, setMobilePanel] = useState<"LIST" | "DETAIL">("LIST");

  // Reply text state
  const [replyText, setReplyText] = useState("");

  // Initialize
  useEffect(() => {
    setMessages(generateMockInbox());
  }, []);

  const selectedMessage = messages.find((m) => m.id === selectedMsgId) || null;

  // Mark selected message as read automatically when clicked
  useEffect(() => {
    if (selectedMsgId) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === selectedMsgId ? { ...msg, isRead: true } : msg
        )
      );
    }
  }, [selectedMsgId]);

  // Filter messages based on search query, platform, and type filters
  const filteredMessages = messages.filter((msg) => {
    const matchesSearch =
      msg.senderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesPlatform = activePlatform === "ALL" || msg.platform === activePlatform;

    let matchesType = true;
    if (activeType === "UNREAD") matchesType = !msg.isRead;
    if (activeType === "COMMENT") matchesType = msg.type === "COMMENT";
    if (activeType === "DM") matchesType = msg.type === "DM" || msg.type === "MENTION";

    return matchesSearch && matchesPlatform && matchesType;
  });

  // Calculate stats
  const unreadCount = messages.filter((m) => !m.isRead).length;

  // Handle message click
  function handleSelectMessage(id: string): void {
    setSelectedMsgId(id);
    setMobilePanel("DETAIL");
  }

  // Handle sending a reply (Simulated)
  function handleSendReply(): void {
    if (!replyText.trim() || !selectedMsgId) return;

    const newReply = {
      id: `rep_msg_user_${Date.now()}`,
      sender: "Siz (OmniX)",
      content: replyText.trim(),
      createdAt: new Date(),
      isUser: true,
    };

    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id === selectedMsgId) {
          return {
            ...msg,
            replies: [...msg.replies, newReply],
          };
        }
        return msg;
      })
    );

    setReplyText("");
  }

  // Toggle read/unread state manually
  function toggleReadStatus(id: string): void {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === id ? { ...msg, isRead: !msg.isRead } : msg
      )
    );
  }

  function getPlatformColor(platform: Platform): string {
    return PLATFORM_META[platform]?.color || "hsl(var(--muted-foreground))";
  }

  function formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function formatDate(date: Date): string {
    const d = new Date(date);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) {
      return formatTime(d);
    }
    return d.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "short",
    });
  }

  return (
    <div className="flex h-[calc(100vh-10rem)] overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      {/* --- PANEL 1: LEFT SIDE (MESSAGE LIST) --- */}
      <div
        className={cn(
          "w-full md:w-80 lg:w-96 flex flex-col shrink-0 border-r border-border bg-card/50",
          mobilePanel === "DETAIL" ? "hidden md:flex" : "flex"
        )}
      >
        {/* Search Header */}
        <div className="p-4 space-y-3 border-b border-border bg-muted/20">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Mesajlarda ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-card h-9 text-sm"
            />
          </div>

          {/* Type Filters */}
          <div className="flex items-center gap-1 bg-muted/65 p-0.5 rounded-lg border border-border/40">
            {(["ALL", "UNREAD", "COMMENT", "DM"] as const).map((type) => {
              const labels = {
                ALL: "Tümü",
                UNREAD: `Okunmamış${unreadCount > 0 ? ` (${unreadCount})` : ""}`,
                COMMENT: "Yorumlar",
                DM: "DM'ler",
              };
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setActiveType(type)}
                  className={cn(
                    "flex-1 text-[11px] font-semibold py-1 rounded-md transition-all duration-150",
                    activeType === type
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {labels[type]}
                </button>
              );
            })}
          </div>

          {/* Platform Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            <button
              type="button"
              onClick={() => setActivePlatform("ALL")}
              className={cn(
                "px-2.5 py-1 text-[10px] font-bold rounded-full border transition-all shrink-0",
                activePlatform === "ALL"
                  ? "bg-primary/10 border-primary text-primary"
                  : "border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground"
              )}
            >
              Tümü
            </button>
            {(["INSTAGRAM", "FACEBOOK", "TWITTER", "LINKEDIN", "TIKTOK"] as Platform[]).map(
              (p) => {
                const meta = PLATFORM_META[p];
                const active = activePlatform === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setActivePlatform(p)}
                    className={cn(
                      "px-2.5 py-1 text-[10px] font-bold rounded-full border transition-all shrink-0 flex items-center gap-1",
                      active
                        ? "bg-primary/10 border-primary text-primary"
                        : "border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: meta?.color }}
                    />
                    {meta?.label}
                  </button>
                );
              }
            )}
          </div>
        </div>

        {/* Scrollable Message List */}
        <div className="flex-1 overflow-y-auto divide-y divide-border/60 custom-scrollbar">
          {filteredMessages.map((msg) => {
            const isSelected = selectedMsgId === msg.id;
            const platformColor = getPlatformColor(msg.platform);

            return (
              <div
                key={msg.id}
                onClick={() => handleSelectMessage(msg.id)}
                className={cn(
                  "p-4 cursor-pointer transition-colors relative flex items-start gap-3 select-none hover:bg-muted/30",
                  isSelected ? "bg-muted/60 hover:bg-muted/65" : "",
                  !msg.isRead ? "bg-primary/5" : ""
                )}
              >
                {/* Platform color left border for unread */}
                {!msg.isRead && (
                  <span
                    className="absolute left-0 top-0 bottom-0 w-0.5"
                    style={{ backgroundColor: platformColor }}
                  />
                )}

                {/* Avatar / Profile Icon */}
                <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center shrink-0 border border-border/60">
                  <User className="h-4 w-4 text-muted-foreground" />
                </div>

                {/* Message body snippet */}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p
                      className={cn(
                        "truncate text-sm text-foreground",
                        !msg.isRead ? "font-bold text-foreground" : "font-medium text-foreground/80"
                      )}
                    >
                      {msg.senderName}
                    </p>
                    <span className="text-[10px] text-muted-foreground shrink-0">
                      {formatDate(msg.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={cn(
                        "text-xs truncate",
                        !msg.isRead ? "font-semibold text-foreground/90" : "text-muted-foreground"
                      )}
                    >
                      {msg.content}
                    </p>

                    {/* Platform dot & message type tag */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: platformColor }}
                      />
                      <span className="text-[9px] uppercase font-semibold text-muted-foreground/80 bg-muted/60 px-1 rounded-sm">
                        {msg.type}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredMessages.length === 0 && (
            <div className="p-8 text-center text-muted-foreground flex flex-col items-center justify-center h-48 space-y-3">
              <Inbox className="h-8 w-8 text-muted-foreground/45" />
              <div>
                <p className="text-sm font-semibold">Gelen kutusu boş</p>
                <p className="text-xs text-muted-foreground/75 mt-0.5">
                  Filtrelerinize uygun mesaj bulunamadı.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- PANEL 2: RIGHT SIDE (DETAIL / TIMELINE) --- */}
      <div
        className={cn(
          "flex-1 flex flex-col bg-card",
          mobilePanel === "LIST" ? "hidden md:flex" : "flex"
        )}
      >
        {selectedMessage ? (
          <>
            {/* Detail Header */}
            <div className="p-4 border-b border-border bg-muted/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {/* Back Button (Mobile only) */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden h-8 w-8"
                  onClick={() => setMobilePanel("LIST")}
                  aria-label="Geri"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>

                {/* Sender details */}
                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center border border-border/80">
                  <User className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {selectedMessage.senderName}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: getPlatformColor(selectedMessage.platform) }}
                    />
                    <span className="font-semibold text-primary/90">
                      {PLATFORM_META[selectedMessage.platform]?.label}
                    </span>
                    <span>·</span>
                    <span className="capitalize">{selectedMessage.type.toLowerCase()}</span>
                  </div>
                </div>
              </div>

              {/* Header actions */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleReadStatus(selectedMessage.id)}
                className="text-xs text-muted-foreground hover:text-foreground h-8"
              >
                <CheckCircle className="mr-1.5 h-3.5 w-3.5" />
                {selectedMessage.isRead ? "Okunmadı İşaretle" : "Okundu İşaretle"}
              </Button>
            </div>

            {/* Message Details / History */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 custom-scrollbar">
              {/* Optional: Original post comment preview */}
              {selectedMessage.postPreview && (
                <div className="rounded-xl border border-border/80 bg-muted/20 p-4 max-w-lg space-y-2">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-wide">
                    <ExternalLink className="h-3 w-3" />
                    Gönderiye Yapılan Yorum
                  </div>
                  <div className="flex gap-3">
                    {selectedMessage.postPreview.image && (
                      <img
                        src={selectedMessage.postPreview.image}
                        alt="Gönderi"
                        className="h-12 w-12 rounded-lg object-cover border border-border/40 shrink-0"
                      />
                    )}
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {selectedMessage.postPreview.content}
                    </p>
                  </div>
                </div>
              )}

              {/* Message timeline bubble */}
              <div className="space-y-4">
                {/* Sender Bubble */}
                <div className="flex items-start gap-3 max-w-2xl">
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center border border-border/60 shrink-0">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <div className="rounded-2xl rounded-tl-none bg-muted/40 border border-border/50 px-4 py-3">
                      <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
                        {selectedMessage.content}
                      </p>
                    </div>
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1 px-1">
                      <Clock className="h-3 w-3" />
                      {new Date(selectedMessage.createdAt).toLocaleString("tr-TR")}
                    </span>
                  </div>
                </div>

                {/* Replied Timeline bubbles */}
                {selectedMessage.replies.map((reply) => (
                  <div
                    key={reply.id}
                    className={cn(
                      "flex items-start gap-3 max-w-2xl mt-4",
                      reply.isUser ? "ml-auto flex-row-reverse" : ""
                    )}
                  >
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center border border-border/60 shrink-0">
                      <User className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="space-y-1">
                      <div
                        className={cn(
                          "rounded-2xl px-4 py-3 border",
                          reply.isUser
                            ? "bg-primary text-primary-foreground border-transparent rounded-tr-none"
                            : "bg-muted/40 border-border/50 rounded-tl-none"
                        )}
                      >
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                          {reply.content}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "text-[10px] text-muted-foreground flex items-center gap-1 px-1",
                          reply.isUser ? "justify-end" : ""
                        )}
                      >
                        <Clock className="h-3 w-3" />
                        {new Date(reply.createdAt).toLocaleString("tr-TR")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reply Input Box */}
            <div className="p-4 border-t border-border bg-muted/15 flex items-end gap-3">
              <Textarea
                placeholder="Cevap yazın..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={2}
                className="resize-none bg-card text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendReply();
                  }
                }}
              />
              <Button
                size="icon"
                disabled={!replyText.trim()}
                onClick={handleSendReply}
                className="shrink-0 h-10 w-10"
                id="inbox-reply-send"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </>
        ) : (
          // Empty State
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8 text-center bg-card">
            <Inbox className="h-12 w-12 text-muted-foreground/35 mb-4" />
            <h3 className="text-base font-bold text-foreground">
              Tüm mesajlarınız burada görünecek
            </h3>
            <p className="text-xs text-muted-foreground/80 mt-1 max-w-xs leading-relaxed">
              Soldaki listeden bir mesaj seçerek konuşma geçmişini görebilir ve cevap yazabilirsiniz.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
