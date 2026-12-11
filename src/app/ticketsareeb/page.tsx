"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Activity,
  ArrowLeft,
  Ban,
  CheckCircle2,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  Paperclip,
  Plus,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";

interface ClientRow {
  id: string;
  email: string;
  username: string;
  name: string;
  company: string | null;
  suspended: boolean;
  createdAt: string;
  _count: { tickets: number };
}

interface TicketRow {
  id: string;
  ticketId: string;
  service: string;
  subject?: string | null;
  category?: string | null;
  priority?: string;
  summary?: string | null;
  source?: string;
  status: string;
  createdAt: string;
  client: { id: string; name: string; email: string; username: string; suspended: boolean };
  messages: Array<{ id: string; sender: string; body: string; createdAt: string }>;
  attachments?: Array<{ id: string; originalName: string; mimeType: string; sizeBytes: number; createdAt: string }>;
}

interface AuditRow {
  id: string;
  actorType: string;
  actorId: string | null;
  event: string;
  detail: string;
  ip: string | null;
  createdAt: string;
}

interface DashboardData {
  clients: ClientRow[];
  tickets: TicketRow[];
  auditLogs: AuditRow[];
  sessions: {
    adminSessions: Array<{ id: string; ip: string | null; userAgent: string | null; lastActivityAt: string }>;
    clientSessions: Array<{
      id: string;
      ip: string | null;
      lastActivityAt: string;
      client: { id: string; username: string; email: string };
    }>;
  };
}

