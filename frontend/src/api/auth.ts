import client from "./client";
import { User } from "@/types/user";

export const authApi = {
  register: (data: { email: string; username: string; password: string }) =>
    client.post<User>("/api/auth/register", data),

  login: (data: { email: string; password: string }) =>
    client.post<User>("/api/auth/login", data),

  logout: () =>
    client.post("/api/auth/logout"),

  me: () =>
    client.get<User>("/api/users/me"),
};