export type UserRole = "admin" | "manager" | "user";
export type UserStatus = "active" | "invited" | "suspended" | "deleted";

export interface User {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  status: UserStatus;
  timezone: string;
  is_mfa_enabled: boolean;
  created_at: string;
  updated_at: string;
}