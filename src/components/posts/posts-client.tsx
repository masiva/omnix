"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PostCard } from "@/components/posts/post-card";
import { PostComposer } from "@/components/posts/post-composer";
import type { PostItem } from "@/lib/actions/post";
import type { PostStatus, Platform } from "@/generated/prisma/client";

// ---- Types ----

interface ConnectedAccount {
  id: string;
  platform: Platform;
  username: string;
}

interface PostsClientProps {
  brandId: string;
  initialPosts: PostItem[];
  connectedAccounts: ConnectedAccount[];
}

// ---- Filter tabs ----

type FilterTab = "ALL" | PostStatus;

const TABS: { value: FilterTab; label: string }[] = [
  { value: "ALL", label: "Tümü" },
  { value: "DRAFT", label: "Taslak" },
  { value: "SCHEDULED", label: "Zamanlanmış" },
  { value: "PUBLISHED", label: "Yayınlandı" },
];

// ---- Component ----

export function PostsClient({
  brandId,
  initialPosts,
  connectedAccounts,
}: PostsClientProps): React.ReactElement {
  const router = useRouter();
  const [composerOpen, setComposerOpen] = useState(false);
  const [filter, setFilter] = useState<FilterTab>("ALL");

  const filteredPosts =
    filter === "ALL"
      ? initialPosts
      : initialPosts.filter((p) => p.status === filter);

  function handleRefresh(): void {
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {/* Header: tabs + new button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-lg bg-muted/50 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                filter === tab.value
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              id={`filter-${tab.value.toLowerCase()}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Button size="sm" onClick={() => setComposerOpen(true)} id="new-post-btn">
          <Plus className="mr-1.5 h-4 w-4" />
          Yeni Gönderi
        </Button>
      </div>

      {/* Posts grid */}
      {filteredPosts.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              id={post.id}
              content={post.content}
              status={post.status}
              platform={post.platform}
              socialAccountUsername={post.socialAccount?.username ?? null}
              scheduledAt={post.scheduledAt}
              createdAt={post.createdAt}
              onDeleted={handleRefresh}
              onEdit={() => {
                // TODO: edit modal
              }}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <FileText className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">
            {filter === "ALL" ? "Henüz gönderi yok" : `${TABS.find((t) => t.value === filter)?.label} gönderi yok`}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            İlk gönderinizi oluşturarak sosyal medya içeriklerinizi planlamaya başlayın.
          </p>
          <Button onClick={() => setComposerOpen(true)} className="mt-6" id="create-first-post">
            <Plus className="mr-1.5 h-4 w-4" />
            İlk Gönderinizi Oluşturun
          </Button>
        </div>
      )}

      {/* Composer */}
      <PostComposer
        open={composerOpen}
        onOpenChange={setComposerOpen}
        brandId={brandId}
        connectedAccounts={connectedAccounts}
        onCreated={handleRefresh}
      />
    </div>
  );
}
