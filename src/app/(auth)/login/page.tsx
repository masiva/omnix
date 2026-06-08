"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Mail, Lock, Loader2 } from "lucide-react";
import { login } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthActionResult } from "@/types/auth";

const initialState: AuthActionResult = {
  success: false,
  error: null,
};

export default function LoginPage(): React.ReactElement {
  const [state, formAction, isPending] = useActionState(login, initialState);

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="space-y-1 text-center">
        <h2 className="text-2xl font-bold tracking-tight">Giriş Yap</h2>
        <p className="text-sm text-muted-foreground">
          Hesabınıza giriş yaparak devam edin
        </p>
      </div>

      {/* Error */}
      {state.error && (
        <div
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          role="alert"
          id="login-error"
        >
          {state.error}
        </div>
      )}

      {/* Form */}
      <form action={formAction} className="space-y-4">
        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="login-email">E-posta</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="login-email"
              name="email"
              type="email"
              placeholder="ornek@email.com"
              required
              autoComplete="email"
              disabled={isPending}
              className="pl-10"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">Şifre</Label>
            <Link
              href="/login"
              className="text-xs text-muted-foreground transition-colors hover:text-primary"
              id="login-forgot-password"
              tabIndex={-1}
            >
              Şifremi unuttum
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="login-password"
              name="password"
              type="password"
              placeholder="••••••••"
              required
              minLength={6}
              autoComplete="current-password"
              disabled={isPending}
              className="pl-10"
            />
          </div>
        </div>

        {/* Submit */}
        <Button
          type="submit"
          className="w-full"
          disabled={isPending}
          id="login-submit"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Giriş yapılıyor…
            </>
          ) : (
            "Giriş Yap"
          )}
        </Button>
      </form>

      {/* Register link */}
      <p className="text-center text-sm text-muted-foreground">
        Hesabınız yok mu?{" "}
        <Link
          href="/register"
          className="font-medium text-primary transition-colors hover:text-primary/80"
          id="login-register-link"
        >
          Kayıt olun →
        </Link>
      </p>
    </div>
  );
}
