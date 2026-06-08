// ============================================
// OmniX — Auth Type Definitions
// ============================================

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
}

export interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  organizationName: string;
}

export interface AuthActionResult {
  success: boolean;
  error: string | null;
  redirectTo?: string;
}
