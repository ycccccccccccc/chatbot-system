import client from "./client";
import type { Chat, Message, SendMessageResponse } from "@/types/chat";

export const chatsApi = {
  list: () =>
    client.get<Chat[]>("/api/chats/"),

  create: (title?: string) =>
    client.post<Chat>("/api/chats/", { title }),

  get: (chatId: string) =>
    client.get<Chat>(`/api/chats/${chatId}`),

  rename: (chatId: string, title: string) =>
    client.patch<Chat>(`/api/chats/${chatId}`, { title }),

  delete: (chatId: string) =>
    client.delete(`/api/chats/${chatId}`),

  getMessages: (chatId: string) =>
    client.get<Message[]>(`/api/chats/${chatId}/messages`),

  sendMessage: (
    chatId: string,
    content: string,
    fileIds?: string[],
    uploads?: File[]
  ) => {
    const form = new FormData();
    form.append("content", content);
    if (fileIds?.length) form.append("file_ids", fileIds.join(","));
    uploads?.forEach((f) => form.append("uploads", f));
 
    return client.post<SendMessageResponse>(
      `/api/chats/${chatId}/messages`,
      form,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
  },
};