"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AuthState, AuthUser } from "@/types/auth";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";

export function useAuth(): AuthState & { refresh: () => Promise<void> } {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUser = useCallback(async (): Promise<void> => {
    try {
      const supabase = createClient();
      const {
        data: { user: supaUser },
      } = await supabase.auth.getUser();

      if (supaUser) {
        setUser({
          id: supaUser.id,
          email: supaUser.email ?? "",
          name: (supaUser.user_metadata?.["name"] as string) ?? null,
          avatarUrl: (supaUser.user_metadata?.["avatar_url"] as string) ?? null,
        });
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUser();

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email ?? "",
          name: (session.user.user_metadata?.["name"] as string) ?? null,
          avatarUrl:
            (session.user.user_metadata?.["avatar_url"] as string) ?? null,
        });
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchUser]);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    refresh: fetchUser,
  };
}
