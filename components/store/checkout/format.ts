/** Small pure helpers shared by the W4 pages. */

/** Same normalisation as place_order / track_order in the database. */
export const normalizePhone = (raw: string) => raw.replace(/[\s-]/g, "").replace(/^(\+92|0092|92)/, "0");
export const isMobile = (raw: string) => /^03[0-9]{9}$/.test(normalizePhone(raw));

/** Mirrors the delivery rule in CONTRACT section 6. */
export const deliveryFee = (subtotal: number, discount: number, fee: number, freeOver: number | null) =>
  freeOver != null && subtotal - discount >= freeOver ? 0 : fee;

/** wa.me link, or null while the store has no real number (the schema default is all zeros). */
export function whatsappLink(number: string | null | undefined, text?: string) {
  let n = (number ?? "").replace(/\D/g, "").replace(/^00/, "");
  if (n.startsWith("0")) n = `92${n.slice(1)}`;
  if (n.length < 10 || /^(92)?0+$/.test(n)) return null;
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Accepts a full URL or a bare handle. Only ever returns an https link. */
export function socialLink(value: string | null | undefined, host: "instagram.com" | "facebook.com") {
  const v = (value ?? "").trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v.replace(/^http:/i, "https:");
  if (v.toLowerCase().startsWith(host) || v.toLowerCase().startsWith(`www.${host}`)) return `https://${v}`;
  const handle = v.replace(/^@/, "");
  return /^[\w.-]+$/.test(handle) ? `https://${host}/${handle}` : null;
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Karachi" });
