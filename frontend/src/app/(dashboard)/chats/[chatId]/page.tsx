"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth";
import {
  useChat, useChatMessages,
  useCreateChat, useRenameChat, useDeleteChat, useSendMessage,
} from "@/hooks/useChats";
import Sidebar from "@/components/Sidebar";
import type { Message } from "@/types/chat";

const I = {
  Plus: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Send: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
  File: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>,
  X: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Loader: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "spin 1s linear infinite" }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
};

export default function ChatDetailPage() {
  const router = useRouter();
  const params = useParams();
  const chatId = params?.chatId as string;
  const { user } = useAuthStore();

  const [input, setInput] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState("");
  const [optimisticMsgs, setOptimisticMsgs] = useState<Message[]>([]);
  const [mounted, setMounted] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setMounted(true), []);

  const { data: activeChat } = useChat(chatId);
  const { data: messages = [], isLoading: messagesLoading } = useChatMessages(chatId);
  const createChat = useCreateChat();
  const renameChat = useRenameChat();
  const deleteChat = useDeleteChat();
  const sendMessage = useSendMessage(chatId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, optimisticMsgs]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 160) + "px";
    }
  }, [input]);

  useEffect(() => {
    if (editingTitle) titleInputRef.current?.focus();
  }, [editingTitle]);

  const fmt = (iso: string) => {
    if (!mounted) return "";
    return new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
  };

  const handleRenameSubmit = async () => {
    if (!titleInput.trim()) { setEditingTitle(false); return; }
    await renameChat.mutateAsync({ chatId, title: titleInput.trim() });
    setEditingTitle(false);
  };

  const handleSend = async () => {
    if (!input.trim() && files.length === 0) return;
    if (sendMessage.isPending || !user) return;

    const content = input;
    const attachedFiles = [...files];

    const optimistic: Message = {
      id: `opt-${Date.now()}`,
      role: "user",
      content,
      files: attachedFiles.map((f, i) => ({ file_id: `tmp-${i}`, file_title: f.name, attachment_type: "uploaded" as const })),
      created_at: new Date().toISOString(),
    };

    setOptimisticMsgs([optimistic]);
    setInput("");
    setFiles([]);

    try {
      await sendMessage.mutateAsync({ content, uploads: attachedFiles });
    } finally {
      setOptimisticMsgs([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

    const FileTypeIcon = ({ name }: { name: string }) => {
    const ext = name.split(".").pop()?.toLowerCase() || "";
    const isImage = ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext);
    const isPdf = ext === "pdf";
    const isDoc = ["doc", "docx"].includes(ext);
    const isSheet = ["xls", "xlsx", "csv"].includes(ext);

    const color = isImage ? "#5DCAA5" : isPdf ? "#E24B4A" : isDoc ? "#378ADD" : isSheet ? "#639922" : "#888";
    const label = isImage ? "IMG" : isPdf ? "PDF" : isDoc ? "DOC" : isSheet ? "XLS" : ext.toUpperCase() || "FILE";

    return (
        <span style={{
        fontSize: "9px", fontWeight: 700, color, background: `${color}22`,
        border: `1px solid ${color}44`, borderRadius: "4px",
        padding: "1px 4px", letterSpacing: "0.05em", flexShrink: 0,
        }}>
        {label}
        </span>
    );
    };

    const renderContent = (text: string) => {
        const lines = text.split("\n");
        const elements: React.ReactNode[] = [];
        let i = 0;

        const renderInline = (line: string): React.ReactNode[] => {
            const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
            return parts.map((part, idx) => {
            if (part.startsWith("**") && part.endsWith("**"))
                return <strong key={idx} style={{ fontWeight: 600, color: "#e8e6e1" }}>{part.slice(2, -2)}</strong>;
            if (part.startsWith("*") && part.endsWith("*"))
                return <em key={idx} style={{ fontStyle: "italic", color: "#c8b89a" }}>{part.slice(1, -1)}</em>;
            if (part.startsWith("`") && part.endsWith("`"))
                return <code key={idx} style={{ fontFamily: "monospace", fontSize: "12px", background: "#1e1e1e", padding: "1px 6px", borderRadius: "4px", color: "#5DCAA5" }}>{part.slice(1, -1)}</code>;
            return <span key={idx}>{part}</span>;
            });
        };

        while (i < lines.length) {
            const line = lines[i];

            // h2
            if (line.startsWith("## ")) {
            elements.push(
                <div key={i} style={{ fontSize: "15px", fontWeight: 600, color: "#e8e6e1", margin: "18px 0 8px", borderBottom: "1px solid #1e1e1e", paddingBottom: "6px" }}>
                {renderInline(line.slice(3))}
                </div>
            );
            }
            // h3
            else if (line.startsWith("### ")) {
            elements.push(
                <div key={i} style={{ fontSize: "13px", fontWeight: 600, color: "#c8b89a", margin: "14px 0 6px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                {renderInline(line.slice(4))}
                </div>
            );
            }
            // numbered list
            else if (/^\d+\.\s/.test(line)) {
            const num = line.match(/^(\d+)\./)?.[1];
            const content = line.replace(/^\d+\.\s*/, "");
            elements.push(
                <div key={i} style={{ display: "flex", gap: "10px", margin: "4px 0", alignItems: "flex-start" }}>
                <span style={{ color: "#c8b89a", fontWeight: 600, fontSize: "12px", minWidth: "18px", paddingTop: "1px" }}>{num}.</span>
                <span style={{ flex: 1 }}>{renderInline(content)}</span>
                </div>
            );
            }
            // bullet list
            else if (line.startsWith("*   ") || line.startsWith("-   ") || line.startsWith("*  ") || line.startsWith("- ")) {
            const content = line.replace(/^[\*\-]\s+/, "");
            elements.push(
                <div key={i} style={{ display: "flex", gap: "10px", margin: "3px 0", alignItems: "flex-start" }}>
                <span style={{ color: "#c8b89a", fontSize: "14px", minWidth: "12px", paddingTop: "1px" }}>·</span>
                <span style={{ flex: 1 }}>{renderInline(content)}</span>
                </div>
            );
            }
            // indented bullet (sub-item)
            else if (line.startsWith("    *") || line.startsWith("    -")) {
            const content = line.replace(/^\s+[\*\-]\s+/, "");
            elements.push(
                <div key={i} style={{ display: "flex", gap: "10px", margin: "2px 0", alignItems: "flex-start", paddingLeft: "22px" }}>
                <span style={{ color: "#555", fontSize: "12px", minWidth: "12px" }}>–</span>
                <span style={{ flex: 1, color: "#aaa", fontSize: "13px" }}>{renderInline(content)}</span>
                </div>
            );
            }
            // empty line → spacing
            else if (line.trim() === "") {
            elements.push(<div key={i} style={{ height: "8px" }} />);
            }
            // normal paragraph
            else {
            elements.push(
                <div key={i} style={{ margin: "3px 0", lineHeight: "1.65" }}>
                {renderInline(line)}
                </div>
            );
            }

            i++;
        }

        return <div style={{ display: "flex", flexDirection: "column" }}>{elements}</div>;
    };
    
  const allMessages = [...messages, ...optimisticMsgs];
  const canSend = (input.trim() || files.length > 0) && !sendMessage.isPending;

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'DM Sans','Helvetica Neue',sans-serif", background: "#0f0f0f", color: "#e8e6e1", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes spin { to { transform:rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0;transform:translateY(8px); } to { opacity:1;transform:translateY(0); } }
        ::-webkit-scrollbar { width:4px; } ::-webkit-scrollbar-thumb { background:#2a2a2a; border-radius:2px; }
        .nb:hover { background:#1a1a1a !important; color:#e8e6e1 !important; }
        .sb:hover:not(:disabled) { background:#c8b89a !important; color:#0f0f0f !important; }
        .fc:hover .rf { opacity:1 !important; }
        .ia:focus-within { border-color:#3a3a3a !important; }
        textarea:focus { outline:none; }
        input:focus { outline:none; }
      `}</style>

      <Sidebar activeChatId={chatId} />

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Header */}
        <div style={{ padding: "14px 24px", borderBottom: "1px solid #1e1e1e", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#0f0f0f", minHeight: "53px" }}>
          {editingTitle ? (
            <input ref={titleInputRef} value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onBlur={handleRenameSubmit}
              onKeyDown={(e) => { if (e.key === "Enter") handleRenameSubmit(); if (e.key === "Escape") setEditingTitle(false); }}
              style={{ background: "none", border: "none", borderBottom: "1px solid #3a3a3a", color: "#e8e6e1", fontSize: "14px", fontWeight: 500, fontFamily: "inherit", padding: "2px 0", flex: 1, outline: "none" }}
            />
          ) : (
            <span
              onDoubleClick={() => { setTitleInput(activeChat?.title || ""); setEditingTitle(true); }}
              title="Double-click to rename"
              style={{ fontSize: "14px", fontWeight: 500, color: "#e8e6e1", cursor: "text" }}>
              {activeChat?.title || "New chat"}
            </span>
          )}
          {user && <span style={{ fontSize: "12px", color: "#444" }}>{user.email}</span>}
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
          <div style={{ maxWidth: "720px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "20px" }}>

            {messagesLoading && (
              <div style={{ textAlign: "center", color: "#555", fontSize: "13px", paddingTop: "40px" }}>
                Loading messages...
              </div>
            )}

            {!messagesLoading && allMessages.length === 0 && (
              <div style={{ textAlign: "center", color: "#444", fontSize: "14px", paddingTop: "60px" }}>
                <div style={{ fontSize: "28px", marginBottom: "12px", opacity: 0.3 }}>✦</div>
                Start the conversation
              </div>
            )}

            {allMessages.map((msg) => (
              <div key={msg.id} style={{ display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start", animation: "fadeUp .2s ease" }}>
                <div suppressHydrationWarning style={{ fontSize: "11px", color: "#555", marginBottom: "6px", fontWeight: 500, letterSpacing: "0.05em" }}>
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
                <div style={{
                  maxWidth: "85%", padding: "12px 16px",
                  background: msg.role === "user" ? "#1e1e1e" : "#141414",
                  border: `1px solid ${msg.role === "user" ? "#2a2a2a" : "#1e1e1e"}`,
                  borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                  fontSize: "14px", lineHeight: "1.6", color: "#e8e6e1",
                }}>
                  {msg.role === "assistant" ? renderContent(msg.content) : msg.content}
                </div>
              </div>
            ))}

            {sendMessage.isPending && (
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

        {/* Input */}
        <div style={{ padding: "16px 24px 24px", background: "#0f0f0f" }}>
          <div style={{ maxWidth: "720px", margin: "0 auto" }}>
            {/* File previews */}
            {files.length > 0 && (
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
                {files.map((f, i) => (
                <div key={i}
                    style={{
                    display: "flex", alignItems: "center", gap: "6px",
                    padding: "6px 10px", background: "#1a1a1a",
                    border: "1px solid #2a2a2a", borderRadius: "8px",
                    fontSize: "12px", color: "#c8b89a", maxWidth: "200px",
                    }}>
                    <FileTypeIcon name={f.name} />
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
                    {f.name}
                    </span>
                    <span style={{ fontSize: "10px", color: "#555", flexShrink: 0 }}>
                    {(f.size / 1024).toFixed(0)}KB
                    </span>
                    <button
                    onClick={() => setFiles(p => p.filter((_, j) => j !== i))}
                    style={{
                        background: "none", border: "none", color: "#666",
                        cursor: "pointer", padding: "0 0 0 2px",
                        display: "flex", flexShrink: 0,
                        transition: "color .15s",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.color = "#e24b4a")}
                    onMouseLeave={e => (e.currentTarget.style.color = "#666")}>
                    <I.X />
                    </button>
                </div>
                ))}
            </div>
            )}

            <div className="ia" style={{ display: "flex", alignItems: "flex-end", gap: "8px", background: "#141414", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "8px 8px 8px 12px", transition: "border-color .15s" }}>
              <input 
                ref={fileInputRef} 
                type="file" 
                multiple
                onChange={(e) => { 
                    if (e.target.files) {
                    const selectedFiles = Array.from(e.target.files);
                    setFiles(p => [...p, ...selectedFiles]); 
                    }
                    e.target.value = ""; 
                }}
                style={{ display: "none" }} 
                />
              <button onClick={() => fileInputRef.current?.click()} className="nb"
                style={{ background: "none", border: "none", color: "#555", cursor: "pointer", padding: "6px", borderRadius: "6px", display: "flex", flexShrink: 0 }}>
                <I.Plus />
              </button>
              <textarea ref={textareaRef} value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={user ? "Ask anything about your documents..." : "Sign in to start chatting..."}
                disabled={false}
                rows={1}
                style={{ flex: 1, background: "none", border: "none", color: "#e8e6e1", fontSize: "14px", lineHeight: "1.5", resize: "none", fontFamily: "inherit", padding: "6px 0", maxHeight: "160px", overflowY: "auto", opacity: user ? 1 : 0.4 }}
              />
              <button onClick={handleSend} disabled={!canSend} className="sb"
                style={{ background: canSend ? "#c8b89a" : "#1e1e1e", border: "none", borderRadius: "8px", color: canSend ? "#0f0f0f" : "#555", cursor: !canSend ? "not-allowed" : "pointer", padding: "8px 12px", display: "flex", alignItems: "center", flexShrink: 0, transition: "all .15s" }}>
                <I.Send />
              </button>
            </div>

            <div style={{ fontSize: "11px", color: "#444", textAlign: "center", marginTop: "8px" }}>
              {user
                ? "Enter to send · Shift+Enter for new line · Double-click title to rename"
                : <span><button onClick={() => router.push("/login")} style={{ background: "none", border: "none", color: "#c8b89a", cursor: "pointer", fontSize: "11px", fontFamily: "inherit", padding: 0 }}>Sign in</button>{" "}to start chatting</span>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};