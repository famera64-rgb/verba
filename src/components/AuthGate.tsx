"use client";
import {VerbaToggle} from "./ui/VerbaToggle";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, LogIn, UserPlus, X } from "lucide-react";

export interface AuthUserInfo {
  id: number;
  username: string;
  displayName: string;
  role: string;
  canManageModels?:boolean;
  expiresAt?:number;
  firstUse?: {phase:string;passwordSet:boolean;hasRecovery:boolean}|null;
}

interface AuthGateProps {
  required?: boolean;
  onSuccess: (user: AuthUserInfo) => void;
  onClose?: () => void;
}

export function AuthGate({ required = false, onSuccess, onClose }: AuthGateProps) {
  const [invite,setInvite]=useState("");
  const [registration,setRegistration]=useState("loading");
  const [mode, setMode] = useState<"login" | "register">("login");
  React.useEffect(()=>{
    if(mode==="register")void fetch("/api/auth/invite",{cache:"no-store"}).then(r=>r.json()).then(d=>setRegistration(d.mode)).catch(()=>setRegistration("error"));
  },[mode]);
  const [username, setUsername] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("verba_remembered_username") || "";
    }
    return "";
  });
  const [rememberUsername, setRememberUsername] = useState(true);
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Verba-Form":"1" },
        body: JSON.stringify({
          username,
          password,
          ...(mode === "register" ? { displayName,invite } : {}),
        }),
      });
      const data = (await res.json()) as { user?: AuthUserInfo; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error || "操作失败，请重试");
        return;
      }
      if (rememberUsername) {
        localStorage.setItem("verba_remembered_username", username.trim().toLowerCase());
      } else {
        localStorage.removeItem("verba_remembered_username");
      }
      onSuccess(data.user);
    } catch {
      setError("网络请求失败，请检查服务连接");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: required ? "var(--bg-canvas)" : "rgba(15, 23, 42, 0.28)",
        backdropFilter: "blur(10px)",
        padding: 20,
      }}
      onClick={!required && onClose ? onClose : undefined}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 400,
          background: "rgba(255, 255, 255, 0.94)",
          backdropFilter: "blur(20px)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 20,
          padding: "28px 28px 24px",
          boxShadow: "0 24px 60px rgba(15, 23, 42, 0.12)",
          position: "relative",
        }}
      >
        {!required && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              width: 30,
              height: 30,
              borderRadius: 999,
              border: "none",
              background: "transparent",
              color: "var(--ink-muted)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <X size={16} />
          </button>
        )}

        <div style={{ marginBottom: 20 }}>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 22,
              fontWeight: 700,
              color: "var(--ink-primary)",
              letterSpacing: "-0.02em",
            }}
          >
            Verba
          </div>
          <div style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 4 }}>
            {mode === "login" ? "登录你的英语学习空间" : "创建账号，开始你的英语学习"}
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 4,
            padding: 4,
            borderRadius: 12,
            background: "var(--bg-subtle)",
            marginBottom: 18,
          }}
        >
          {(["login", "register"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setMode(tab);
                setError(null);
              }}
              style={{
                border: "none",
                borderRadius: 9,
                padding: "7px 12px",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                background: mode === tab ? "#fff" : "transparent",
                color: mode === tab ? "var(--ink-primary)" : "var(--ink-muted)",
                boxShadow: mode === tab ? "0 1px 4px rgba(15,23,42,0.08)" : "none",
                transition: "all 0.18s ease",
              }}
            >
              {tab === "login" ? "登录" : "注册"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 600,
                color: "var(--ink-secondary)",
                marginBottom: 6,
              }}
            >
              用户名
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="3-24位字母或数字"
              autoComplete="username"
              required
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 10,
                border: "1px solid var(--border-subtle)",
                background: "#fff",
                fontSize: 14,
                outline: "none",
              }}
            />
          </div>

          {mode==="register"&&registration==="invite"&&<label>内测码<input className="input" required autoComplete="off" placeholder="VB-XXXXX-XXXXX" value={invite} onChange={e=>setInvite(e.target.value.toUpperCase())}/></label>}
          {mode==="register"&&registration==="closed"&&<p>当前暂停注册，已有账号可直接登录。</p>}
          {mode === "register" && (
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "var(--ink-secondary)",
                  marginBottom: 6,
                }}
              >
                昵称（可选）
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="例如：Alex"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "1px solid var(--border-subtle)",
                  background: "#fff",
                  fontSize: 14,
                  outline: "none",
                }}
              />
            </div>
          )}

          <div>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 600,
                color: "var(--ink-secondary)",
                marginBottom: 6,
              }}
            >
              密码
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="至少 6 位密码"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 10,
                border: "1px solid var(--border-subtle)",
                background: "#fff",
                fontSize: 14,
                outline: "none",
              }}
            />
          </div>

          {mode === "login" && (
            <label
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                fontSize: 12.5,
                color: "var(--ink-secondary)",
                cursor: "pointer",
                userSelect: "none",
              }}
            >
              <VerbaToggle
                checked={rememberUsername}
                onChange={(e) => setRememberUsername(e.target.checked)}
              />
              <span>记住账号（登录态默认保持 30 天）</span>
            </label>
          )}

          {error && (
            <div
              style={{
                fontSize: 12.5,
                color: "#b91c1c",
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: 10,
                padding: "8px 12px",
              }}
            >
              {error}
            </div>
          )}

          <motion.button
            type="submit"
            disabled={loading||(mode==="register"&&registration==="closed")}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.985 }}
            style={{
              marginTop: 6,
              width: "100%",
              padding: "11px 16px",
              borderRadius: 12,
              border: "none",
              background: "var(--accent, #2f6f5e)",
              color: "#fff",
              fontSize: 14,
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              opacity: loading ? 0.75 : 1,
            }}
          >
            {loading ? (
              <Loader2 size={16} className="spin" />
            ) : mode === "login" ? (
              <LogIn size={16} />
            ) : (
              <UserPlus size={16} />
            )}
            <span>{mode === "login" ? "登录" : "创建账号"}</span>
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
