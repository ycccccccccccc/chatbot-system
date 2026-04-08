// ── User ──────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  username: string;
  role: "admin" | "manager" | "user";
  status: "active" | "invited" | "suspended" | "deleted";
  timezone: string;
  is_mfa_enabled: boolean;
  created_at: string;
  updated_at: string;
}
 
// ── Auth ──────────────────────────────────────────────
export interface LoginRequest {
  email: string;
  password: string;
}
 
export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
}
