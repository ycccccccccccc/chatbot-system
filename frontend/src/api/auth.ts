import client from "./client";
import type { User, LoginRequest, RegisterRequest } from "@/types/user";

export const authApi = {
  register: (data: RegisterRequest) =>
    client.post<User>("/api/auth/register", data),

  login: (data: LoginRequest) =>
    client.post<User>("/api/auth/login", data),

  logout: () =>
    client.post("/api/auth/logout"),

  me: () =>
    client.get<User>("/api/users/me"),
};