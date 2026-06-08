"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import type { AuthActionResult } from "@/types/auth";

// ---- Zod Schemas ----

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "E-posta adresi gereklidir.")
    .email("Geçerli bir e-posta adresi girin."),
  password: z
    .string()
    .min(6, "Şifre en az 6 karakter olmalıdır."),
});

const registerSchema = z.object({
  name: z
    .string()
    .min(2, "Ad en az 2 karakter olmalıdır.")
    .max(100, "Ad en fazla 100 karakter olabilir."),
  email: z
    .string()
    .min(1, "E-posta adresi gereklidir.")
    .email("Geçerli bir e-posta adresi girin."),
  password: z
    .string()
    .min(6, "Şifre en az 6 karakter olmalıdır.")
    .max(72, "Şifre en fazla 72 karakter olabilir."),
  organizationName: z
    .string()
    .min(2, "Organizasyon adı en az 2 karakter olmalıdır.")
    .max(100, "Organizasyon adı en fazla 100 karakter olabilir."),
});

// ---- Helpers ----

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ---- Login ----

export async function login(
  _prevState: AuthActionResult,
  formData: FormData
): Promise<AuthActionResult> {
  const raw = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Geçersiz giriş.";
    return { success: false, error: firstError };
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      return {
        success: false,
        error: mapSupabaseAuthError(error.message),
      };
    }

    // Login'de de Prisma user/org kontrolü — yoksa oluştur (migration durumu)
    if (data.user) {
      await ensurePrismaUser(
        data.user.id,
        data.user.email ?? parsed.data.email,
        (data.user.user_metadata?.["name"] as string) ?? "Kullanıcı",
        (data.user.user_metadata?.["organization_name"] as string) ?? "Organizasyonum"
      );
    }
  } catch (err) {
    console.error("[Login] Error:", err);
    return {
      success: false,
      error: "Bağlantı hatası. Lütfen tekrar deneyin.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

// ---- Register ----

export async function register(
  _prevState: AuthActionResult,
  formData: FormData
): Promise<AuthActionResult> {
  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    organizationName: formData.get("organizationName"),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Geçersiz giriş.";
    return { success: false, error: firstError };
  }

  try {
    const supabase = await createClient();

    // 1. Supabase Auth'da kullanıcı oluştur
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: {
          name: parsed.data.name,
          organization_name: parsed.data.organizationName,
        },
      },
    });

    if (error) {
      console.error("[Register] Supabase error:", error.message);
      return {
        success: false,
        error: mapSupabaseAuthError(error.message),
      };
    }

    if (!data.user) {
      return {
        success: false,
        error: "Kullanıcı oluşturulamadı.",
      };
    }

    // 2. Prisma'da Organization + User + Membership oluştur
    await ensurePrismaUser(
      data.user.id,
      parsed.data.email,
      parsed.data.name,
      parsed.data.organizationName
    );
  } catch (err) {
    console.error("[Register] Error:", err);
    return {
      success: false,
      error: "Kayıt sırasında bir hata oluştu. Lütfen tekrar deneyin.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

// ---- Ensure Prisma User + Org ----

async function ensurePrismaUser(
  supabaseUserId: string,
  email: string,
  name: string,
  orgName: string
): Promise<void> {
  try {
    // User zaten varsa atla
    const existingUser = await prisma.user.findUnique({
      where: { id: supabaseUserId },
      select: { id: true },
    });

    if (existingUser) return;

    // Org slug oluştur
    let orgSlug = slugify(orgName);
    const existingOrg = await prisma.organization.findUnique({
      where: { slug: orgSlug },
    });
    if (existingOrg) {
      orgSlug = `${orgSlug}-${Date.now().toString(36)}`;
    }

    // Sıralı create (pgbouncer interactive transaction desteklemiyor)
    const org = await prisma.organization.create({
      data: {
        name: orgName,
        slug: orgSlug,
      },
    });

    await prisma.user.create({
      data: {
        id: supabaseUserId,
        email,
        name,
      },
    });

    await prisma.membership.create({
      data: {
        orgId: org.id,
        userId: supabaseUserId,
        role: "OWNER",
      },
    });

    console.log(`[Auth] Created org "${orgName}" + user "${name}" + membership`);
  } catch (err) {
    console.error("[Auth] ensurePrismaUser failed:", err);
    throw err;
  }
}

// ---- Logout ----

export async function logout(): Promise<void> {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // Oturum kapatma hatası olursa yine de yönlendir
  }

  revalidatePath("/", "layout");
  redirect("/login");
}

// ---- Get Current User ----

export async function getCurrentUser(): Promise<{
  id: string;
  email: string;
  name: string | null;
} | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    return {
      id: user.id,
      email: user.email ?? "",
      name: (user.user_metadata?.["name"] as string) ?? null,
    };
  } catch {
    return null;
  }
}

// ---- Supabase Error Mapping (Türkçe) ----

function mapSupabaseAuthError(message: string): string {
  const errorMap: Record<string, string> = {
    "Invalid login credentials":
      "E-posta adresi veya şifre hatalı.",
    "Email not confirmed":
      "E-posta adresiniz doğrulanmamış. Lütfen e-postanızı kontrol edin.",
    "User already registered":
      "Bu e-posta adresi zaten kayıtlı.",
    "Signup requires a valid password":
      "Geçerli bir şifre gereklidir.",
    "Password should be at least 6 characters":
      "Şifre en az 6 karakter olmalıdır.",
    "Email rate limit exceeded":
      "Çok fazla deneme yaptınız. Lütfen birkaç dakika bekleyin.",
    "For security purposes, you can only request this once every 60 seconds":
      "Güvenlik nedeniyle 60 saniyede bir istek gönderebilirsiniz.",
    "is invalid":
      "Geçerli bir e-posta adresi girin.",
    "email_address_invalid":
      "Geçerli bir e-posta adresi girin.",
    "Email address is not authorized":
      "Bu e-posta adresi yetkilendirilmemiş.",
    "Unable to validate email address":
      "E-posta adresi doğrulanamadı. Geçerli bir adres girin.",
    "Signups not allowed for this instance":
      "Kayıt işlemi şu an devre dışı.",
  };

  for (const [key, value] of Object.entries(errorMap)) {
    if (message.includes(key)) return value;
  }

  if (process.env.NODE_ENV === "development") {
    return `Hata: ${message}`;
  }

  return "Bir hata oluştu. Lütfen tekrar deneyin.";
}
