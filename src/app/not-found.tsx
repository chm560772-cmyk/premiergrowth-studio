"use client";

import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { NotFound } from "@/components/ui/not-found-2";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function GlobalNotFound() {
  return (
    <ThemeProvider>
      <div
        className="min-h-screen w-full flex flex-col justify-between transition-colors duration-300 relative"
        style={{
          background: "var(--background)",
          color: "var(--foreground)",
        }}
      >
        {/* Top Header with Brand and ThemeToggle */}
        <header className="w-full flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-mono tracking-tight text-zinc-600 dark:text-zinc-300 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-semibold tracking-wider">premiergrowth</span>
          </Link>

          <ThemeToggle />
        </header>

        {/* 404 Component */}
        <main className="flex-1 flex items-center justify-center">
          <NotFound />
        </main>

        {/* Minimal Footer */}
        <footer className="w-full py-6 text-center text-xs font-mono text-zinc-400 dark:text-zinc-600 border-t border-zinc-200/50 dark:border-white/5">
          © {new Date().getFullYear()} premiergrowth. All rights reserved.
        </footer>
      </div>
    </ThemeProvider>
  );
}
