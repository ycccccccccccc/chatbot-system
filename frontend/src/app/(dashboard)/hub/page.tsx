"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";

interface Tool {
  id: string;
  name: string;
  description: string;
  status: "connected" | "available" | "coming_soon";
  icon: string;
  group: string;
}

const MOCK_TOOLS: Tool[] = [
  // Market Data
  { id: "bloomberg", name: "Bloomberg", description: "Real-time market data, news, and financial analytics", status: "available", icon: "B", group: "Market Data" },
  { id: "refinitiv", name: "Refinitiv", description: "Financial data and infrastructure for trading", status: "coming_soon", icon: "R", group: "Market Data" },
  { id: "yahoo-finance", name: "Yahoo Finance", description: "Free stock quotes, charts, and financial news", status: "connected", icon: "Y", group: "Market Data" },
  { id: "alpha-vantage", name: "Alpha Vantage", description: "Stock, forex, and crypto market data via API", status: "available", icon: "A", group: "Market Data" },

  // Internal Data
  { id: "snowflake", name: "Snowflake", description: "Cloud data warehouse for structured internal data", status: "connected", icon: "S", group: "Internal Data" },
  { id: "bigquery", name: "BigQuery", description: "Google's serverless data warehouse at scale", status: "available", icon: "G", group: "Internal Data" },
  { id: "notion", name: "Notion", description: "Internal wikis, databases, and project docs", status: "available", icon: "N", group: "Internal Data" },
  { id: "airtable", name: "Airtable", description: "Structured internal data and workflow tracking", status: "coming_soon", icon: "At", group: "Internal Data" },

  // Documents
  { id: "google-drive", name: "Google Drive", description: "Access and index documents from your Drive", status: "connected", icon: "Gd", group: "Documents" },
  { id: "sharepoint", name: "SharePoint", description: "Microsoft enterprise document management", status: "available", icon: "Sp", group: "Documents" },
  { id: "dropbox", name: "Dropbox", description: "Cloud file storage and document collaboration", status: "coming_soon", icon: "D", group: "Documents" },
  { id: "confluence", name: "Confluence", description: "Atlassian team knowledge base and documentation", status: "available", icon: "C", group: "Documents" },

  // Analytics
  { id: "slack", name: "Slack", description: "Pull conversation context and channel summaries", status: "connected", icon: "Sl", group: "Analytics" },
  { id: "tableau", name: "Tableau", description: "Business intelligence and data visualization", status: "available", icon: "T", group: "Analytics" },
  { id: "looker", name: "Looker", description: "Google's business intelligence and data platform", status: "coming_soon", icon: "L", group: "Analytics" },
  { id: "powerbi", name: "Power BI", description: "Microsoft analytics and reporting platform", status: "available", icon: "P", group: "Analytics" },
];

const GROUPS = ["Market Data", "Internal Data", "Documents", "Analytics"];

const GROUP_ICONS: Record<string, React.ReactNode> = {
  "Market Data": (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
  ),
  "Internal Data": (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
    </svg>
  ),
  "Documents": (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/>
    </svg>
  ),
  "Analytics": (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
    </svg>
  ),
};

const GROUP_COLORS: Record<string, string> = {
  "Market Data": "#5DCAA5",
  "Internal Data": "#378ADD",
  "Documents": "#c8b89a",
  "Analytics": "#D85A30",
};

