"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/api/auth";
import { useAuthStore } from "@/stores/auth";

type Mode = "login" | "register";

const inputStyle: React.CSSProperties = {
  width: "100%", boxSizing: "border-box",
  background: "#0f0f0f", border: "1px solid #2a2a2a",
  borderRadius: "8px", padding: "11px 14px",
  color: "#e8e6e1", fontSize: "14px", outline: "none",
  fontFamily: "inherit", transition: "border-color .15s",
};

export default function LoginPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) return setError("Please fill in all fields");
    if (mode === "register" && !username) return setError("Username is required");
    if (password.length < 8) return setError("Password must be at least 8 characters");

    setLoading(true);
    try {
      let user;
      if (mode === "login") {
        const res = await authApi.login({ email, password });
        user = res.data;
      } else {
        const res = await authApi.register({ email, username, password });
        user = res.data;
      }
      setUser(user);
      router.push("/chats");
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "#0f0f0f", fontFamily: "'DM Sans','Helvetica Neue',sans-serif",
      padding: "16px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes slideUp { from { opacity:0;transform:translateY(16px); } to { opacity:1;transform:translateY(0); } }
        @keyframes spin { to { transform:rotate(360deg); } }
        input:focus { border-color: #3a3a3a !important; }
        .tab-btn:hover { color: #e8e6e1 !important; }
        .submit-btn:hover:not(:disabled) { opacity: 0.9; }
        .pw-toggle:hover { color: #e8e6e1 !important; }
      `}</style>

      <div style={{
        width: "100%", maxWidth: "400px",
        background: "#141414", border: "1px solid #222",
        borderRadius: "16px", padding: "40px 36px",
        animation: "slideUp .25s ease",
      }}>
        {/* Brand */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#c8b89a", letterSpacing: "0.1em", marginBottom: "6px" }}>
            FINBOT
          </div>
          <p style={{ fontSize: "13px", color: "#555", margin: 0 }}>
            Financial document assistant
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", background: "#0f0f0f", borderRadius: "10px", padding: "3px", marginBottom: "28px" }}>
          {(["login", "register"] as Mode[]).map((m) => (
            <button key={m}
              onClick={() => { setMode(m); setError(""); }}
              className="tab-btn"
              style={{
                flex: 1, padding: "8px", border: "none", cursor: "pointer",
                borderRadius: "8px", fontSize: "13px", fontWeight: 500,
                background: mode === m ? "#1e1e1e" : "none",
                color: mode === m ? "#e8e6e1" : "#555",
                transition: "all .15s", fontFamily: "inherit",
              }}>
              {m === "login" ? "Sign in" : "Register"}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>

          {/* Email */}
          <div>
            <label style={{ fontSize: "12px", color: "#666", fontWeight: 500, display: "block", marginBottom: "6px" }}>
              Email
            </label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com" style={inputStyle} autoComplete="email"
            />
          </div>

          {/* Username (register only) */}
          {mode === "register" && (
            <div style={{ animation: "slideUp .15s ease" }}>
              <label style={{ fontSize: "12px", color: "#666", fontWeight: 500, display: "block", marginBottom: "6px" }}>
                Username
              </label>
              <input
                type="text" value={username} onChange={(e) => setUsername(e.target.value)}
                placeholder="john_doe" style={inputStyle} autoComplete="username"
              />
            </div>
          )}

          {/* Password */}
          <div>
            <label style={{ fontSize: "12px", color: "#666", fontWeight: 500, display: "block", marginBottom: "6px" }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                type={showPw ? "text" : "password"} value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 characters" style={{ ...inputStyle, paddingRight: "44px" }}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="pw-toggle"
                style={{
                  position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", color: "#555", cursor: "pointer",
                  fontSize: "12px", padding: "2px",
                }}>
                {showPw ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              fontSize: "13px", color: "#e24b4a",
              background: "rgba(226,75,74,0.08)", border: "1px solid rgba(226,75,74,0.2)",
              borderRadius: "8px", padding: "10px 12px",
            }}>
              {error}
            </div>
          )}

          {/* Submit */}
          <button type="submit" disabled={loading}
            className="submit-btn"
            style={{
              marginTop: "4px", padding: "13px",
              background: "#c8b89a", border: "none", borderRadius: "8px",
              color: "#0f0f0f", fontSize: "14px", fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              transition: "opacity .15s", fontFamily: "inherit",
            }}>
            {loading && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                style={{ animation: "spin 1s linear infinite" }}>
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
            )}
            {mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>

        <p style={{ fontSize: "11px", color: "#3a3a3a", textAlign: "center", marginTop: "24px", marginBottom: 0, lineHeight: 1.6 }}>
          By continuing you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
