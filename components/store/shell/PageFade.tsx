"use client";
import { usePathname } from "next/navigation";
import { useState } from "react";

/** Opacity-only fade between routes. No transform: that would break sticky and fixed children. */
export default function PageFade({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [initial] = useState(pathname);
  const [moved, setMoved] = useState(false);
  if (!moved && pathname !== initial) setMoved(true);
  return <div key={pathname} className={moved ? "sh-fade" : undefined}>{children}</div>;
}