const ICON_COLORS: Record<string, { bg: string; color: string }> = {
  bloomberg: { bg: "#1a1a2e", color: "#4a9eff" },
  refinitiv: { bg: "#1a1a1a", color: "#888" },
  "yahoo-finance": { bg: "#1a0d1a", color: "#a855f7" },
  "alpha-vantage": { bg: "#0d1a1a", color: "#5DCAA5" },
  snowflake: { bg: "#0d1a2e", color: "#378ADD" },
  bigquery: { bg: "#0d1a1a", color: "#5DCAA5" },
  notion: { bg: "#1a1a1a", color: "#e8e6e1" },
  airtable: { bg: "#1a0d1a", color: "#D85A30" },
  "google-drive": { bg: "#0d1a0d", color: "#5DCAA5" },
  sharepoint: { bg: "#0d1028", color: "#378ADD" },
  dropbox: { bg: "#0d1428", color: "#378ADD" },
  confluence: { bg: "#0d1428", color: "#4a9eff" },
  slack: { bg: "#1a0d28", color: "#c8b89a" },
  tableau: { bg: "#1a0d0d", color: "#E24B4A" },
  looker: { bg: "#0d1a1a", color: "#5DCAA5" },
  powerbi: { bg: "#1a1a0d", color: "#c8b89a" },
};

function StatusBadge({ status }: { status: Tool["status"] }) {
  const config = {
    connected: { label: "Connected", color: "#5DCAA5", bg: "#5DCAA515" },
    available: { label: "Connect", color: "#c8b89a", bg: "#c8b89a15" },
    coming_soon: { label: "Coming soon", color: "#555", bg: "#55555515" },
  }[status];

  return (
    <span style={{
      fontSize: "10px", fontWeight: 600, color: config.color,
      background: config.bg, borderRadius: "4px",
      padding: "3px 7px", letterSpacing: "0.04em", whiteSpace: "nowrap",
    }}>
      {config.label}
    </span>
  );
}

function ToolCard({ tool, onToggle }: { tool: Tool; onToggle: (id: string) => void }) {
  const iconStyle = ICON_COLORS[tool.id] || { bg: "#1a1a1a", color: "#888" };

  return (
    <div
      style={{
        background: "#0f0f0f",
        border: `1px solid ${tool.status === "connected" ? "#1e2a1e" : "#1e1e1e"}`,
        borderRadius: "10px",
        padding: "16px",
        display: "flex",
        alignItems: "flex-start",
        gap: "14px",
        transition: "border-color .15s, background .15s",
        cursor: tool.status === "coming_soon" ? "default" : "pointer",
        position: "relative",
        overflow: "hidden",
      }}
      onMouseEnter={e => {
        if (tool.status !== "coming_soon") {
          (e.currentTarget as HTMLDivElement).style.borderColor = tool.status === "connected" ? "#2a3a2a" : "#2a2a2a";
          (e.currentTarget as HTMLDivElement).style.background = "#141414";
        }
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.borderColor = tool.status === "connected" ? "#1e2a1e" : "#1e1e1e";
        (e.currentTarget as HTMLDivElement).style.background = "#0f0f0f";
      }}>

      {/* connected indicator */}
      {tool.status === "connected" && (
        <div style={{
          position: "absolute", top: 0, right: 0,
          width: "0", height: "0",
          borderLeft: "20px solid transparent",
          borderTop: "20px solid #5DCAA530",
        }} />
      )}

      {/* Icon */}
      <div style={{
        width: "40px", height: "40px", borderRadius: "8px",
        background: iconStyle.bg, border: `1px solid ${iconStyle.color}22`,
        display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0,
      }}>
        <span style={{ fontSize: "11px", fontWeight: 700, color: iconStyle.color }}>
          {tool.icon}
        </span>
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", marginBottom: "4px" }}>
          <span style={{ fontSize: "13px", fontWeight: 500, color: tool.status === "coming_soon" ? "#555" : "#e8e6e1" }}>
            {tool.name}
          </span>
          <StatusBadge status={tool.status} />
        </div>
        <div style={{ fontSize: "12px", color: "#555", lineHeight: "1.5" }}>
          {tool.description}
        </div>
        {tool.status !== "coming_soon" && (
          <button
            onClick={() => onToggle(tool.id)}
            style={{
              marginTop: "10px", padding: "4px 10px",
              background: tool.status === "connected" ? "#1a1a1a" : "#c8b89a15",
              border: `1px solid ${tool.status === "connected" ? "#2a2a2a" : "#c8b89a44"}`,
              borderRadius: "6px", cursor: "pointer",
              fontSize: "11px", fontWeight: 500,
              color: tool.status === "connected" ? "#666" : "#c8b89a",
              fontFamily: "inherit", transition: "all .15s",
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.background = tool.status === "connected" ? "#2a1a1a" : "#c8b89a25";
              (e.currentTarget as HTMLButtonElement).style.color = tool.status === "connected" ? "#E24B4A" : "#e8e6e1";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.background = tool.status === "connected" ? "#1a1a1a" : "#c8b89a15";
              (e.currentTarget as HTMLButtonElement).style.color = tool.status === "connected" ? "#666" : "#c8b89a";
            }}>
            {tool.status === "connected" ? "Disconnect" : "Connect"}
          </button>
        )}
      </div>
    </div>
  );
}

