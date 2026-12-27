"use client";
import { useEffect } from "react";

/** Opens WhatsApp once, right after a new order. The customer still presses Send. */
export default function AutoWhatsApp({ href, token }: { href: string; token: string }) {
  useEffect(() => {
    const key = `wa-sent-${token}`;
    const timer = setTimeout(() => {
      try {
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, "1");
      } catch { return; }
      location.assign(href);
    }, 1800);
    return () => clearTimeout(timer);
  }, [href, token]);
  return <p className="mt-2 text-sm opacity-70">Opening WhatsApp, press Send there to confirm your order.</p>;
}
