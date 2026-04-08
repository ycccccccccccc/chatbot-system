"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth";
import { authApi } from "@/api/auth";
import {
  useChats, useChat, useChatMessages,
  useCreateChat, useRenameChat, useDeleteChat, useSendMessage,
} from "@/hooks/useChats";
import type { Message } from "@/types/chat";

// ── Icons ──────────────────────────────────────────────
const I = {
  Plus: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Send: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
  Chevron: ({ c }: { c: boolean }) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: c ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}><polyline points="15 18 9 12 15 6"/></svg>,
  DB: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>,
  Chat: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
  File: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>,
  X: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Loader: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "spin 1s linear infinite" }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
  Edit: () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  Trash: () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
};

// ── Chat page ──────────────────────────────────────────
export default function ChatPage() {
  const router = useRouter();
  const params = useParams();
  const activeChatId = params?.chatId as string | undefined;

  const { user, setUser } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState("");
  const [optimisticMsgs, setOptimisticMsgs] = useState<Message[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  // ── Queries ──
  const { data: chats = [], isLoading: chatsLoading } = useChats();
  const { data: activeChat } = useChat(activeChatId || "");
  const { data: messages = [] } = useChatMessages(activeChatId || "");

  // ── Mutations ──
  const createChat = useCreateChat();
  const renameChat = useRenameChat();
  const deleteChat = useDeleteChat();
  const sendMessage = useSendMessage(activeChatId || "");

  // scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, optimisticMsgs]);

  // auto-grow textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 160) + "px";
    }
  }, [input]);

  // focus title input when editing
  useEffect(() => {
    if (editingTitle) titleInputRef.current?.focus();
  }, [editingTitle]);

  const handleNewChat = async () => {
    const chat = await createChat.mutateAsync("New chat");
    router.push(`/chats/${chat.id}`);
  };

  const handleSelectChat = (id: string) => {
    router.push(`/chats/${id}`);
    setOptimisticMsgs([]);
  };

  const handleDeleteChat = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await deleteChat.mutateAsync(id);
    if (id === activeChatId) router.push("/chats");
  };

  const handleRenameSubmit = async () => {
    if (!activeChatId || !titleInput.trim()) { setEditingTitle(false); return; }
    await renameChat.mutateAsync({ chatId: activeChatId, title: titleInput.trim() });
    setEditingTitle(false);
  };

  const handleSend = async () => {
    if (!input.trim() && files.length === 0) return;
    if (sendMessage.isPending) return;
    if (!activeChatId) return;

    const content = input;
    const attachedFiles = [...files];

    // optimistic user message
    const optimistic: Message = {
      id: `opt-${Date.now()}`,
      role: "user",
      content,
      files: attachedFiles.map((f, i) => ({ file_id: `tmp-${i}`, file_title: f.name, attachment_type: "uploaded" })),
      created_at: new Date().toISOString(),
    };
    setOptimisticMsgs([optimistic]);
    setInput("");
    setFiles([]);

    try {
      await sendMessage.mutateAsync({ content, uploads: attachedFiles });
      setOptimisticMsgs([]);
    } catch {
      setOptimisticMsgs([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleLogout = async () => {
    await authApi.logout();
    setUser(null);
    router.push("/login");
  };

  const allMessages = [...messages, ...optimisticMsgs];
  const canSend = (input.trim() || files.length > 0) && !!activeChatId;
  const isLoading = sendMessage.isPending;

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const fmt = (iso: string) => {
    if (typeof window === "undefined") return ""; // Avoid rendering on the server
    return new Date(iso).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false, // Use 24-hour format
      timeZone: "America/Los_Angeles", // Explicitly set the time zone
    });
  };
  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'DM Sans','Helvetica Neue',sans-serif", background: "#0f0f0f", color: "#e8e6e1", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes spin { to { transform:rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0;transform:translateY(8px); } to { opacity:1;transform:translateY(0); } }
        ::-webkit-scrollbar { width:4px; } ::-webkit-scrollbar-track { background:transparent; } ::-webkit-scrollbar-thumb { background:#2a2a2a;border-radius:2px; }
        .ci { transition:background .1s; }
        .ci:hover { background:#1a1a1a !important; }
        .ci:hover .chat-actions { opacity:1 !important; }
        .ci.act { background:#1e1e1e !important; border-left:2px solid #c8b89a !important; }
        .nb:hover { background:#1a1a1a !important; color:#e8e6e1 !important; }
        .sb:hover:not(:disabled) { background:#c8b89a !important; color:#0f0f0f !important; }
        .fc:hover .rf { opacity:1 !important; }
        .ia:focus-within { border-color:#3a3a3a !important; }
        textarea:focus { outline:none; }
        input:focus { outline:none; }
        .chat-actions { opacity:0; transition:opacity .15s; }
        .act .chat-actions { opacity:1; }
      `}</style>

      {/* ── Sidebar ── */}
      <div style={{ width: collapsed ? "56px" : "240px", minWidth: collapsed ? "56px" : "240px", transition: "width .25s ease,min-width .25s ease", borderRight: "1px solid #1e1e1e", display: "flex", flexDirection: "column", background: "#0a0a0a", overflow: "hidden" }}>

        {/* Logo */}
        <div style={{ padding: "16px 12px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid #1a1a1a" }}>
          <button onClick={() => setCollapsed(!collapsed)} className="nb"
            style={{ background: "none", border: "none", color: "#888", cursor: "pointer", padding: "6px", borderRadius: "6px", display: "flex" }}>
            <I.Chevron c={collapsed} />
          </button>
          {!collapsed && <span style={{ fontSize: "13px", fontWeight: 600, color: "#c8b89a", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>FINBOT</span>}
        </div>

        {/* New chat */}
        <div style={{ padding: "12px 8px", borderBottom: "1px solid #1a1a1a" }}>
          <button onClick={handleNewChat} className="nb" disabled={createChat.isPending}
            style={{ width: "100%", display: "flex", alignItems: "center", gap: "10px", padding: collapsed ? "8px" : "8px 12px", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#e8e6e1", cursor: "pointer", fontSize: "13px", fontWeight: 500, justifyContent: "center", transition: "all .15s" }}>
            {createChat.isPending ? <I.Loader /> : <I.Plus />}
            {!collapsed && <span style={{ whiteSpace: "nowrap" }}>New chat</span>}
          </button>
        </div>

        {/* Files */}
        <div style={{ padding: "8px" }}>
          <button onClick={() => router.push("/files")} className="nb"
            style={{ width: "100%", display: "flex", alignItems: "center", gap: "10px", padding: collapsed ? "8px" : "8px 12px", background: "none", border: "none", borderRadius: "8px", color: "#888", cursor: "pointer", fontSize: "13px", justifyContent: collapsed ? "center" : "flex-start" }}>
            <I.DB />
            {!collapsed && <span style={{ whiteSpace: "nowrap" }}>Files</span>}
          </button>
        </div>

        {/* Chat list */}
        {!collapsed && (
          <div style={{ flex: 1, overflowY: "auto", padding: "8px" }}>
            {chatsLoading ? (
              <div style={{ padding: "12px", color: "#555", fontSize: "12px", textAlign: "center" }}>Loading...</div>
            ) : (
              <>
                <div style={{ fontSize: "10px", color: "#555", fontWeight: 600, letterSpacing: "0.1em", padding: "8px 12px 4px", textTransform: "uppercase" }}>Recent</div>
                {chats.length === 0 && (
                  <div style={{ padding: "12px", color: "#444", fontSize: "12px", textAlign: "center" }}>No chats yet</div>
                )}
                {chats.map((chat) => (
                  <div key={chat.id} onClick={() => handleSelectChat(chat.id)}
                    className={`ci${activeChatId === chat.id ? " act" : ""}`}
                    style={{ borderLeft: "2px solid transparent", borderRadius: "0 6px 6px 0", padding: "8px 12px", color: activeChatId === chat.id ? "#e8e6e1" : "#888", cursor: "pointer", fontSize: "13px", marginBottom: "2px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "4px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden", flex: 1 }}>
                      <I.Chat />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{chat.title || "New chat"}</span>
                    </div>
                    <div className="chat-actions" style={{ display: "flex", gap: "2px", flexShrink: 0 }}>
                      <button onClick={(e) => { e.stopPropagation(); setTitleInput(chat.title); setEditingTitle(true); router.push(`/chats/${chat.id}`); }}
                        style={{ background: "none", border: "none", color: "#555", cursor: "pointer", padding: "3px", borderRadius: "4px", display: "flex" }}>
                        <I.Edit />
                      </button>
                      <button onClick={(e) => handleDeleteChat(e, chat.id)}
                        style={{ background: "none", border: "none", color: "#555", cursor: "pointer", padding: "3px", borderRadius: "4px", display: "flex" }}>
                        <I.Trash />
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* Auth bottom */}
        <div style={{ borderTop: "1px solid #1a1a1a", padding: "12px 8px" }}>
          {user ? (
            <div>
              {!collapsed && (
                <div style={{ padding: "4px 8px", marginBottom: "6px" }}>
                  <div style={{ fontSize: "12px", fontWeight: 500, color: "#e8e6e1", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.username}</div>
                  <div style={{ fontSize: "11px", color: "#555", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</div>
                </div>
              )}
              <button onClick={handleLogout} className="nb"
                style={{ width: "100%", background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: "12px", textAlign: "center", padding: "6px 8px", borderRadius: "6px", fontFamily: "inherit" }}>
                {collapsed ? "↪" : "Sign out"}
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <button onClick={() => router.push("/login")}
                style={{ width: "100%", padding: "9px 12px", background: "#e8e6e1", border: "none", borderRadius: "8px", color: "#0f0f0f", cursor: "pointer", fontSize: "13px", fontWeight: 600, fontFamily: "inherit" }}>
                {collapsed ? "→" : "Sign in"}
              </button>
              {!collapsed && (
                <button onClick={() => router.push("/login")} className="nb"
                  style={{ width: "100%", padding: "8px 12px", background: "none", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#888", cursor: "pointer", fontSize: "13px", fontFamily: "inherit" }}>
                  Register
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Main ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Header */}
        <div style={{ padding: "14px 24px", borderBottom: "1px solid #1e1e1e", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#0f0f0f", minHeight: "53px" }}>
          {editingTitle ? (
            <input ref={titleInputRef} value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onBlur={handleRenameSubmit}
              onKeyDown={(e) => { if (e.key === "Enter") handleRenameSubmit(); if (e.key === "Escape") setEditingTitle(false); }}
              style={{ background: "none", border: "none", borderBottom: "1px solid #3a3a3a", color: "#e8e6e1", fontSize: "14px", fontWeight: 500, fontFamily: "inherit", padding: "2px 0", flex: 1 }}
            />
          ) : (
            <span
              onDoubleClick={() => { setTitleInput(activeChat?.title || ""); setEditingTitle(true); }}
              style={{ fontSize: "14px", fontWeight: 500, color: "#e8e6e1", cursor: activeChatId ? "text" : "default" }}
              title={activeChatId ? "Double-click to rename" : ""}>
              {activeChat?.title || (activeChatId ? "New chat" : "Finbot")}
            </span>
          )}
          {user && <span style={{ fontSize: "12px", color: "#444" }}>{user.email}</span>}
        </div>

        {/* Empty state */}
        {!activeChatId && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#444", gap: "16px" }}>
            <div style={{ fontSize: "32px", opacity: 0.3 }}>✦</div>
            <div style={{ fontSize: "14px" }}>Select a chat or start a new one</div>
            <button onClick={handleNewChat}
              style={{ padding: "10px 20px", background: "#1e1e1e", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#e8e6e1", cursor: "pointer", fontSize: "13px", fontFamily: "inherit" }}>
              New chat
            </button>
          </div>
        )}

        {/* Messages */}
        {activeChatId && (
          <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
            <div style={{ maxWidth: "720px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "20px" }}>
              {allMessages.map((msg) => (
                <div key={msg.id} style={{ display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start", animation: "fadeUp .2s ease" }}>
                  <div style={{ fontSize: "11px", color: "#555", marginBottom: "6px", fontWeight: 500, letterSpacing: "0.05em" }}>
                    {msg.role === "user" ? (user?.username || "You") : "Finbot"} · {fmt(msg.created_at)}
                  </div>
                  {msg.files && msg.files.length > 0 && (
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "6px", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                      {msg.files.map((f) => (
                        <div key={f.file_id} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "4px 10px", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "6px", fontSize: "12px", color: "#888" }}>
                          <I.File />{f.file_title}
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={{ maxWidth: "85%", padding: "12px 16px", background: msg.role === "user" ? "#1e1e1e" : "#141414", border: `1px solid ${msg.role === "user" ? "#2a2a2a" : "#1e1e1e"}`, borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", fontSize: "14px", lineHeight: "1.6", color: "#e8e6e1", whiteSpace: "pre-wrap" }}>
                    {msg.content}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", animation: "fadeUp .2s ease" }}>
                  <div style={{ fontSize: "11px", color: "#555", marginBottom: "6px", fontWeight: 500 }}>Finbot</div>
                  <div style={{ padding: "12px 16px", background: "#141414", border: "1px solid #1e1e1e", borderRadius: "16px 16px 16px 4px", display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#555" }}>
                    <I.Loader /> Thinking...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}

        {/* Input */}
        {activeChatId && (
          <div style={{ padding: "16px 24px 24px", background: "#0f0f0f" }}>
            <div style={{ maxWidth: "720px", margin: "0 auto" }}>
              {files.length > 0 && (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
                  {files.map((f, i) => (
                    <div key={i} className="fc" style={{ display: "flex", alignItems: "center", gap: "6px", padding: "5px 10px", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px", fontSize: "12px", color: "#c8b89a" }}>
                      <I.File />{f.name}
                      <button onClick={() => setFiles(p => p.filter((_, j) => j !== i))} className="rf"
                        style={{ background: "none", border: "none", color: "#555", cursor: "pointer", padding: "0 0 0 4px", opacity: 0, transition: "opacity .15s", display: "flex" }}>
                        <I.X />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="ia" style={{ display: "flex", alignItems: "flex-end", gap: "8px", background: "#141414", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "8px 8px 8px 12px", transition: "border-color .15s" }}>
                <input ref={fileInputRef} type="file" multiple
                  onChange={(e) => { if (e.target.files) setFiles(p => [...p, ...Array.from(e.target.files!)]); e.target.value = ""; }}
                  style={{ display: "none" }} />
                <button onClick={() => fileInputRef.current?.click()} className="nb"
                  style={{ background: "none", border: "none", color: "#555", cursor: "pointer", padding: "6px", borderRadius: "6px", display: "flex", flexShrink: 0 }}>
                  <I.Plus />
                </button>
                <textarea ref={textareaRef} value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={user ? "Ask anything about your documents..." : "Sign in to start chatting..."}
                  disabled={!user}
                  rows={1}
                  style={{ flex: 1, background: "none", border: "none", color: "#e8e6e1", fontSize: "14px", lineHeight: "1.5", resize: "none", fontFamily: "inherit", padding: "6px 0", maxHeight: "160px", overflowY: "auto", opacity: user ? 1 : 0.4 }}
                />
                <button onClick={handleSend} disabled={!canSend || isLoading} className="sb"
                  style={{ background: canSend ? "#c8b89a" : "#1e1e1e", border: "none", borderRadius: "8px", color: canSend ? "#0f0f0f" : "#555", cursor: (!canSend || isLoading) ? "not-allowed" : "pointer", padding: "8px 12px", display: "flex", alignItems: "center", flexShrink: 0, transition: "all .15s" }}>
                  <I.Send />
                </button>
              </div>

              <div style={{ fontSize: "11px", color: "#444", textAlign: "center", marginTop: "8px" }}>
                {user ? "Enter to send · Shift+Enter for new line · Double-click title to rename"
                  : <span><button onClick={() => router.push("/login")} style={{ background: "none", border: "none", color: "#c8b89a", cursor: "pointer", fontSize: "11px", fontFamily: "inherit", padding: 0 }}>Sign in</button>{" "}to start chatting</span>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
