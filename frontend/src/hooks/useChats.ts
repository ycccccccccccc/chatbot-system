import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { chatsApi } from "@/api/chats";
import type { Chat, Message } from "@/types/chat";

// ── Query keys ─────────────────────────────────────────
export const chatKeys = {
  all: ["chats"] as const,
  list: () => [...chatKeys.all, "list"] as const,
  detail: (id: string) => [...chatKeys.all, id] as const,
  messages: (id: string) => [...chatKeys.all, id, "messages"] as const,
};

// ── List all chats (cached) ────────────────────────────
export function useChats() {
  return useQuery({
    queryKey: chatKeys.list(),
    queryFn: () => chatsApi.list().then((r) => r.data),
  });
}

// ── Single chat ───────────────────────────────────────
export function useChat(chatId: string) {
  return useQuery({
    queryKey: chatKeys.detail(chatId),
    queryFn: () => chatsApi.get(chatId).then((r) => r.data),
    enabled: !!chatId,
  });
}

// ── Messages for a chat ───────────────────────────────
export function useChatMessages(chatId: string) {
  return useQuery({
    queryKey: chatKeys.messages(chatId),
    queryFn: () => chatsApi.getMessages(chatId).then((r) => r.data),
    enabled: !!chatId,
  });
}

// ── Create chat ───────────────────────────────────────
export function useCreateChat() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (title?: string) => chatsApi.create(title).then((r) => r.data),
    onSuccess: (newChat) => {
      // add to cached list immediately
      qc.setQueryData<Chat[]>(chatKeys.list(), (old) =>
        old ? [newChat, ...old] : [newChat]
      );
    },
  });
}

// ── Rename chat ───────────────────────────────────────
export function useRenameChat() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ chatId, title }: { chatId: string; title: string }) =>
      chatsApi.rename(chatId, title).then((r) => r.data),
    onSuccess: (updated) => {
      // update list cache
      qc.setQueryData<Chat[]>(chatKeys.list(), (old) =>
        old?.map((c) => (c.id === updated.id ? updated : c))
      );
      // update detail cache
      qc.setQueryData(chatKeys.detail(updated.id), updated);
    },
  });
}

// ── Delete chat ───────────────────────────────────────
export function useDeleteChat() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (chatId: string) => chatsApi.delete(chatId),
    onSuccess: (_, chatId) => {
      qc.setQueryData<Chat[]>(chatKeys.list(), (old) =>
        old?.filter((c) => c.id !== chatId)
      );
      qc.removeQueries({ queryKey: chatKeys.detail(chatId) });
      qc.removeQueries({ queryKey: chatKeys.messages(chatId) });
    },
  });
}

// ── Send message ──────────────────────────────────────
export function useSendMessage(chatId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      content,
      fileIds,
      uploads,
    }: {
      content: string;
      fileIds?: string[];
      uploads?: File[];
    }) => chatsApi.sendMessage(chatId, content, fileIds, uploads).then((r) => r.data),

    onSuccess: (data) => {
      // append both messages to cache
      qc.setQueryData<Message[]>(chatKeys.messages(chatId), (old) =>
        old
          ? [...old, data.user_message, data.assistant_message]
          : [data.user_message, data.assistant_message]
      );
      // bump chat's updated_at in list
      qc.invalidateQueries({ queryKey: chatKeys.list() });
    },
  });
}