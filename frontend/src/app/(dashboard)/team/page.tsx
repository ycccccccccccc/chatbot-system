"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import { useAuthStore } from "@/stores/auth";

type Role = "admin" | "editor" | "viewer";

interface Member {
  id: string;
  username: string;
  email: string;
  role: Role;
  status: "active" | "invited";
  joined_at: string;
  avatar_color: string;
}

const MOCK_MEMBERS: Member[] = [
  { id: "1", username: "Jessica", email: "jessica@finbot.com", role: "admin", status: "active", joined_at: "2026-01-10T00:00:00Z", avatar_color: "#c8b89a" },
  { id: "2", username: "Alex Chen", email: "alex.chen@finbot.com", role: "editor", status: "active", joined_at: "2026-02-03T00:00:00Z", avatar_color: "#5DCAA5" },
  { id: "3", username: "Marcus Rivera", email: "marcus@finbot.com", role: "editor", status: "active", joined_at: "2026-02-14T00:00:00Z", avatar_color: "#378ADD" },
  { id: "4", username: "Sarah Kim", email: "sarah.kim@finbot.com", role: "viewer", status: "active", joined_at: "2026-03-01T00:00:00Z", avatar_color: "#D85A30" },
  { id: "5", username: "Jordan Lee", email: "jordan@finbot.com", role: "viewer", status: "invited", joined_at: "2026-04-08T00:00:00Z", avatar_color: "#7F77DD" },
];

const ROLE_CONFIG: Record<Role, { label: string; color: string; bg: string }> = {
  admin:  { label: "Admin",  color: "#c8b89a", bg: "#c8b89a15" },
  editor: { label: "Editor", color: "#5DCAA5", bg: "#5DCAA515" },
  viewer: { label: "Viewer", color: "#555",    bg: "#55555515" },
};

// ── Icons ──────────────────────────────────────────────
const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const ChevronIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

const TrashIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
);

// ── Avatar ─────────────────────────────────────────────
function Avatar({ name, color, size = 36 }: { name: string; color: string; size?: number }) {
  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `${color}22`, border: `1px solid ${color}44`,
      display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0,
    }}>
      <span style={{ fontSize: size * 0.33, fontWeight: 600, color }}>{initials}</span>
    </div>
  );
}

