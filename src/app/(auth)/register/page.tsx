"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Mail, Lock, User, Building2, Loader2 } from "lucide-react";
import { register } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthActionResult } from "@/types/auth";

const initialState: AuthActionResult = {
  success: false,
  error: null,
};

export default function RegisterPage(): React.ReactElement {
  const [state, formAction, isPending] = useActionState(
    register,
    initialState
  );

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="space-y-1 text-center">
        <h2 className="text-2xl font-bold tracking-tight">Hesap Oluştur</h2>
        <p className="text-sm text-muted-foreground">
          OmniX ile sosyal medyanızı yönetmeye başlayın
        </p>
      </div>

      {/* Error */}
      {state.error && (
        <div
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          role="alert"
          id="register-error"
        >
          {state.error}
        </div>
      )}

      {/* Form */}
      <form action={formAction} className="space-y-4">
        {/* Name */}
        <div className="space-y-2">
          <Label htmlFor="register-name">Ad Soyad</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="register-name"
              name="name"
              type="text"
              placeholder="Adınız Soyadınız"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              disabled={isPending}
              className="pl-10"
            />
          </div>
        </div>

        {/* Organization */}
        <div className="space-y-2">
          <Label htmlFor="register-org">Ajans / Şirket Adı</Label>
          <div className="relative">
            <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="register-org"
              name="organizationName"
              type="text"
              placeholder="Ajansınızın adı"
              required
              minLength={2}
              maxLength={100}
              autoComplete="organization"
              disabled={isPending}
              className="pl-10"
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="register-email">E-posta</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="register-email"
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
          <Label htmlFor="register-password">Şifre</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="register-password"
              name="password"
              type="password"
              placeholder="En az 6 karakter"
              required
              minLength={6}
              maxLength={72}
              autoComplete="new-password"
              disabled={isPending}
              className="pl-10"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            En az 6 karakter olmalıdır.
          </p>
        </div>

        {/* Submit */}
        <Button
          type="submit"
          className="w-full"
          disabled={isPending}
          id="register-submit"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Hesap oluşturuluyor…
            </>
          ) : (
            "Hesap Oluştur"
          )}
        </Button>
      </form>

      {/* Login link */}
      <p className="text-center text-sm text-muted-foreground">
        Zaten hesabınız var mı?{" "}
        <Link
          href="/login"
          className="font-medium text-primary transition-colors hover:text-primary/80"
          id="register-login-link"
        >
          Giriş yapın →
        </Link>
      </p>
    </div>
  );
}
