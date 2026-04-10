"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { useAuthStore } from "@/stores/auth";
import client from "@/api/client";

interface UserFile {
  id: string;
  title: string;
  mime_type: string;
  size_bytes: number;
  status: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

// ── Mock data ──────────────────────────────────────────
const MOCK_FILES: UserFile[] = [
  {
    id: "1",
    title: "Financial_Report_Q1.pdf",
    mime_type: "application/pdf",
    size_bytes: 2300000,
    status: "ready",
    owner_id: "user-1",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Balance_Sheet_2024.xlsx",
    mime_type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    size_bytes: 845000,
    status: "ready",
    owner_id: "user-1",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Investment_Strategy.docx",
    mime_type: "application/msword",
    size_bytes: 120000,
    status: "processing",
    owner_id: "user-1",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "4",
    title: "market_analysis.png",
    mime_type: "image/png",
    size_bytes: 3100000,
    status: "ready",
    owner_id: "user-1",
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "5",
    title: "portfolio_data.csv",
    mime_type: "text/csv",
    size_bytes: 54000,
    status: "failed",
    owner_id: "user-1",
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// ── Icons ──────────────────────────────────────────────
const UploadIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>
);

const MoreIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>
  </svg>
);

const ShareIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
  </svg>
);

const RenameIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);

const DownloadIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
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

const LoaderIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    style={{ animation: "spin 1s linear infinite" }}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
);

// ── File type badge ────────────────────────────────────
const FileTypeBadge = ({ mimeType, title }: { mimeType: string; title: string }) => {
  const ext = title.split(".").pop()?.toLowerCase() || "";
  const mime = mimeType.toLowerCase();

  const isImage = mime.startsWith("image/") || ["jpg","jpeg","png","gif","webp","svg"].includes(ext);
  const isPdf = mime.includes("pdf") || ext === "pdf";
  const isDoc = mime.includes("word") || ["doc","docx"].includes(ext);
  const isSheet = mime.includes("sheet") || mime.includes("csv") || ["xls","xlsx","csv"].includes(ext);
  const isText = mime.includes("text") || ext === "txt";
  const isCode = ["py","js","ts","json","yaml","yml","md"].includes(ext);

  const config = isImage
    ? { label: "IMG", color: "#5DCAA5", bg: "#5DCAA510" }
    : isPdf
    ? { label: "PDF", color: "#E24B4A", bg: "#E24B4A10" }
    : isDoc
    ? { label: "DOC", color: "#378ADD", bg: "#378ADD10" }
    : isSheet
    ? { label: "XLS", color: "#639922", bg: "#63992210" }
    : isCode
    ? { label: "CODE", color: "#c8b89a", bg: "#c8b89a10" }
    : isText
    ? { label: "TXT", color: "#888", bg: "#88888810" }
    : { label: ext.toUpperCase() || "FILE", color: "#666", bg: "#66666610" };

  return (
    <div style={{
      width: "40px", height: "40px", borderRadius: "8px",
      background: config.bg, border: `1px solid ${config.color}22`,
      display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0,
    }}>
      <span style={{
        fontSize: "9px", fontWeight: 700, color: config.color,
        letterSpacing: "0.04em",
      }}>
        {config.label}
      </span>
    </div>
  );
};

