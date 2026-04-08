"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  files?: { file_id: string; file_title: string; attachment_type: string }[];
  created_at: string;
}
interface Chat { id: string; title: string; updated_at: string; }
type AuthMode = "login" | "register";
interface User { email: string; username: string; }

const MOCK_CHATS: Chat[] = [
  { id: "1", title: "Q3 revenue analysis", updated_at: "2026-04-07T10:00:00Z" },
  { id: "2", title: "Risk assessment report", updated_at: "2026-04-06T14:00:00Z" },
  { id: "3", title: "Budget forecast 2026", updated_at: "2026-04-05T09:00:00Z" },
];
const MOCK_MESSAGES: Message[] = [{
  id: "1", role: "assistant",
  content: "Hello! I'm your financial document assistant. Upload a file or ask me anything about your documents.",
  created_at: "2026-04-07T10:00:00Z",
}];

const IconPlus = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const IconSend = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>;
const IconChevron = ({ c }: { c: boolean }) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: c ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}><polyline points="15 18 9 12 15 6"/></svg>;
const IconDatabase = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>;
const IconChat = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
const IconFile = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>;
const IconX = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IconLoader = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "spin 1s linear infinite" }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>;
const IconUser = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const IconMail = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>;
const IconLock = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
const IconEye = ({ show }: { show: boolean }) => show
  ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
  : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;

// ── Field component ────────────────────────────────────
function Field({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ fontSize: "12px", color: "#888", fontWeight: 500, display: "block", marginBottom: "6px" }}>{label}</label>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "#0f0f0f", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "10px 12px" }}>
        <span style={{ color: "#555", display: "flex" }}>{icon}</span>
        {children}
      </div>
    </div>
  );
}

