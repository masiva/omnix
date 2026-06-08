import Link from "next/link";
import type { Metadata } from "next";
import {
  CalendarDays,
  BarChart3,
  MessageSquare,
  Building2,
  Bot,
  FileText,
  ArrowRight,
  Play,
  CheckCircle2,
  Link as LinkIcon,
  PenLine,
  TrendingUp,
} from "lucide-react";
import {
  FadeIn,
  AnimatedCounter,
  NavbarWrapper,
} from "@/components/landing/landing-animations";

export const metadata: Metadata = {
  title: "OmniX — Sosyal Medya Yönetim Platformu",
  description:
    "Tüm sosyal medya hesaplarınızı tek yerden planlayın, yayınlayın ve analiz edin. Dijital ajanslar için tasarlandı.",
};

/* ─────────────────── ICON DATA ─────────────────── */

const FEATURES = [
  {
    icon: CalendarDays,
    title: "İçerik Planlama",
    desc: "Takvim görünümüyle gönderilerinizi planlayın ve zamanlayın.",
  },
  {
    icon: BarChart3,
    title: "Detaylı Analitik",
    desc: "Her platformun performansını gerçek zamanlı takip edin.",
  },
  {
    icon: MessageSquare,
    title: "Birleşik Inbox",
    desc: "Tüm mesaj ve yorumlarınızı tek yerden yanıtlayın.",
  },
  {
    icon: Building2,
    title: "Çoklu Marka",
    desc: "Sınırsız marka ve müşteri yönetin.",
  },
  {
    icon: Bot,
    title: "AI Asistan",
    desc: "Yapay zeka ile içerik önerileri alın.",
    badge: "Yakında",
  },
  {
    icon: FileText,
    title: "Raporlama",
    desc: "Müşterilerinize profesyonel raporlar sunun.",
    badge: "Yakında",
  },
];

const STATS = [
  { value: 500, suffix: "+", label: "Marka" },
  { value: 10000, suffix: "+", label: "Gönderi" },
  { value: 50, suffix: "+", label: "Ajans" },
  { value: 99, suffix: "", label: "Uptime" },
];

const STEPS = [
  {
    num: 1,
    title: "Hesaplarınızı bağlayın",
    desc: "Instagram, Facebook, X, LinkedIn ve TikTok hesaplarınızı tek tıkla bağlayın.",
    icon: LinkIcon,
  },
  {
    num: 2,
    title: "İçerik oluşturun",
    desc: "Güçlü editörle içerik oluşturun, zamanlayın ve birden fazla platforma aynı anda yayınlayın.",
    icon: PenLine,
  },
  {
    num: 3,
    title: "Analiz edin ve büyüyün",
    desc: "Detaylı analitik ve raporlarla performansınızı takip edin, stratejinizi optimize edin.",
    icon: TrendingUp,
  },
];

/* ── Platform SVG Icons ── */

function InstagramIcon({ className }: { className?: string }): React.ReactElement {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }): React.ReactElement {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function XTwitterIcon({ className }: { className?: string }): React.ReactElement {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }): React.ReactElement {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }): React.ReactElement {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.11V9a6.33 6.33 0 00-.79-.05A6.34 6.34 0 003.15 15.3a6.34 6.34 0 0010.86 4.43v-7.15a8.16 8.16 0 005.58 2.17V11.3a4.85 4.85 0 01-3.15-1.14V6.69h3.15z" />
    </svg>
  );
}

function YouTubeIcon({ className }: { className?: string }): React.ReactElement {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function PinterestIcon({ className }: { className?: string }): React.ReactElement {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
    </svg>
  );
}

