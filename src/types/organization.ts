// ============================================
// OmniX — Organization Type Definitions
// ============================================

import type { Role } from "@/generated/prisma/client";

export interface OrganizationDTO {
  id: string;
  name: string;
  slug: string;
  avatarUrl: string | null;
  plan: string;
  createdAt: Date;
}

export interface MembershipDTO {
  id: string;
  role: Role;
  orgId: string;
  userId: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl: string | null;
  };
}

export interface CreateOrganizationInput {
  name: string;
  slug: string;
}

export interface UpdateOrganizationInput {
  name?: string;
  slug?: string;
  avatarUrl?: string | null;
}

export interface InviteMemberInput {
  email: string;
  role: Role;
}
