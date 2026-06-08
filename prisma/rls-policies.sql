-- ============================================
-- OmniX — Supabase RLS Policies
-- Multi-tenant izolasyon: her kullanıcı sadece
-- kendi organizasyonunun verisini görebilir
-- 
-- Kullanım: Supabase Dashboard → SQL Editor'da çalıştır
-- NOT: Prisma db push sonrası çalıştırılmalı
-- ============================================

-- ---- Enable RLS on all tables ----

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- ============================================
-- ORGANIZATIONS
-- ============================================

-- Kullanıcı sadece üyesi olduğu organizasyonları görebilir
CREATE POLICY "Users can view own organizations"
  ON organizations FOR SELECT
  USING (
    id IN (
      SELECT org_id FROM memberships
      WHERE user_id = auth.uid()
    )
  );

-- Sadece authenticated kullanıcılar yeni org oluşturabilir
CREATE POLICY "Authenticated users can create organizations"
  ON organizations FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Sadece OWNER ve ADMIN güncelleyebilir
CREATE POLICY "Owners and admins can update organizations"
  ON organizations FOR UPDATE
  USING (
    id IN (
      SELECT org_id FROM memberships
      WHERE user_id = auth.uid()
        AND role IN ('OWNER', 'ADMIN')
    )
  );

-- ============================================
-- USERS
-- ============================================

-- Kullanıcı kendi profilini görebilir
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  USING (id = auth.uid()::text);

-- Kullanıcı kendi profilini güncelleyebilir
CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (id = auth.uid()::text);

-- Aynı org'daki diğer üyeleri görebilir
CREATE POLICY "Users can view org members"
  ON users FOR SELECT
  USING (
    id IN (
      SELECT m2.user_id FROM memberships m1
      JOIN memberships m2 ON m1.org_id = m2.org_id
      WHERE m1.user_id = auth.uid()::text
    )
  );

-- ============================================
-- MEMBERSHIPS
-- ============================================

-- Kullanıcı kendi üyeliklerini görebilir
CREATE POLICY "Users can view own memberships"
  ON memberships FOR SELECT
  USING (user_id = auth.uid()::text);

-- Org admini üyelikleri yönetebilir
CREATE POLICY "Admins can manage memberships"
  ON memberships FOR ALL
  USING (
    org_id IN (
      SELECT org_id FROM memberships
      WHERE user_id = auth.uid()::text
        AND role IN ('OWNER', 'ADMIN')
    )
  );

-- ============================================
-- BRANDS
-- ============================================

-- Kullanıcı sadece kendi org'undaki markaları görebilir
CREATE POLICY "Users can view org brands"
  ON brands FOR SELECT
  USING (
    org_id IN (
      SELECT org_id FROM memberships
      WHERE user_id = auth.uid()::text
    )
  );

-- OWNER, ADMIN, EDITOR marka oluşturabilir
CREATE POLICY "Editors can create brands"
  ON brands FOR INSERT
  WITH CHECK (
    org_id IN (
      SELECT org_id FROM memberships
      WHERE user_id = auth.uid()::text
        AND role IN ('OWNER', 'ADMIN', 'EDITOR')
    )
  );

-- OWNER, ADMIN, EDITOR marka güncelleyebilir
CREATE POLICY "Editors can update brands"
  ON brands FOR UPDATE
  USING (
    org_id IN (
      SELECT org_id FROM memberships
      WHERE user_id = auth.uid()::text
        AND role IN ('OWNER', 'ADMIN', 'EDITOR')
    )
  );

-- ============================================
-- SOCIAL ACCOUNTS
-- ============================================

CREATE POLICY "Users can view org social accounts"
  ON social_accounts FOR SELECT
  USING (
    org_id IN (
      SELECT org_id FROM memberships
      WHERE user_id = auth.uid()::text
    )
  );

CREATE POLICY "Editors can manage social accounts"
  ON social_accounts FOR ALL
  USING (
    org_id IN (
      SELECT org_id FROM memberships
      WHERE user_id = auth.uid()::text
        AND role IN ('OWNER', 'ADMIN', 'EDITOR')
    )
  );

-- ============================================
-- POSTS
-- ============================================

CREATE POLICY "Users can view org posts"
  ON posts FOR SELECT
  USING (
    org_id IN (
      SELECT org_id FROM memberships
      WHERE user_id = auth.uid()::text
    )
  );

CREATE POLICY "Editors can create posts"
  ON posts FOR INSERT
  WITH CHECK (
    org_id IN (
      SELECT org_id FROM memberships
      WHERE user_id = auth.uid()::text
        AND role IN ('OWNER', 'ADMIN', 'EDITOR')
    )
  );

CREATE POLICY "Editors can update posts"
  ON posts FOR UPDATE
  USING (
    org_id IN (
      SELECT org_id FROM memberships
      WHERE user_id = auth.uid()::text
        AND role IN ('OWNER', 'ADMIN', 'EDITOR')
    )
  );

CREATE POLICY "Authors can delete own posts"
  ON posts FOR DELETE
  USING (author_id = auth.uid()::text);
