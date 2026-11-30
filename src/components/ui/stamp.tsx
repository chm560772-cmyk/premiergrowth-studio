"use client";

import { Awards } from "@/components/ui/award";

export interface StampProps {
  title?: string;
  subtitle?: string;
  recipient?: string;
  date?: string;
  className?: string;
}

export function Stamp({
  title = "Excellence Award",
  subtitle = "Outstanding Performance",
  recipient = "premiergrowth",
  date = "Verified 2025",
  className,
}: StampProps) {
  return (
    <Awards
      variant="stamp"
      title={title}
      subtitle={subtitle}
      recipient={recipient}
      date={date}
      className={className}
    />
  );
}

export const Component = Stamp;
export default Stamp;
