"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { HomeIcon, CompassIcon } from "lucide-react";

export function NotFound() {
  return (
    <div className="relative flex min-h-[80vh] w-full items-center justify-center overflow-hidden px-4 py-16">
      <Empty className="relative z-10 max-w-lg">
        <EmptyHeader>
          <EmptyTitle
            className="font-extrabold text-8xl sm:text-9xl tracking-tighter text-zinc-900 dark:text-white select-none drop-shadow-sm"
            style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
          >
            404
          </EmptyTitle>
          <EmptyDescription className="-mt-4 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-xs mx-auto leading-relaxed">
            The page you&apos;re looking for might have been moved, renamed, or doesn&apos;t exist.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="mt-2">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button asChild className="rounded-xl px-5 py-2.5 font-medium shadow-md shadow-primary/20">
              <Link href="/">
                <HomeIcon className="size-4 mr-2" />
                Go Home
              </Link>
            </Button>

            <Button asChild variant="outline" className="rounded-xl px-5 py-2.5 font-medium">
              <Link href="/#work">
                <CompassIcon className="size-4 mr-2" />
                Explore Projects
              </Link>
            </Button>
          </div>
        </EmptyContent>
      </Empty>

      {/* Subtle background ambient blur glow */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center -z-10">
        <div className="w-[320px] h-[320px] rounded-full bg-primary/10 blur-3xl opacity-70" />
      </div>
    </div>
  );
}

export default NotFound;
