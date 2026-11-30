"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Download,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Paperclip,
  Send,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";

interface TicketMsg {
  id: string;
  sender: "client" | "agent" | "system";
  body: string;
  createdAt: string;
}

interface TicketAttachmentItem {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  downloadUrl: string;
}

interface TicketData {
  ticketId: string;
  name: string;
  company: string | null;
  username: string;
  service: string;
  status: string;
  createdAt: string;
  messages: TicketMsg[];
  attachments: TicketAttachmentItem[];
}

export default function TicketChatPage() {
  const params = useParams<{ ticketId: string }>();
  const ticketId = String(params?.ticketId || "").toUpperCase();

  const [ticket, setTicket] = useState<TicketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(false);

  // OTP Auth Flow (Email + Username -> 6-digit OTP)
  const [otpStep, setOtpStep] = useState<"request" | "verify">("request");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchTicket = useCallback(async () => {
    if (!ticketId) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}`, {
        cache: "no-store",
      });
      if (res.status === 401 || res.status === 403) {
        setNeedsAuth(true);
        setTicket(null);
        setLoading(false);
        return;
      }
      const data = await res.json();
      if (res.ok && data.ok) {
        setTicket(data.ticket);
        setNeedsAuth(false);
      } else {
        setNeedsAuth(true);
        setTicket(null);
      }
    } catch {
      setNeedsAuth(true);
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    fetchTicket();
    const interval = setInterval(() => {
      if (!needsAuth) fetchTicket();
    }, 4000);
    return () => clearInterval(interval);
  }, [fetchTicket, needsAuth]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ticket?.messages.length]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthMsg(null);
    try {
      const res = await fetch("/api/client/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, username }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setAuthMsg(data.message);
        setOtpStep("verify");
      } else {
        setAuthMsg(data.error || "Unable to send code.");
      }
    } catch {
      setAuthMsg("Network error.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthMsg(null);
    try {
      const res = await fetch("/api/client/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, username, code: otpCode }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setOtpCode("");
        setNeedsAuth(false);
        setLoading(true);
        await fetchTicket();
      } else {
        setAuthMsg(data.error || "Invalid or expired code.");
      }
    } catch {
      setAuthMsg("Network error.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setChatError(null);
    try {
      const res = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.message) {
        setInput("");
        setTicket((prev) =>
          prev ? { ...prev, messages: [...prev.messages, data.message] } : prev
        );
      } else {
        setChatError(data.error || "Could not send message.");
      }
    } catch {
      setChatError("Network error sending message.");
    } finally {
      setSending(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setChatError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}/attachments`, {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (res.ok && data.ok && data.attachment) {
        setTicket((prev) =>
          prev ? { ...prev, attachments: [...prev.attachments, data.attachment] } : prev
        );
      } else {
        setChatError(data.error || "File upload rejected.");
      }
    } catch {
      setChatError("Upload error.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleLogout = async () => {
    await fetch("/api/client/auth/logout", { method: "POST" });
    setTicket(null);
    setNeedsAuth(true);
  };

  return (
    <main className="min-h-screen bg-[#ecebe7] dark:bg-[#0e0e16] text-[#18181b] dark:text-[#f4f4f5] px-4 py-8 sm:py-12 transition-colors">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-4 mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-black/10 dark:border-white/15 bg-white/70 dark:bg-white/5 px-4 py-2 text-xs font-medium hover:opacity-80 transition"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to premiergrowth.studio</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 text-xs font-mono opacity-70">
            <Lock className="size-3.5 text-[#7d84ef]" />
            <span>Zero-Trust Client Session</span>
          </div>
        </div>

        {loading && (
          <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/5 p-10 text-center">
            <p className="text-sm opacity-70">Verifying private ticket #{ticketId}...</p>
          </div>
        )}

        {!loading && needsAuth && (
          <div className="rounded-3xl border border-black/10 dark:border-white/15 bg-white/85 dark:bg-[#161622]/90 p-8 sm:p-10 backdrop-blur-md space-y-5 shadow-xl">
            <div className="text-center space-y-2">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7d84ef]/15 text-[#7d84ef]">
                <ShieldCheck className="size-6" />
              </div>
              <h1
                className="text-2xl sm:text-3xl font-normal"
                style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
              >
                Client Verification Required
              </h1>
              <p className="text-sm opacity-75 max-w-md mx-auto">
                Verify your registered email and username with a 5-minute one-time code to access ticket #{ticketId}.
              </p>
            </div>

            {otpStep === "request" ? (
              <form onSubmit={handleRequestOtp} className="mx-auto max-w-sm space-y-3">
                <div className="relative">
                  <Mail className="size-4 opacity-45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Registered Email"
                    className="w-full rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#1c1c2a] pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#7d84ef]"
                  />
                </div>
                <div className="relative">
                  <User className="size-4 opacity-45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Registered Username"
                    className="w-full rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#1c1c2a] pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#7d84ef]"
                  />
                </div>
                {authMsg && <p className="text-xs text-[#7d84ef]">{authMsg}</p>}
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full rounded-xl bg-[#7d84ef] px-5 py-2.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
                >
                  {authSubmitting ? "Sending Code..." : "Send 6-Digit One-Time Code"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="mx-auto max-w-sm space-y-3">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  className="w-full rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#1c1c2a] px-4 py-2.5 text-center text-lg tracking-[0.35em] font-mono outline-none focus:border-[#7d84ef]"
                />
                {authMsg && <p className="text-xs text-[#7d84ef]">{authMsg}</p>}
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full rounded-xl bg-[#7d84ef] px-5 py-2.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
                >
                  {authSubmitting ? "Verifying..." : "Verify & Open Ticket"}
                </button>
              </form>
            )}
          </div>
        )}

        {!loading && ticket && !needsAuth && (
          <div className="rounded-3xl border border-black/10 dark:border-white/15 bg-white/85 dark:bg-[#161622]/90 shadow-xl backdrop-blur-md overflow-hidden flex flex-col">
            <div className="border-b border-black/10 dark:border-white/10 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7d84ef]/15 border border-[#7d84ef]/30 px-3 py-0.5 text-xs font-mono font-semibold text-[#7d84ef]">
                    #{ticket.ticketId}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-mono uppercase text-emerald-600 dark:text-emerald-400">
                    <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {ticket.status}
                  </span>
                  <span className="text-xs font-mono opacity-60">@{ticket.username}</span>
                </div>
                <h1
                  className="mt-2 text-2xl sm:text-3xl font-normal tracking-tight"
                  style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
                >
                  {ticket.name}
                  {ticket.company ? <span className="text-base opacity-60 font-sans"> · {ticket.company}</span> : null}
                </h1>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/10 dark:border-white/15 bg-black/5 dark:bg-white/5 px-3.5 py-2 text-xs font-medium hover:bg-black/10 dark:hover:bg-white/10 transition cursor-pointer"
              >
                <LogOut className="size-3.5" />
                <span>Lock Session</span>
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4 max-h-[50vh] min-h-[320px] overflow-y-auto">
              {ticket.messages.map((m) => {
                if (m.sender === "system") {
                  return (
                    <div key={m.id} className="flex justify-center">
                      <div className="inline-flex items-center gap-2 rounded-full border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] px-4 py-1.5 text-[11px] opacity-75 text-center max-w-lg">
                        <Sparkles className="size-3 text-[#7d84ef] shrink-0" />
                        <span>{m.body}</span>
                      </div>
                    </div>
                  );
                }
                const isClient = m.sender === "client";
                return (
                  <div key={m.id} className={`flex flex-col ${isClient ? "items-end" : "items-start"}`}>
                    <span className="text-[10px] font-mono opacity-55 mb-1 px-1">
                      {isClient ? "You" : "premiergrowth · Owner"}
                    </span>
                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                        isClient
                          ? "bg-[#7d84ef] text-white rounded-br-sm"
                          : "bg-black/[0.06] dark:bg-white/[0.08] border border-black/10 dark:border-white/10 rounded-bl-sm"
                      }`}
                    >
                      {m.body}
                    </div>
                  </div>
                );
              })}

              {ticket.attachments.length > 0 && (
                <div className="pt-2 border-t border-black/10 dark:border-white/10 space-y-1.5">
                  <span className="text-[11px] font-mono opacity-60">Private Attachments (60s signed links):</span>
                  <div className="flex flex-wrap gap-2">
                    {ticket.attachments.map((att) => (
                      <a
                        key={att.id}
                        href={att.downloadUrl}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 dark:border-white/15 bg-black/5 dark:bg-white/5 px-3 py-1.5 text-xs hover:bg-black/10 transition"
                      >
                        <Download className="size-3.5 text-[#7d84ef]" />
                        <span>{att.originalName}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            <div className="border-t border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-4 sm:p-5 space-y-2">
              {chatError && <p className="text-xs text-red-600 dark:text-red-400">{chatError}</p>}
              <form onSubmit={handleSend} className="flex items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,.pdf,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload private file (PNG, JPG, WEBP, PDF, TXT - max 5MB)"
                  className="rounded-xl border border-black/10 dark:border-white/15 p-2.5 hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer shrink-0"
                >
                  <Paperclip className="size-4 opacity-70" />
                </button>
                <MessageSquare className="size-4 opacity-45 shrink-0 hidden sm:block" />
                <input
                  type="text"
                  maxLength={1500}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-[#1c1c2a] px-4 py-2.5 text-sm outline-none focus:border-[#7d84ef] transition"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#7d84ef] px-4 py-2.5 text-xs sm:text-sm font-medium text-white hover:opacity-90 disabled:opacity-50 transition cursor-pointer shrink-0"
                >
                  <Send className="size-3.5" />
                  <span>{sending ? "Sending..." : "Send"}</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
