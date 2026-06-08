import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBrandById } from "@/lib/actions/brand";
import { getPosts } from "@/lib/actions/post";
import { getSocialAccounts } from "@/lib/actions/social-account";
import { PostsClient } from "@/components/posts/posts-client";

export const metadata: Metadata = {
  title: "İçerikler — OmniX",
  description: "Gönderilerinizi oluşturun ve yönetin.",
};

interface PostsPageProps {
  params: Promise<{ id: string }>;
}

export default async function PostsPage({
  params,
}: PostsPageProps): Promise<React.ReactElement> {
  const { id } = await params;
  const brand = await getBrandById(id);

  if (!brand) {
    notFound();
  }

  const [posts, accounts] = await Promise.all([
    getPosts(id),
    getSocialAccounts(id),
  ]);

  // Bağlı hesapları composer'a aktar
  const connectedAccounts = accounts
    .filter((a) => a.isConnected)
    .map((a) => ({
      id: a.id,
      platform: a.platform,
      username: a.username,
    }));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">İçerikler</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {brand.name} markası için gönderiler.
        </p>
      </div>

      <PostsClient
        brandId={brand.id}
        initialPosts={posts}
        connectedAccounts={connectedAccounts}
      />
    </div>
  );
}