// ── Auth Modal ─────────────────────────────────────────
function AuthModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: (u: User) => void }) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const inputStyle: React.CSSProperties = {
    flex: 1, background: "none", border: "none",
    color: "#e8e6e1", fontSize: "14px", outline: "none", fontFamily: "inherit",
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) return setError("Please fill in all fields");
    if (mode === "register" && !username) return setError("Username is required");
    if (password.length < 8) return setError("Password must be at least 8 characters");
    setLoading(true);
    try {
      const url = mode === "login"
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/auth/register`;
      const body = mode === "login" ? { email, password } : { email, username, password };
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Something went wrong");
      onSuccess({ email: data.email, username: data.username });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", animation: "fadeIn 0.15s ease" }}>
      <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: "400px", margin: "16px", background: "#141414", border: "1px solid #2a2a2a", borderRadius: "16px", padding: "32px", animation: "slideUp 0.2s ease", position: "relative" }}>

        {/* Close */}
        <button onClick={onClose} style={{ position: "absolute", top: "16px", right: "16px", background: "none", border: "none", color: "#555", cursor: "pointer", padding: "4px", borderRadius: "6px", display: "flex" }}>
          <IconX />
        </button>

        {/* Heading */}
        <div style={{ marginBottom: "24px" }}>
          <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#e8e6e1", margin: "0 0 6px" }}>
            {mode === "login" ? "Welcome back" : "Create account"}
          </h2>
          <p style={{ fontSize: "13px", color: "#666", margin: 0 }}>
            {mode === "login" ? "Sign in to your Finbot account" : "Start managing your financial documents"}
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", background: "#0f0f0f", borderRadius: "8px", padding: "3px", marginBottom: "24px" }}>
          {(["login", "register"] as AuthMode[]).map(m => (
            <button key={m} onClick={() => { setMode(m); setError(""); }}
              style={{ flex: 1, padding: "7px", border: "none", cursor: "pointer", borderRadius: "6px", fontSize: "13px", fontWeight: 500, background: mode === m ? "#1e1e1e" : "none", color: mode === m ? "#e8e6e1" : "#555", transition: "all 0.15s", fontFamily: "inherit" }}>
              {m === "login" ? "Sign in" : "Register"}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <Field label="Email" icon={<IconMail />}>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" style={inputStyle} />
          </Field>

          {mode === "register" && (
            <Field label="Username" icon={<IconUser />}>
              <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="john_doe" style={inputStyle} />
            </Field>
          )}

          <Field label="Password" icon={<IconLock />}>
            <input type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 8 characters" style={inputStyle} />
            <button type="button" onClick={() => setShowPw(!showPw)} style={{ background: "none", border: "none", color: "#555", cursor: "pointer", display: "flex", padding: 0 }}>
              <IconEye show={showPw} />
            </button>
          </Field>

          {error && (
            <div style={{ fontSize: "13px", color: "#e24b4a", background: "#1a0f0f", border: "1px solid #3a1a1a", borderRadius: "8px", padding: "10px 12px" }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            style={{ marginTop: "4px", padding: "12px", background: "#c8b89a", border: "none", borderRadius: "8px", color: "#0f0f0f", fontSize: "14px", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", fontFamily: "inherit" }}>
            {loading && <IconLoader />}
            {mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>

        <p style={{ fontSize: "11px", color: "#444", textAlign: "center", margin: "20px 0 0" }}>
          By continuing you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}

// ── Main ───────────────────────────────────────────────
export default function ChatPage() {
  const [collapsed, setCollapsed] = useState(false);
  const [chats, setChats] = useState<Chat[]>(MOCK_CHATS);
  const [activeChatId, setActiveChatId] = useState<string | null>("1");
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 160) + "px";
    }
  }, [input]);

  const handleNewChat = () => {
    const c: Chat = { id: Date.now().toString(), title: "New chat", updated_at: new Date().toISOString() };
    setChats([c, ...chats]);
    setActiveChatId(c.id);
    setMessages([MOCK_MESSAGES[0]]);
  };

  const handleLogout = async () => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/logout`, { method: "POST", credentials: "include" });
    setUser(null);
  };

  const handleSend = () => {
    if (!input.trim() && files.length === 0) return;
    if (loading) return;
    const userMsg: Message = {
      id: Date.now().toString(), role: "user", content: input,
      files: files.map((f, i) => ({ file_id: `tmp-${i}`, file_title: f.name, attachment_type: "uploaded" })),
      created_at: new Date().toISOString(),
    };
    setMessages(p => [...p, userMsg]);
    setInput(""); setFiles([]); setLoading(true);
    setTimeout(() => {
      setMessages(p => [...p, {
        id: (Date.now() + 1).toString(), role: "assistant",
        content: "I've received your message" + (userMsg.files?.length ? ` and ${userMsg.files.length} file(s)` : "") + ". Connect your FastAPI backend to get real RAG responses.",
        created_at: new Date().toISOString(),
      }]);
      setLoading(false);
    }, 1200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const formatTime = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const canSend = (input.trim() || files.length > 0) && !!user;

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'DM Sans','Helvetica Neue',sans-serif", background: "#0f0f0f", color: "#e8e6e1", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0;transform:translateY(8px); } to { opacity:1;transform:translateY(0); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes slideUp { from { opacity:0;transform:translateY(16px); } to { opacity:1;transform:translateY(0); } }
        ::-webkit-scrollbar { width:4px; } ::-webkit-scrollbar-track { background:transparent; } ::-webkit-scrollbar-thumb { background:#2a2a2a;border-radius:2px; }
        .ci:hover { background:#1a1a1a !important; }
        .ci.act { background:#1e1e1e !important; border-left:2px solid #c8b89a !important; }
        .nb:hover { background:#1a1a1a !important; color:#e8e6e1 !important; }
        .sb:hover:not(:disabled) { background:#c8b89a !important; color:#0f0f0f !important; }
        .fc:hover .rf { opacity:1 !important; }
        .ia:focus-within { border-color:#3a3a3a !important; }
        textarea:focus { outline:none; }
      `}</style>

      {/* ── Sidebar ── */}
      <div style={{ width: collapsed ? "56px" : "240px", minWidth: collapsed ? "56px" : "240px", transition: "width .25s ease,min-width .25s ease", borderRight: "1px solid #1e1e1e", display: "flex", flexDirection: "column", background: "#0a0a0a", overflow: "hidden" }}>

        {/* Logo row */}
        <div style={{ padding: "16px 12px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid #1a1a1a" }}>
          <button onClick={() => setCollapsed(!collapsed)} style={{ background: "none", border: "none", color: "#888", cursor: "pointer", padding: "6px", borderRadius: "6px", display: "flex" }} className="nb">
            <IconChevron c={collapsed} />
          </button>
          {!collapsed && <span style={{ fontSize: "13px", fontWeight: 600, color: "#c8b89a", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>FINBOT</span>}
        </div>

        {/* New chat */}
        <div style={{ padding: "12px 8px", borderBottom: "1px solid #1a1a1a" }}>
          <button onClick={handleNewChat} className="nb"
            style={{ width: "100%", display: "flex", alignItems: "center", gap: "10px", padding: collapsed ? "8px" : "8px 12px", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#e8e6e1", cursor: "pointer", fontSize: "13px", fontWeight: 500, justifyContent: "center", transition: "all .15s" }}>
            <IconPlus />
            {!collapsed && <span style={{ whiteSpace: "nowrap" }}>New chat</span>}
          </button>
        </div>

        {/* Files nav */}
        <div style={{ padding: "8px" }}>
          <button className="nb" style={{ width: "100%", display: "flex", alignItems: "center", gap: "10px", padding: collapsed ? "8px" : "8px 12px", background: "none", border: "none", borderRadius: "8px", color: "#888", cursor: "pointer", fontSize: "13px", justifyContent: collapsed ? "center" : "flex-start" }}>
            <IconDatabase />
            {!collapsed && <span style={{ whiteSpace: "nowrap" }}>Files</span>}
          </button>
        </div>

        {/* Chat list */}
        {!collapsed && (
          <div style={{ flex: 1, overflowY: "auto", padding: "8px" }}>
            <div style={{ fontSize: "10px", color: "#555", fontWeight: 600, letterSpacing: "0.1em", padding: "8px 12px 4px", textTransform: "uppercase" }}>Recent</div>
            {chats.map(chat => (
              <button key={chat.id} onClick={() => setActiveChatId(chat.id)}
                className={`ci${activeChatId === chat.id ? " act" : ""}`}
                style={{ width: "100%", textAlign: "left", background: "none", border: "none", borderLeft: "2px solid transparent", borderRadius: "0 6px 6px 0", padding: "8px 12px", color: activeChatId === chat.id ? "#e8e6e1" : "#888", cursor: "pointer", fontSize: "13px", display: "block", transition: "all .1s", marginBottom: "2px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <IconChat />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>{chat.title}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ── Auth section (bottom) ── */}
        <div style={{ borderTop: "1px solid #1a1a1a", padding: "12px 8px" }}>
          {user ? (
            <div style={{ padding: collapsed ? "4px" : "4px 4px" }}>
              {!collapsed && (
                <div style={{ padding: "4px 8px", marginBottom: "6px" }}>
                  <div style={{ fontSize: "12px", fontWeight: 500, color: "#e8e6e1", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.username}</div>
                  <div style={{ fontSize: "11px", color: "#555", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</div>
                </div>
              )}
              <button onClick={handleLogout}
                style={{ width: "100%", background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: "12px", textAlign: "center", padding: "6px 8px", borderRadius: "6px", fontFamily: "inherit", transition: "color .15s" }}
                className="nb">
                {collapsed ? "↪" : "Sign out"}
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <button onClick={() => setShowAuth(true)}
                style={{ width: "100%", padding: collapsed ? "8px" : "9px 12px", background: "#e8e6e1", border: "none", borderRadius: "8px", color: "#0f0f0f", cursor: "pointer", fontSize: "13px", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", fontFamily: "inherit", transition: "opacity .15s" }}>
                <IconUser />
                {!collapsed && "Sign in"}
              </button>
              {!collapsed && (
                <button onClick={() => setShowAuth(true)} className="nb"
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
        <div style={{ padding: "14px 24px", borderBottom: "1px solid #1e1e1e", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#0f0f0f" }}>
          <span style={{ fontSize: "14px", fontWeight: 500, color: "#e8e6e1" }}>
            {chats.find(c => c.id === activeChatId)?.title || "New chat"}
          </span>
          {user && <span style={{ fontSize: "12px", color: "#555" }}>{user.email}</span>}
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
          <div style={{ maxWidth: "720px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "20px" }}>
            {messages.map(msg => (
              <div key={msg.id} style={{ display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start", animation: "fadeUp .2s ease" }}>
                <div style={{ fontSize: "11px", color: "#555", marginBottom: "6px", fontWeight: 500, letterSpacing: "0.05em" }}>
                  {msg.role === "user" ? (user?.username || "You") : "Finbot"} · {formatTime(msg.created_at)}
                </div>
                {msg.files && msg.files.length > 0 && (
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "6px", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                    {msg.files.map(f => (
                      <div key={f.file_id} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "4px 10px", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "6px", fontSize: "12px", color: "#888" }}>
                        <IconFile />{f.file_title}
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ maxWidth: "85%", padding: "12px 16px", background: msg.role === "user" ? "#1e1e1e" : "#141414", border: `1px solid ${msg.role === "user" ? "#2a2a2a" : "#1e1e1e"}`, borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", fontSize: "14px", lineHeight: "1.6", color: "#e8e6e1" }}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", animation: "fadeUp .2s ease" }}>
                <div style={{ fontSize: "11px", color: "#555", marginBottom: "6px", fontWeight: 500 }}>Finbot</div>
                <div style={{ padding: "12px 16px", background: "#141414", border: "1px solid #1e1e1e", borderRadius: "16px 16px 16px 4px", display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#555" }}>
                  <IconLoader /> Thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input */}
        <div style={{ padding: "16px 24px 24px", background: "#0f0f0f" }}>
          <div style={{ maxWidth: "720px", margin: "0 auto" }}>
            {files.length > 0 && (
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
                {files.map((f, i) => (
                  <div key={i} className="fc" style={{ display: "flex", alignItems: "center", gap: "6px", padding: "5px 10px", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px", fontSize: "12px", color: "#c8b89a" }}>
                    <IconFile />{f.name}
                    <button onClick={() => setFiles(p => p.filter((_, j) => j !== i))} className="rf"
                      style={{ background: "none", border: "none", color: "#555", cursor: "pointer", padding: "0 0 0 4px", opacity: 0, transition: "opacity .15s", display: "flex" }}>
                      <IconX />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="ia" style={{ display: "flex", alignItems: "flex-end", gap: "8px", background: "#141414", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "8px 8px 8px 12px", transition: "border-color .15s" }}>
              <input ref={fileInputRef} type="file" multiple onChange={e => { if (e.target.files) setFiles(p => [...p, ...Array.from(e.target.files!)]); e.target.value = ""; }} style={{ display: "none" }} />
              <button onClick={() => fileInputRef.current?.click()} className="nb"
                style={{ background: "none", border: "none", color: "#555", cursor: "pointer", padding: "6px", borderRadius: "6px", display: "flex", flexShrink: 0 }} title="Attach files">
                <IconPlus />
              </button>
              <textarea ref={textareaRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
                placeholder={user ? "Ask anything about your documents..." : "Sign in to start chatting..."}
                disabled={!user} rows={1}
                style={{ flex: 1, background: "none", border: "none", color: "#e8e6e1", fontSize: "14px", lineHeight: "1.5", resize: "none", fontFamily: "inherit", padding: "6px 0", maxHeight: "160px", overflowY: "auto", opacity: user ? 1 : 0.4 }}
              />
              <button onClick={handleSend} disabled={!canSend || loading} className="sb"
                style={{ background: canSend ? "#c8b89a" : "#1e1e1e", border: "none", borderRadius: "8px", color: canSend ? "#0f0f0f" : "#555", cursor: (!canSend || loading) ? "not-allowed" : "pointer", padding: "8px 12px", display: "flex", alignItems: "center", flexShrink: 0, transition: "all .15s" }}>
                <IconSend />
              </button>
            </div>

            <div style={{ fontSize: "11px", color: "#444", textAlign: "center", marginTop: "8px" }}>
              {user ? "Enter to send · Shift+Enter for new line" : (
                <span>
                  <button onClick={() => setShowAuth(true)} style={{ background: "none", border: "none", color: "#c8b89a", cursor: "pointer", fontSize: "11px", fontFamily: "inherit", padding: 0 }}>Sign in</button>
                  {" "}to start chatting
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onSuccess={u => { setUser(u); setShowAuth(false); }} />}
    </div>
  );
}