// ── Role dropdown ──────────────────────────────────────
function RoleDropdown({ member, isAdmin, onChangeRole }: {
  member: Member;
  isAdmin: boolean;
  onChangeRole: (id: string, role: Role) => void;
}) {
  const [open, setOpen] = useState(false);
  const cfg = ROLE_CONFIG[member.role];

  if (!isAdmin || member.role === "admin") {
    return (
      <span style={{
        fontSize: "11px", fontWeight: 600, color: cfg.color,
        background: cfg.bg, borderRadius: "4px", padding: "3px 8px",
        letterSpacing: "0.04em",
      }}>
        {cfg.label}
      </span>
    );
  }

  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: "flex", alignItems: "center", gap: "5px",
          fontSize: "11px", fontWeight: 600, color: cfg.color,
          background: cfg.bg, borderRadius: "4px", padding: "3px 8px",
          border: "none", cursor: "pointer", fontFamily: "inherit",
          letterSpacing: "0.04em",
        }}>
        {cfg.label}
        <ChevronIcon />
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 40 }} />
          <div style={{
            position: "absolute", top: "28px", left: 0, zIndex: 50,
            background: "#1a1a1a", border: "1px solid #2a2a2a",
            borderRadius: "8px", padding: "4px", minWidth: "110px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
          }}>
            {(["editor", "viewer"] as Role[]).map(role => {
              const r = ROLE_CONFIG[role];
              return (
                <button key={role}
                  onClick={() => { onChangeRole(member.id, role); setOpen(false); }}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", gap: "8px",
                    padding: "7px 10px", background: "none", border: "none",
                    borderRadius: "5px", cursor: "pointer", fontSize: "12px",
                    color: r.color, fontFamily: "inherit", textAlign: "left",
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#2a2a2a")}
                  onMouseLeave={e => (e.currentTarget.style.background = "none")}>
                  {r.label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// ── Main ───────────────────────────────────────────────
export default function TeamPage() {
  const { user } = useAuthStore();
  const [members, setMembers] = useState<Member[]>(MOCK_MEMBERS);
  const [search, setSearch] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteError, setInviteError] = useState("");

  // treat current user as admin for demo
  const isAdmin = true;

  const filtered = members.filter(m =>
    m.username.toLowerCase().includes(search.toLowerCase()) ||
    m.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleChangeRole = (id: string, role: Role) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, role } : m));
  };

  const handleRemove = (id: string) => {
    if (!confirm("Remove this member from the group?")) return;
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  const handleInvite = () => {
    setInviteError("");
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!inviteEmail.trim()) return;
    if (!emailRegex.test(inviteEmail)) { setInviteError("Enter a valid email"); return; }
    if (members.find(m => m.email === inviteEmail)) { setInviteError("Already a member"); return; }

    const colors = ["#5DCAA5", "#378ADD", "#D85A30", "#7F77DD", "#c8b89a"];
    const newMember: Member = {
      id: Date.now().toString(),
      username: inviteEmail.split("@")[0],
      email: inviteEmail,
      role: "viewer",
      status: "invited",
      joined_at: new Date().toISOString(),
      avatar_color: colors[members.length % colors.length],
    };
    setMembers(prev => [...prev, newMember]);
    setInviteEmail("");
  };

  const formatDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  const adminCount = members.filter(m => m.role === "admin").length;
  const activeCount = members.filter(m => m.status === "active").length;

  return (
    <div style={{
      display: "flex", height: "100vh",
      fontFamily: "'DM Sans','Helvetica Neue',sans-serif",
      background: "#0f0f0f", color: "#e8e6e1", overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-thumb { background:#2a2a2a; border-radius:2px; }
        .row:hover { background:#141414 !important; }
        .remove-btn { opacity:0; transition:opacity .15s; }
        .row:hover .remove-btn { opacity:1; }
      `}</style>

      <Sidebar />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Header */}
        <div style={{
          padding: "16px 32px", borderBottom: "1px solid #1e1e1e",
          background: "#0f0f0f",
        }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px" }}>
            <div>
              <div style={{ fontSize: "16px", fontWeight: 500, color: "#e8e6e1" }}>Team</div>
              <div style={{ fontSize: "12px", color: "#555", marginTop: "2px" }}>
                {activeCount} active · {members.length} total
              </div>
            </div>

            {/* Search + invite */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                {/* Search bar */}
                <div style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  background: "#141414", border: "1px solid #2a2a2a",
                  borderRadius: "8px", padding: "7px 12px",
                  width: "220px",
                }}>
                  <span style={{ color: "#555", display: "flex" }}><SearchIcon /></span>
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder={isAdmin ? "Search or invite by email..." : "Search members..."}
                    style={{
                      background: "none", border: "none", color: "#e8e6e1",
                      fontSize: "13px", outline: "none", fontFamily: "inherit",
                      width: "100%",
                    }}
                  />
                </div>

                {/* Invite button — admin only */}
                {isAdmin && (
                  <button
                    onClick={() => { setInviteEmail(search); handleInvite(); }}
                    style={{
                      display: "flex", alignItems: "center", gap: "7px",
                      padding: "8px 14px", background: "#c8b89a",
                      border: "none", borderRadius: "8px",
                      color: "#0f0f0f", cursor: "pointer",
                      fontSize: "13px", fontWeight: 600, fontFamily: "inherit",
                      transition: "opacity .15s",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.opacity = "0.85")}
                    onMouseLeave={e => (e.currentTarget.style.opacity = "1")}>
                    <PlusIcon />
                    Invite
                  </button>
                )}
              </div>
              {inviteError && (
                <span style={{ fontSize: "11px", color: "#E24B4A" }}>{inviteError}</span>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <div style={{ flex: 1, overflowY: "auto", padding: "0 32px 32px" }}>

          {/* Column headers */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "2fr 1.5fr 120px 130px 40px",
            padding: "12px 16px",
            borderBottom: "1px solid #1a1a1a",
            position: "sticky", top: 0, background: "#0f0f0f", zIndex: 10,
          }}>
            {["Name", "Email", "Role", "Joined", ""].map(col => (
              <div key={col} style={{ fontSize: "11px", color: "#444", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                {col}
              </div>
            ))}
          </div>

          {/* Empty */}
          {filtered.length === 0 && (
            <div style={{ padding: "60px", textAlign: "center", color: "#444", fontSize: "13px" }}>
              No members found
            </div>
          )}

          {/* Rows */}
          {filtered.map((member, idx) => (
            <div key={member.id}
              className="row"
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1.5fr 120px 130px 40px",
                padding: "12px 16px",
                borderBottom: "1px solid #1a1a1a",
                alignItems: "center",
                transition: "background .1s",
                animation: `fadeIn .2s ease ${idx * 0.03}s both`,
                position: "relative",
              }}>

              {/* Name + avatar */}
              <div style={{ display: "flex", alignItems: "center", gap: "12px", overflow: "hidden" }}>
                <Avatar name={member.username} color={member.avatar_color} />
                <div style={{ overflow: "hidden" }}>
                  <div style={{ fontSize: "13px", fontWeight: 500, color: "#e8e6e1", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {member.username}
                    {member.id === "1" && (
                      <span style={{ fontSize: "10px", color: "#555", marginLeft: "6px" }}>(you)</span>
                    )}
                  </div>
                  {member.status === "invited" && (
                    <div style={{ fontSize: "10px", color: "#c8b89a", marginTop: "1px", letterSpacing: "0.04em" }}>
                      Pending invite
                    </div>
                  )}
                </div>
              </div>

              {/* Email */}
              <div style={{ fontSize: "12px", color: "#666", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", paddingRight: "12px" }}>
                {member.email}
              </div>

              {/* Role */}
              <div>
                <RoleDropdown
                  member={member}
                  isAdmin={isAdmin}
                  onChangeRole={handleChangeRole}
                />
              </div>

              {/* Joined */}
              <div style={{ fontSize: "12px", color: "#666" }}>
                {formatDate(member.joined_at)}
              </div>

              {/* Remove — admin only, can't remove self or other admins */}
              <div>
                {isAdmin && member.role !== "admin" && (
                  <button
                    onClick={() => handleRemove(member.id)}
                    className="remove-btn"
                    style={{
                      background: "none", border: "none", color: "#555",
                      cursor: "pointer", padding: "4px", borderRadius: "5px",
                      display: "flex",
                    }}
                    onMouseEnter={e => { (e.currentTarget.style.color = "#E24B4A"); (e.currentTarget.style.background = "#E24B4A15"); }}
                    onMouseLeave={e => { (e.currentTarget.style.color = "#555"); (e.currentTarget.style.background = "none"); }}>
                    <TrashIcon />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
