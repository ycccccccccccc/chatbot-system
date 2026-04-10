"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth";
import { authApi } from "@/api/auth";
import { useChats, useCreateChat } from "@/hooks/useChats";
import { useState } from "react";

const I = {
  Plus: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Chevron: ({ c }: { c: boolean }) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: c ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}><polyline points="15 18 9 12 15 6"/></svg>,
  DB: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>,
  Hub: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/>
      <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
    </svg>
  ),
  Team: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  Chat: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
  Loader: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "spin 1s linear infinite" }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
  Trash: () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
};

interface SidebarProps {
  activeChatId?: string;
}

export default function Sidebar({ activeChatId }: SidebarProps) {
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const { data: chats = [], isLoading } = useChats();
  const createChat = useCreateChat();

  const handleNewChat = async () => {
    const chat = await createChat.mutateAsync("New chat");
    router.push(`/chats/${chat.id}`);
  };

  const handleLogout = async () => {
    await authApi.logout();
    setUser(null);
    router.push("/login");
  };

  return (
    <>
      <style>{`
        @keyframes spin { to { transform:rotate(360deg); } }
        .nb:hover { background:#1a1a1a !important; color:#e8e6e1 !important; }
        .ci:hover { background:#1a1a1a !important; }
        .ci.act { background:#1e1e1e !important; border-left:2px solid #c8b89a !important; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-thumb { background:#2a2a2a; border-radius:2px; }
      `}</style>

      <div style={{
        width: collapsed ? "56px" : "240px",
        minWidth: collapsed ? "56px" : "240px",
        transition: "width .25s ease, min-width .25s ease",
        borderRight: "1px solid #1e1e1e",
        display: "flex", flexDirection: "column",
        background: "#0a0a0a", overflow: "hidden",
      }}>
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
        <div style={{ padding: "0 8px" }}>
          <button onClick={() => router.push("/files")} className="nb"
            style={{ width: "100%", display: "flex", alignItems: "center", gap: "10px", padding: collapsed ? "8px" : "8px 12px", background: "none", border: "none", borderRadius: "8px", color: "#888", cursor: "pointer", fontSize: "13px", justifyContent: collapsed ? "center" : "flex-start" }}>
            <I.DB />
            {!collapsed && <span style={{ whiteSpace: "nowrap" }}>Files</span>}
          </button>
        </div>
        {/* Hub */}
        <div style={{ padding: "0 8px" }}>
          <button onClick={() => router.push("/hub")} className="nb"
            style={{ width: "100%", display: "flex", alignItems: "center", gap: "10px", padding: collapsed ? "8px" : "8px 12px", background: "none", border: "none", borderRadius: "8px", color: "#888", cursor: "pointer", fontSize: "13px", justifyContent: collapsed ? "center" : "flex-start" }}>
            <I.Hub />
            {!collapsed && <span style={{ whiteSpace: "nowrap" }}>Hub</span>}
          </button>
        </div>

        {/* Team */}
        <div style={{ padding: "0 8px 8px" }}>
          <button onClick={() => router.push("/team")} className="nb"
            style={{ width: "100%", display: "flex", alignItems: "center", gap: "10px", padding: collapsed ? "8px" : "8px 12px", background: "none", border: "none", borderRadius: "8px", color: "#888", cursor: "pointer", fontSize: "13px", justifyContent: collapsed ? "center" : "flex-start" }}>
            <I.Team />
            {!collapsed && <span style={{ whiteSpace: "nowrap" }}>Team</span>}
          </button>
        </div>

        {/* Chat list */}
        {!collapsed && (
          <div style={{ flex: 1, overflowY: "auto", padding: "8px" }}>
            {isLoading ? (
              <div style={{ padding: "12px", color: "#555", fontSize: "12px", textAlign: "center" }}>Loading...</div>
            ) : (
              <>
                <div style={{ fontSize: "10px", color: "#555", fontWeight: 600, letterSpacing: "0.1em", padding: "8px 12px 4px", textTransform: "uppercase" }}>Recent</div>
                {chats.length === 0 && (
                  <div style={{ padding: "12px", color: "#444", fontSize: "12px", textAlign: "center" }}>No chats yet</div>
                )}
                {chats.map((chat) => (
                  <div key={chat.id}
                    onClick={() => router.push(`/chats/${chat.id}`)}
                    className={`ci${activeChatId === chat.id ? " act" : ""}`}
                    style={{ borderLeft: "2px solid transparent", borderRadius: "0 6px 6px 0", padding: "8px 12px", color: activeChatId === chat.id ? "#e8e6e1" : "#888", cursor: "pointer", fontSize: "13px", marginBottom: "2px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "4px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden", flex: 1 }}>
                      <I.Chat />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {chat.title || "New chat"}
                      </span>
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
                style={{ width: "100%", padding: collapsed ? "8px" : "9px 12px", background: "#e8e6e1", border: "none", borderRadius: "8px", color: "#0f0f0f", cursor: "pointer", fontSize: "13px", fontWeight: 600, fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center" }}>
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
    </>
  );
}