function GithubIcon({ className }: { className?: string }): React.ReactElement {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

/* Platforms for the logo strip */
const PLATFORMS = [
  { Icon: InstagramIcon, label: "Instagram", hoverColor: "#E4405F" },
  { Icon: FacebookIcon, label: "Facebook", hoverColor: "#1877F2" },
  { Icon: XTwitterIcon, label: "X (Twitter)", hoverColor: "#ffffff" },
  { Icon: LinkedInIcon, label: "LinkedIn", hoverColor: "#0A66C2" },
  { Icon: TikTokIcon, label: "TikTok", hoverColor: "#00f2ea" },
  { Icon: YouTubeIcon, label: "YouTube", hoverColor: "#FF0000" },
  { Icon: PinterestIcon, label: "Pinterest", hoverColor: "#E60023" },
];

/* ─────────────────── PAGE ─────────────────── */

export default function LandingPage(): React.ReactElement {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0a0a0f] text-white" style={{ scrollBehavior: "smooth" }}>
      {/* ── NAVBAR ── */}
      <NavbarWrapper>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5" id="landing-logo">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#a855f7] shadow-lg shadow-purple-500/25">
              <span className="text-sm font-bold text-white">O</span>
            </div>
            <span className="text-lg font-bold tracking-tight">OmniX</span>
          </Link>

          {/* Center nav (desktop) */}
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm font-medium text-white/60 transition-colors hover:text-white">
              Özellikler
            </a>
            <a href="#pricing" className="text-sm font-medium text-white/60 transition-colors hover:text-white">
              Fiyatlandırma
            </a>
            <a href="#about" className="text-sm font-medium text-white/60 transition-colors hover:text-white">
              Hakkında
            </a>
          </nav>

          {/* Right */}
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              id="landing-login"
              className="hidden rounded-lg px-4 py-2 text-sm font-medium text-white/70 transition-colors hover:text-white sm:inline-flex"
            >
              Giriş Yap
            </Link>
            <Link
              href="/register"
              id="landing-register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#7c3aed] to-[#a855f7] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 transition-all hover:shadow-purple-500/40 hover:brightness-110"
            >
              Ücretsiz Başla
            </Link>
          </div>
        </div>
      </NavbarWrapper>

      {/* ── HERO ── */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden pt-16">
        {/* Background effects */}
        <div className="pointer-events-none absolute inset-0">
          {/* Gradient orbs */}
          <div className="absolute left-1/2 top-1/4 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7c3aed]/20 blur-[120px]" />
          <div className="absolute right-1/4 top-1/3 h-[400px] w-[400px] rounded-full bg-[#3b82f6]/10 blur-[100px]" />
          {/* Dot grid */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: "radial-gradient(circle, #ffffff 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6">
          <FadeIn>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-white/70 backdrop-blur-sm">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Yeni: AI destekli içerik önerileri yakında
            </div>
          </FadeIn>

          <FadeIn delay={100}>
            <h1 className="mx-auto max-w-4xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
              Tüm sosyal medya hesaplarınızı{" "}
              <span className="bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#6366f1] bg-clip-text text-transparent">
                tek yerden
              </span>{" "}
              yönetin
            </h1>
          </FadeIn>

          <FadeIn delay={200}>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-white/50 sm:text-xl">
              Planlayın, yayınlayın, analiz edin. Dijital ajanslar ve içerik üreticileri için tasarlandı.
            </p>
          </FadeIn>

          <FadeIn delay={300}>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/register"
                id="hero-cta-register"
                className="group relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#a855f7] px-8 py-3.5 text-base font-semibold text-white shadow-2xl shadow-purple-500/30 transition-all hover:shadow-purple-500/50 hover:brightness-110"
              >
                Ücretsiz Başla
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                {/* Glow ring */}
                <span className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#a855f7] opacity-50 blur-xl" />
              </Link>
              <button
                type="button"
                id="hero-cta-demo"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-8 py-3.5 text-base font-medium text-white/80 backdrop-blur-sm transition-all hover:border-white/25 hover:bg-white/10 hover:text-white"
              >
                <Play className="h-4 w-4" />
                Demo İzle
              </button>
            </div>
          </FadeIn>

          <FadeIn delay={400}>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/40">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Kredi kartı gerekmez
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                14 gün ücretsiz
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                İstediğin zaman iptal
              </span>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── PLATFORMS ── */}
      <section className="relative py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <FadeIn>
            <p className="mb-10 text-center text-sm font-medium uppercase tracking-widest text-white/30">
              Desteklenen platformlar
            </p>
          </FadeIn>
          <FadeIn delay={100}>
            <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12">
              {PLATFORMS.map(({ Icon, label, hoverColor }) => (
                <div
                  key={label}
                  className="group flex flex-col items-center gap-2"
                  style={{ ["--p-color" as string]: hoverColor }}
                >
                  <div className="text-white/20 transition-all duration-300 group-hover:scale-110 group-hover:text-[var(--p-color)]">
                    <Icon className="h-8 w-8" />
                  </div>
                  <span className="text-xs text-white/20 transition-colors group-hover:text-white/60">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="relative py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <FadeIn>
            <div className="text-center">
              <p className="text-sm font-semibold uppercase tracking-widest text-[#a855f7]">Özellikler</p>
              <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                İhtiyacınız olan her şey, tek platformda
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-white/50">
                Sosyal medya yönetimini kolaylaştıran güçlü araçlar.
              </p>
            </div>
          </FadeIn>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, desc, badge }, i) => (
              <FadeIn key={title} delay={i * 80}>
                <div className="group relative rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/10 hover:bg-white/[0.04]">
                  {badge && (
                    <span className="absolute right-4 top-4 rounded-full bg-[#7c3aed]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#a855f7]">
                      {badge}
                    </span>
                  )}
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#7c3aed]/20 to-[#a855f7]/10 text-[#a855f7] transition-colors group-hover:from-[#7c3aed]/30 group-hover:to-[#a855f7]/20">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/50">{desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="about" className="relative py-24">
        {/* Subtle background */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#7c3aed]/[0.03] to-transparent" />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
          <FadeIn>
            <div className="text-center">
              <p className="text-sm font-semibold uppercase tracking-widest text-[#a855f7]">
                Nasıl Çalışır
              </p>
              <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">3 adımda başlayın</h2>
            </div>
          </FadeIn>

          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {STEPS.map(({ num, title, desc, icon: Icon }, i) => (
              <FadeIn key={num} delay={i * 120}>
                <div className="relative text-center">
                  {/* Connector line (hidden on mobile, shown on md+) */}
                  {i < STEPS.length - 1 && (
                    <div className="pointer-events-none absolute left-[calc(50%+40px)] top-8 hidden h-px w-[calc(100%-80px)] bg-gradient-to-r from-[#7c3aed]/30 to-transparent md:block" />
                  )}
                  <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center">
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#7c3aed]/20 to-[#6366f1]/10" />
                    <Icon className="relative z-10 h-7 w-7 text-[#a855f7]" />
                    <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#7c3aed] text-xs font-bold text-white shadow-lg shadow-purple-500/30">
                      {num}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/50">{desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="relative py-24">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#7c3aed]/[0.04] via-transparent to-[#6366f1]/[0.04]" />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {STATS.map(({ value, suffix, label }, i) => (
              <FadeIn key={label} delay={i * 100}>
                <div className="text-center">
                  <p className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                    {label === "Uptime" ? (
                      <span>%99.9</span>
                    ) : (
                      <AnimatedCounter target={value} suffix={suffix} />
                    )}
                  </p>
                  <p className="mt-2 text-sm font-medium text-white/40">{label}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <FadeIn>
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#7c3aed]/20 via-[#0a0a0f] to-[#6366f1]/20 p-8 text-center backdrop-blur-xl sm:p-14">
              {/* Glow */}
              <div className="pointer-events-none absolute -top-20 left-1/2 h-40 w-80 -translate-x-1/2 rounded-full bg-[#7c3aed]/20 blur-[80px]" />

              <h2 className="relative text-3xl font-extrabold sm:text-4xl">
                Sosyal medya yönetiminizi{" "}
                <span className="bg-gradient-to-r from-[#7c3aed] to-[#a855f7] bg-clip-text text-transparent">
                  dönüştürün
                </span>
              </h2>
              <p className="relative mx-auto mt-4 max-w-xl text-white/50">
                Binlerce ajans ve içerik üreticisi OmniX ile sosyal medyayı daha verimli yönetiyor.
              </p>
              <div className="relative mt-8">
                <Link
                  href="/register"
                  id="cta-register"
                  className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#a855f7] px-8 py-3.5 text-base font-semibold text-white shadow-2xl shadow-purple-500/30 transition-all hover:shadow-purple-500/50 hover:brightness-110"
                >
                  Ücretsiz Başla
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/[0.06] py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 md:grid-cols-4">
            {/* Brand */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#a855f7]">
                  <span className="text-sm font-bold text-white">O</span>
                </div>
                <span className="text-lg font-bold">OmniX</span>
              </div>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/40">
                Dijital ajanslar ve içerik üreticileri için çok kanallı sosyal medya yönetim, zamanlama ve analitik platformu.
              </p>
            </div>

            {/* Links */}
            <div>
              <h4 className="text-sm font-semibold text-white/70">Ürün</h4>
              <ul className="mt-3 space-y-2">
                {["Özellikler", "Fiyatlandırma", "Blog", "Yol Haritası"].map(
                  (link) => (
                    <li key={link}>
                      <a href="#" className="text-sm text-white/40 transition-colors hover:text-white/70">
                        {link}
                      </a>
                    </li>
                  )
                )}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white/70">Destek</h4>
              <ul className="mt-3 space-y-2">
                {["Yardım Merkezi", "İletişim", "API Dokümantasyon", "Durum"].map(
                  (link) => (
                    <li key={link}>
                      <a href="#" className="text-sm text-white/40 transition-colors hover:text-white/70">
                        {link}
                      </a>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 sm:flex-row">
            <p className="text-xs text-white/30">
              © 2026 OmniX. Tüm hakları saklıdır.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-white/20 transition-colors hover:text-white/50" aria-label="Twitter">
                <XTwitterIcon className="h-4 w-4" />
              </a>
              <a href="#" className="text-white/20 transition-colors hover:text-white/50" aria-label="Instagram">
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a href="#" className="text-white/20 transition-colors hover:text-white/50" aria-label="LinkedIn">
                <LinkedInIcon className="h-4 w-4" />
              </a>
              <a href="#" className="text-white/20 transition-colors hover:text-white/50" aria-label="GitHub">
                <GithubIcon className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
