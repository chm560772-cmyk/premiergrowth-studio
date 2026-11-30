"use client";

// Hydration guard to silence browser extension DOM attribute mutations (e.g. bis_skin_checked, bis_register)
if (typeof window !== "undefined") {
  const origError = console.error;
  console.error = (...args: unknown[]) => {
    const text = args
      .map((a) =>
        typeof a === "object" && a !== null
          ? (a as { message?: string; stack?: string }).message || String(a)
          : String(a)
      )
      .join(" ");

    if (
      text.includes("bis_skin_checked") ||
      text.includes("bis_register") ||
      text.includes("__processed_")
    ) {
      // Suppress browser-extension false-positive hydration warning
      return;
    }

    origError.apply(console, args);
  };
}

export function HydrationGuard() {
  return null;
}