// ── Format helpers ─────────────────────────────────────
const formatSize = (bytes: number): string => {
  if (bytes === 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

const formatDate = (iso: string): string => {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const StatusBadge = ({ status }: { status: string }) => {
  const config = {
    ready: { color: "#5DCAA5", label: "Ready" },
    processing: { color: "#c8b89a", label: "Processing" },
    pending: { color: "#888", label: "Pending" },
    failed: { color: "#E24B4A", label: "Failed" },
  }[status] || { color: "#888", label: status };

  return (
    <span style={{
      fontSize: "10px", fontWeight: 600, color: config.color,
      background: `${config.color}15`, borderRadius: "4px",
      padding: "2px 6px", letterSpacing: "0.04em",
    }}>
      {config.label}
    </span>
  );
};

// ── Dropdown menu ──────────────────────────────────────
function DropdownMenu({
  file,
  onClose,
  onRename,
  onDelete,
}: {
  file: UserFile;
  onClose: () => void;
  onRename: (file: UserFile) => void;
  onDelete: (id: string) => void;
}) {
  const items = [
    { icon: <ShareIcon />, label: "Share", action: () => { alert("Share coming soon"); onClose(); } },
    { icon: <RenameIcon />, label: "Rename", action: () => { onRename(file); onClose(); } },
    { icon: <DownloadIcon />, label: "Download", action: () => { window.open(`/api/files/${file.id}/download`); onClose(); } },
    { icon: <TrashIcon />, label: "Delete", action: () => { onDelete(file.id); onClose(); }, danger: true },
  ];

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 40 }} />
      <div style={{
        position: "absolute", right: 0, top: "28px", zIndex: 50,
        background: "#1a1a1a", border: "1px solid #2a2a2a",
        borderRadius: "8px", padding: "4px", minWidth: "140px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
      }}>
        {items.map((item) => (
          <button key={item.label} onClick={item.action}
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: "8px",
              padding: "7px 10px", background: "none", border: "none",
              borderRadius: "5px", cursor: "pointer", fontSize: "13px",
              color: item.danger ? "#E24B4A" : "#aaa", fontFamily: "inherit",
              textAlign: "left", transition: "background .1s",
            }}
            onMouseEnter={e => (e.currentTarget.style.background = "#2a2a2a")}
            onMouseLeave={e => (e.currentTarget.style.background = "none")}>
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
    </>
  );
}

// ── Main page ──────────────────────────────────────────
export default function FilesPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<UserFile[]>(MOCK_FILES); //TODO: load from API
  const [loading, setLoading] = useState(false); //TODO: set to true for real API
  const [uploading, setUploading] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [error, setError] = useState("");

  //TODO: set to true for real API
  // load files
//   useState(() => {
//     client.get<UserFile[]>("/api/files/")
//       .then(r => setFiles(r.data))
//       .catch(() => setError("Failed to load files"))
//       .finally(() => setLoading(false));
//   });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setUploading(true);
    const form = new FormData();
    const file = e.target.files[0];
    form.append("file", file);
    form.append("title", file.name);
    try {
      const res = await client.post<UserFile>("/api/files/", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setFiles(prev => [res.data, ...prev]);
    } catch {
      setError("Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this file?")) return;
    try {
      await client.delete(`/api/files/${id}`);
      setFiles(prev => prev.filter(f => f.id !== id));
    } catch {
      setError("Delete failed");
    }
  };

  const handleRenameSubmit = async (id: string) => {
    if (!renameValue.trim()) { setRenamingId(null); return; }
    try {
      const res = await client.patch<UserFile>(`/api/files/${id}`, { title: renameValue.trim() });
      setFiles(prev => prev.map(f => f.id === id ? res.data : f));
    } catch {
      setError("Rename failed");
    } finally {
      setRenamingId(null);
    }
  };

  const cols = ["Name", "Status", "Uploaded", "Size", ""];
  return (
    <div style={{
      display: "flex", height: "100vh",
      fontFamily: "'DM Sans','Helvetica Neue',sans-serif",
      background: "#0f0f0f", color: "#e8e6e1", overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes spin { to { transform:rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0;transform:translateY(6px); } to { opacity:1;transform:translateY(0); } }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-thumb { background:#2a2a2a; border-radius:2px; }
        .row:hover { background:#141414 !important; }
        .upload-btn:hover { background:#1e1e1e !important; color:#e8e6e1 !important; }
        .more-btn:hover { background:#2a2a2a !important; color:#e8e6e1 !important; }
      `}</style>

      <Sidebar />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Header */}
        <div style={{
          padding: "16px 32px", borderBottom: "1px solid #1e1e1e",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "#0f0f0f",
        }}>
          <div>
            <div style={{ fontSize: "16px", fontWeight: 500, color: "#e8e6e1" }}>Files</div>
            <div style={{ fontSize: "12px", color: "#555", marginTop: "2px" }}>
              {files.length} {files.length === 1 ? "file" : "files"}
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            {error && (
              <span style={{ fontSize: "12px", color: "#E24B4A" }}>{error}</span>
            )}
            <input ref={fileInputRef} type="file" onChange={handleUpload} style={{ display: "none" }} />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="upload-btn"
              style={{
                display: "flex", alignItems: "center", gap: "7px",
                padding: "8px 16px", background: "#c8b89a", border: "none",
                borderRadius: "8px", color: "#0f0f0f", cursor: uploading ? "not-allowed" : "pointer",
                fontSize: "13px", fontWeight: 600, fontFamily: "inherit",
                opacity: uploading ? 0.7 : 1, transition: "all .15s",
              }}>
              {uploading ? <LoaderIcon /> : <UploadIcon />}
              {uploading ? "Uploading..." : "Upload file"}
            </button>
          </div>
        </div>

        {/* Table */}
        <div style={{ flex: 1, overflowY: "auto", padding: "0 32px 32px" }}>

          {/* Column headers */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "2fr 100px 120px 80px 40px",
            padding: "12px 16px",
            borderBottom: "1px solid #1a1a1a",
            position: "sticky", top: 0, background: "#0f0f0f", zIndex: 10,
          }}>
            {cols.map(col => (
              <div key={col} style={{ fontSize: "11px", color: "#444", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                {col}
              </div>
            ))}
          </div>

          {/* Loading */}
          {loading && (
            <div style={{ padding: "60px", textAlign: "center", color: "#555", fontSize: "13px" }}>
              Loading files...
            </div>
          )}

          {/* Empty */}
          {!loading && files.length === 0 && (
            <div style={{ padding: "80px", textAlign: "center", color: "#444", fontSize: "14px" }}>
              <div style={{ fontSize: "32px", marginBottom: "12px", opacity: 0.3 }}>✦</div>
              <div>No files yet</div>
              <div style={{ fontSize: "12px", color: "#333", marginTop: "6px" }}>
                Upload a file to get started
              </div>
            </div>
          )}

          {/* Rows */}
          {files.map((file, idx) => (
            <div key={file.id}
              className="row"
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 100px 120px 80px 40px",
                padding: "12px 16px",
                borderBottom: "1px solid #1a1a1a",
                alignItems: "center",
                animation: `fadeUp .2s ease ${idx * 0.03}s both`,
                transition: "background .1s",
                position: "relative",
              }}>

              {/* Name + icon */}
              <div style={{ display: "flex", alignItems: "center", gap: "12px", overflow: "hidden" }}>
                <FileTypeBadge mimeType={file.mime_type} title={file.title} />
                <div style={{ overflow: "hidden" }}>
                  {renamingId === file.id ? (
                    <input
                      autoFocus
                      value={renameValue}
                      onChange={e => setRenameValue(e.target.value)}
                      onBlur={() => handleRenameSubmit(file.id)}
                      onKeyDown={e => {
                        if (e.key === "Enter") handleRenameSubmit(file.id);
                        if (e.key === "Escape") setRenamingId(null);
                      }}
                      style={{
                        background: "none", border: "none",
                        borderBottom: "1px solid #3a3a3a",
                        color: "#e8e6e1", fontSize: "13px",
                        fontFamily: "inherit", outline: "none",
                        width: "100%", padding: "1px 0",
                      }}
                    />
                  ) : (
                    <div style={{
                      fontSize: "13px", fontWeight: 500, color: "#e8e6e1",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {file.title}
                    </div>
                  )}
                  <div style={{ fontSize: "11px", color: "#555", marginTop: "1px" }}>
                    {file.mime_type || "unknown type"}
                  </div>
                </div>
              </div>

              {/* Status */}
              <div><StatusBadge status={file.status} /></div>

              {/* Date */}
              <div style={{ fontSize: "12px", color: "#666" }}>
                {formatDate(file.created_at)}
              </div>

              {/* Size */}
              <div style={{ fontSize: "12px", color: "#666" }}>
                {formatSize(file.size_bytes)}
              </div>

              {/* More button */}
              <div style={{ position: "relative" }}>
                <button
                  onClick={() => setOpenMenuId(openMenuId === file.id ? null : file.id)}
                  className="more-btn"
                  style={{
                    background: "none", border: "none", color: "#555",
                    cursor: "pointer", padding: "6px", borderRadius: "6px",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all .1s",
                  }}>
                  <MoreIcon />
                </button>

                {openMenuId === file.id && (
                  <DropdownMenu
                    file={file}
                    onClose={() => setOpenMenuId(null)}
                    onRename={f => { setRenamingId(f.id); setRenameValue(f.title); }}
                    onDelete={handleDelete}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
