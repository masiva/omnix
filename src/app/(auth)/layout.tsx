import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Giriş — OmniX",
  description: "OmniX hesabınıza giriş yapın veya yeni hesap oluşturun.",
};

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({
  children,
}: AuthLayoutProps): React.ReactElement {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12">
      {/* Background gradient effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-1/4 -top-1/4 h-[600px] w-[600px] rounded-full bg-primary/10 blur-[128px]" />
        <div className="absolute -bottom-1/4 -right-1/4 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[100px]" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-md">
        {/* OmniX Logo */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg shadow-primary/20">
            <span className="text-lg font-bold text-primary-foreground">O</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight">OmniX</h1>
        </div>

        {/* Auth form container */}
        <div className="rounded-2xl border border-border/50 bg-card/80 p-6 shadow-xl backdrop-blur-sm sm:p-8">
          {children}
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-muted-foreground">
          © 2026 OmniX. Tüm hakları saklıdır.
        </p>
      </div>
    </div>
  );
}