export default function HubPage() {
  const [tools, setTools] = useState<Tool[]>(MOCK_TOOLS);
  const [activeGroup, setActiveGroup] = useState<string>("All");

  const connectedCount = tools.filter(t => t.status === "connected").length;

  const handleToggle = (id: string) => {
    setTools(prev => prev.map(t =>
      t.id === id
        ? { ...t, status: t.status === "connected" ? "available" : "connected" }
        : t
    ));
  };

  const filtered = activeGroup === "All"
    ? tools
    : tools.filter(t => t.group === activeGroup);

  const groupedTools = activeGroup === "All"
    ? GROUPS.reduce((acc, g) => ({ ...acc, [g]: tools.filter(t => t.group === g) }), {} as Record<string, Tool[]>)
    : { [activeGroup]: filtered };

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
        .tab-btn:hover { color:#e8e6e1 !important; }
      `}</style>

      <Sidebar />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Header */}
        <div style={{
          padding: "16px 32px", borderBottom: "1px solid #1e1e1e",
          background: "#0f0f0f",
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
            <div>
              <div style={{ fontSize: "16px", fontWeight: 500, color: "#e8e6e1" }}>Hub</div>
              <div style={{ fontSize: "12px", color: "#555", marginTop: "2px" }}>
                {connectedCount} of {tools.length} integrations connected
              </div>
            </div>
          </div>

          {/* Group tabs */}
          <div style={{ display: "flex", gap: "4px" }}>
            {["All", ...GROUPS].map(group => (
              <button key={group} onClick={() => setActiveGroup(group)}
                className="tab-btn"
                style={{
                  padding: "6px 12px", border: "none", borderRadius: "6px",
                  cursor: "pointer", fontSize: "12px", fontWeight: 500,
                  fontFamily: "inherit", transition: "all .15s",
                  background: activeGroup === group ? "#1e1e1e" : "none",
                  color: activeGroup === group ? "#e8e6e1" : "#555",
                  display: "flex", alignItems: "center", gap: "6px",
                }}>
                {group !== "All" && (
                  <span style={{ color: GROUP_COLORS[group] }}>
                    {GROUP_ICONS[group]}
                  </span>
                )}
                {group}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 32px" }}>
          {Object.entries(groupedTools).map(([group, groupTools]) => (
            <div key={group} style={{ marginBottom: "32px" }}>
              {/* Group header */}
              <div style={{
                display: "flex", alignItems: "center", gap: "8px",
                marginBottom: "12px",
              }}>
                <span style={{ color: GROUP_COLORS[group] }}>{GROUP_ICONS[group]}</span>
                <span style={{ fontSize: "12px", fontWeight: 600, color: GROUP_COLORS[group], letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  {group}
                </span>
                <span style={{ fontSize: "11px", color: "#444" }}>
                  · {groupTools.filter(t => t.status === "connected").length} connected
                </span>
              </div>

              {/* Tool grid */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: "10px",
              }}>
                {groupTools.map(tool => (
                  <ToolCard key={tool.id} tool={tool} onToggle={handleToggle} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
