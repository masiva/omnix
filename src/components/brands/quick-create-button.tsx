"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2 } from "lucide-react";
import { quickCreateBrand } from "@/lib/actions/brand";
import { Button } from "@/components/ui/button";

export function QuickCreateButton(): React.ReactElement {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleQuickCreate(): void {
    startTransition(async () => {
      const result = await quickCreateBrand();
      if (result.success) {
        router.refresh();
      }
    });
  }

  return (
    <Button
      onClick={handleQuickCreate}
      disabled={isPending}
      size="sm"
      id="quick-create-brand"
      className="gap-1.5"
    >
      {isPending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Oluşturuluyor…
        </>
      ) : (
        <>
          <Plus className="h-4 w-4" />
          Yeni Marka
        </>
      )}
    </Button>
  );
}