export default function OwnerAdminDashboardPage() {
  const [authStage, setAuthStage] = useState<"checking" | "login" | "2fa" | "authenticated">("checking");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [tab, setTab] = useState<"tickets" | "clients" | "sessions" | "audit">("tickets");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [data, setData] = useState<DashboardData | null>(null);
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [activeChatTicketId, setActiveChatTicketId] = useState<string | null>(null);
  const [chatAttachments, setChatAttachments] = useState<Array<{ id: string; originalName: string; downloadUrl: string }>>([]);
  const [sendingChat, setSendingChat] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const [newClient, setNewClient] = useState({ email: "", username: "", name: "", company: "" });
  const [clientMsg, setClientMsg] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        setAuthStage("login");
        setData(null);
        return;
      }
      const json = await res.json();
      if (res.ok && json.ok) {
        setData(json);
        setAuthStage("authenticated");
      } else {
        setAuthStage("login");
      }
    } catch {
      setAuthStage("login");
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Live 3-second polling while authenticated on dashboard or inside live chat
  useEffect(() => {
    if (authStage !== "authenticated") return;
    const timer = setInterval(() => {
      loadDashboard();
    }, 3000);
    return () => clearInterval(timer);
  }, [authStage, loadDashboard]);

  // Fetch signed attachment URLs when opening a specific live chat
  useEffect(() => {
    if (!activeChatTicketId || authStage !== "authenticated") {
      setChatAttachments([]);
      return;
    }
    let cancelled = false;
    const fetchSigned = async () => {
      try {
        const res = await fetch(`/api/tickets/${encodeURIComponent(activeChatTicketId)}`, { cache: "no-store" });
        const json = await res.json();
        if (!cancelled && res.ok && json.ok && json.ticket?.attachments) {
          setChatAttachments(json.ticket.attachments);
        }
      } catch {
        // ignore transient polling error
      }
    };
    fetchSigned();
    const timer = setInterval(fetchSigned, 15000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [activeChatTicketId, authStage]);

  const activeTicket = data?.tickets.find((t) => t.ticketId === activeChatTicketId) || null;

  useEffect(() => {
    if (activeChatTicketId) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeChatTicketId, activeTicket?.messages.length]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (res.ok && json.requiresTwoFactor) {
        setPassword("");
        setAuthStage("2fa");
      } else {
        setAuthError(json.error || "Invalid credentials.");
      }
    } catch {
      setAuthError("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/auth/verify-2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: totpCode }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setTotpCode("");
        await loadDashboard();
      } else {
        setAuthError(json.error || "Invalid 2FA code.");
      }
    } catch {
      setAuthError("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setData(null);
    setAuthStage("login");
  };

  const handleReplyTicket = async (ticketId: string, status?: string) => {
    const message = (replyText[ticketId] || "").trim();
    if (!message && !status) return;
    setSendingChat(true);
    try {
      await fetch(`/api/admin/tickets/${encodeURIComponent(ticketId)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, status }),
      });
      if (message) setReplyText((p) => ({ ...p, [ticketId]: "" }));
      await loadDashboard();
    } finally {
      setSendingChat(false);
    }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    if (!confirm(`Delete ticket #${ticketId}? This removes all its messages permanently.`)) return;
    await fetch(`/api/admin/tickets/${encodeURIComponent(ticketId)}`, {
      method: "DELETE",
    });
    if (activeChatTicketId === ticketId) setActiveChatTicketId(null);
    await loadDashboard();
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setClientMsg(null);
    const res = await fetch("/api/admin/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create", ...newClient }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setNewClient({ email: "", username: "", name: "", company: "" });
      setClientMsg("Client identity created.");
      await loadDashboard();
    } else {
      setClientMsg(json.error || "Failed to create client.");
    }
  };

  const handleToggleSuspend = async (clientId: string, currentlySuspended: boolean) => {
    await fetch("/api/admin/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: currentlySuspended ? "unsuspend" : "suspend",
        clientId,
      }),
    });
    await loadDashboard();
  };

  const handleRevokeSession = async (type: "admin" | "client", sessionId: string) => {
    await fetch("/api/admin/sessions/revoke", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, sessionId }),
    });
    await loadDashboard();
  };

  if (authStage === "checking") {
    return (
      <main className="min-h-screen bg-[#0c0c14] text-zinc-100 flex items-center justify-center p-6">
        <p className="text-sm font-mono opacity-70">Verifying owner session...</p>
      </main>
    );
  }

  if (authStage === "login" || authStage === "2fa") {
    return (
      <main className="min-h-screen bg-[#0c0c14] text-zinc-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#151522] p-8 shadow-2xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-[#7d84ef]/20 border border-[#7d84ef]/40 flex items-center justify-center text-[#7d84ef]">
              {authStage === "login" ? <Lock className="size-5" /> : <KeyRound className="size-5" />}
            </div>
            <div>
              <h1 className="text-xl font-semibold">Owner Security Portal</h1>
              <p className="text-xs text-zinc-400">
                {authStage === "login"
                  ? "Restricted to authorized premiergrowth.studio owner"
                  : "Mandatory Two-Factor Authentication (TOTP)"}
              </p>
            </div>
          </div>

          {authStage === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Owner Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm outline-none focus:border-[#7d84ef]"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Owner Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm outline-none focus:border-[#7d84ef]"
                />
              </div>
              {authError && <p className="text-xs text-red-400">{authError}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#7d84ef] py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Verifying..." : "Continue to 2FA"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify2FA} className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">6-Digit Authenticator Code</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="000000"
                  className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-center text-lg tracking-[0.4em] font-mono outline-none focus:border-[#7d84ef]"
                />
              </div>
              {authError && <p className="text-xs text-red-400">{authError}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#7d84ef] py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Verifying 2FA..." : "Unlock Owner Dashboard"}
              </button>
            </form>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0c0c14] text-zinc-100 p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#151522] p-5">
          <div className="flex items-center gap-3">
            <ShieldCheck className="size-6 text-emerald-400" />
            <div>
              <h1 className="text-lg font-semibold">premiergrowth.studio â€” Owner Command</h1>
              <p className="text-xs text-zinc-400">2FA Verified Â· Strict Client Isolation Active</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadDashboard}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs hover:bg-white/5 cursor-pointer"
            >
              <RefreshCw className="size-3.5" />
              Refresh
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-500/15 border border-red-500/30 px-3 py-2 text-xs text-red-300 hover:bg-red-500/25 cursor-pointer"
            >
              <LogOut className="size-3.5" />
              Revoke & Logout
            </button>
          </div>
        </header>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "tickets", label: `Tickets (${data?.tickets.length || 0})`, icon: MessageSquare },
            { id: "clients", label: `Clients (${data?.clients.length || 0})`, icon: Users },
            {
              id: "sessions",
              label: `Active Sessions (${(data?.sessions.adminSessions.length || 0) + (data?.sessions.clientSessions.length || 0)})`,
              icon: Activity,
            },
            { id: "audit", label: `Security Logs (${data?.auditLogs.length || 0})`, icon: ShieldAlert },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-medium cursor-pointer transition ${
                  tab === t.id
                    ? "bg-[#7d84ef] border-[#7d84ef] text-white"
                    : "border-white/10 bg-[#151522] text-zinc-300 hover:bg-white/5"
                }`}
              >
                <Icon className="size-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tickets Tab */}
        {tab === "tickets" && activeTicket && (
          <div className="rounded-2xl border border-white/10 bg-[#151522] flex flex-col h-[74vh] overflow-hidden shadow-2xl">
            {/* Live Chat Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#11111b] px-5 py-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveChatTicketId(null)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-xs hover:bg-white/5 cursor-pointer"
                >
                  <ArrowLeft className="size-3.5" />
                  Back
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#7d84ef]">#{activeTicket.ticketId}</span>
                    <span className="text-sm font-semibold">{activeTicket.client.name}</span>
                    <span className="text-xs text-zinc-400">(@{activeTicket.client.username})</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Live Chat
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    {activeTicket.client.email} Â· {activeTicket.service}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {["open", "in-progress", "resolved"].map((st) => (
                    <button
                      key={st}
                      onClick={() => handleReplyTicket(activeTicket.ticketId, st)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] border cursor-pointer ${
                        activeTicket.status === st
                          ? "border-[#7d84ef] bg-[#7d84ef]/20 text-white"
                          : "border-white/10 opacity-60 hover:opacity-100"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => handleDeleteTicket(activeTicket.ticketId)}
                  title="Delete ticket"
                  className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20 cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>

            {/* Attachments Strip */}
            {chatAttachments.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-black/20 px-5 py-2.5 text-xs">
                <span className="text-zinc-400 inline-flex items-center gap-1">
                  <Paperclip className="size-3.5" /> Attachments:
                </span>
                {chatAttachments.map((att) => (
                  <a
                    key={att.id}
                    href={att.downloadUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-[#7d84ef]/30 bg-[#7d84ef]/10 px-2.5 py-1 text-[11px] text-[#a5abff] hover:bg-[#7d84ef]/20"
                  >
                    {att.originalName}
                  </a>
                ))}
              </div>
            )}

            {/* Chat Bubbles */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#0e0e18]">
              {activeTicket.messages.map((m) => {
                if (m.sender === "system") {
                  return (
                    <div key={m.id} className="flex justify-center">
                      <div className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1 text-[11px] text-zinc-400">
                        {m.body}
                      </div>
                    </div>
                  );
                }
                const isOwner = m.sender === "agent";
                return (
                  <div key={m.id} className={`flex ${isOwner ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-md ${
                        isOwner
                          ? "bg-[#7d84ef] text-white rounded-br-sm"
                          : "bg-[#1b1b2c] border border-white/10 text-zinc-100 rounded-bl-sm"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 mb-1">
                        <span className={`text-[10px] font-semibold uppercase tracking-wider ${isOwner ? "text-white/80" : "text-[#7d84ef]"}`}>
                          {isOwner ? "You (Owner)" : activeTicket.client.name}
                        </span>
                        <span className={`text-[10px] ${isOwner ? "text-white/70" : "text-zinc-500"}`}>
                          {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap leading-relaxed text-xs sm:text-sm">{m.body}</p>
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            {/* Live Chat Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleReplyTicket(activeTicket.ticketId);
              }}
              className="border-t border-white/10 bg-[#11111b] p-4 flex items-center gap-3"
            >
              <input
                type="text"
                value={replyText[activeTicket.ticketId] || ""}
                onChange={(e) => setReplyText((p) => ({ ...p, [activeTicket.ticketId]: e.target.value }))}
                placeholder={`Message ${activeTicket.client.name}...`}
                className="flex-1 rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm outline-none focus:border-[#7d84ef]"
                autoFocus
              />
              <button
                type="submit"
                disabled={sendingChat || !(replyText[activeTicket.ticketId] || "").trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#7d84ef] px-5 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40 cursor-pointer"
              >
                <Send className="size-4" />
                Send
              </button>
            </form>
          </div>
        )}

        {tab === "tickets" && !activeTicket && (() => {
          const allTickets = data?.tickets || [];
          const categories = Array.from(
            new Set(allTickets.map((t) => t.category || t.service).filter(Boolean))
          );
          const filteredTickets = allTickets.filter((t) => {
            if (statusFilter !== "all" && t.status !== statusFilter) return false;
            const cat = t.category || t.service;
            if (categoryFilter !== "all" && cat !== categoryFilter) return false;
            return true;
          });

          return (
          <div className="space-y-4">
            {allTickets.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#151522] p-3.5">
                <span className="text-xs font-medium text-zinc-400">Filter:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-white outline-none focus:border-[#7d84ef]"
                >
                  <option value="all">All Statuses</option>
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-white outline-none focus:border-[#7d84ef]"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <span className="ml-auto text-xs text-zinc-400">
                  Showing {filteredTickets.length} of {allTickets.length}
                </span>
              </div>
            )}
            {allTickets.length === 0 && (
              <div className="rounded-2xl border border-white/10 bg-[#151522] p-10 text-center space-y-2">
                <MessageSquare className="size-8 text-[#7d84ef] mx-auto opacity-80" />
                <h2 className="text-base font-semibold">No Client Tickets Yet</h2>
                <p className="text-xs text-zinc-400 max-w-md mx-auto">
                  Dummy test data clear ho chuka hai. Jab koi real client website ke contact form se ticket open karega, woh yahan live show hoga.
                </p>
              </div>
            )}
            {filteredTickets.map((t) => {
              const lastMsg = t.messages[t.messages.length - 1];
              const priorityBadge =
                t.priority === "high"
                  ? "bg-red-500/20 text-red-300 border border-red-500/30"
                  : t.priority === "low"
                    ? "bg-zinc-500/20 text-zinc-300 border border-zinc-500/30"
                    : "bg-blue-500/15 text-blue-300 border border-blue-500/25";
              return (
                <div key={t.id} className="rounded-2xl border border-white/10 bg-[#151522] p-5 space-y-3 hover:border-[#7d84ef]/40 transition">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#7d84ef]">#{t.ticketId}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/10">{t.status}</span>
                        {t.priority && (
                          <span className={`text-[11px] px-2 py-0.5 rounded-full ${priorityBadge}`}>{t.priority}</span>
                        )}
                        <span className="text-xs text-zinc-400">{t.category || t.service}</span>
                        {t.source && t.source !== "web" && (
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            {t.source}
                          </span>
                        )}
                        <span className="text-[11px] text-zinc-500">Â· {t.messages.length} msgs</span>
                      </div>
                      {t.subject && (
                        <p className="text-sm font-medium text-white mt-1.5">{t.subject}</p>
                      )}
                      <p className="text-sm mt-1">
                        {t.client.name} <span className="text-zinc-400">(@{t.client.username} Â· {t.client.email})</span>
                      </p>
                      {t.summary && (
                        <p className="text-xs text-zinc-300/90 mt-1.5 max-w-2xl">{t.summary}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={t.status}
                        onChange={(e) => handleReplyTicket(t.ticketId, e.target.value)}
                        className="rounded-xl border border-white/15 bg-black/40 px-2.5 py-2 text-xs text-white outline-none focus:border-[#7d84ef]"
                        title="Change status"
                      >
                        <option value="open">open</option>
                        <option value="in-progress">in-progress</option>
                        <option value="resolved">resolved</option>
                      </select>
                      <button
                        onClick={() => setActiveChatTicketId(t.ticketId)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#7d84ef] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                      >
                        <MessageSquare className="size-3.5" />
                        Open Live Chat
                      </button>
                      <button
                        onClick={() => handleDeleteTicket(t.ticketId)}
                        title="Delete ticket"
                        className="rounded-xl border border-red-500/30 bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20 cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>

                  {lastMsg && (
                    <div className="rounded-xl bg-black/25 px-3.5 py-2.5 text-xs text-zinc-300 truncate">
                      <span className="font-mono text-[10px] text-zinc-400 uppercase mr-2">[{lastMsg.sender}]</span>
                      {lastMsg.body}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          );
        })()}

        {/* Clients Tab */}
        {tab === "clients" && (
          <div className="space-y-6">
            <form onSubmit={handleCreateClient} className="rounded-2xl border border-white/10 bg-[#151522] p-5 space-y-3">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                <Plus className="size-4 text-[#7d84ef]" /> Register Managed Client Identity
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  required
                  placeholder="Email"
                  type="email"
                  value={newClient.email}
                  onChange={(e) => setNewClient((p) => ({ ...p, email: e.target.value }))}
                  className="rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Username (e.g. ali_dev)"
                  value={newClient.username}
                  onChange={(e) => setNewClient((p) => ({ ...p, username: e.target.value }))}
                  className="rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Full Name"
                  value={newClient.name}
                  onChange={(e) => setNewClient((p) => ({ ...p, name: e.target.value }))}
                  className="rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#7d84ef] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Create Client
                </button>
              </div>
              {clientMsg && <p className="text-xs text-emerald-400">{clientMsg}</p>}
            </form>

            <div className="space-y-2">
              {data?.clients.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#151522] p-4 text-xs"
                >
                  <div>
                    <span className="font-semibold">{c.name}</span>{" "}
                    <span className="font-mono text-[#7d84ef]">@{c.username}</span>{" "}
                    <span className="text-zinc-400">({c.email})</span>
                    <div className="text-[11px] text-zinc-500 mt-0.5">
                      ID: {c.id} Â· Tickets: {c._count.tickets}
                    </div>
                  </div>
                  <button
                    onClick={() => handleToggleSuspend(c.id, c.suspended)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs border cursor-pointer ${
                      c.suspended
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : "border-red-500/30 bg-red-500/10 text-red-300"
                    }`}
                  >
                    {c.suspended ? <CheckCircle2 className="size-3.5" /> : <Ban className="size-3.5" />}
                    {c.suspended ? "Restore Access" : "Suspend & Revoke"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sessions Tab */}
        {tab === "sessions" && (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold">Active Client Sessions</h2>
            {data?.sessions.clientSessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#151522] p-4 text-xs"
              >
                <div>
                  <span className="font-mono text-[#7d84ef]">@{s.client.username}</span> ({s.client.email})
                  <div className="text-zinc-400 text-[11px]">IP: {s.ip}</div>
                </div>
                <button
                  onClick={() => handleRevokeSession("client", s.id)}
                  className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-red-300 cursor-pointer"
                >
                  Revoke
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Security Logs Tab */}
        {tab === "audit" && (
          <div className="rounded-2xl border border-white/10 bg-[#151522] p-4 space-y-2 max-h-[65vh] overflow-y-auto">
            {data?.auditLogs.map((log) => (
              <div key={log.id} className="border-b border-white/5 pb-2 text-xs flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-mono text-[#7d84ef] mr-2">{log.event}</span>
                  <span className="text-zinc-300">{log.detail}</span>
                </div>
                <span className="text-[11px] font-mono text-zinc-500">
                  {log.ip || "unknown"} Â· {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
