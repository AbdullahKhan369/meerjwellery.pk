/**
 * Flies a copy of the product photo to the bag icon (transform and opacity only).
 * Target: the first visible [data-cart-target], else a link to /cart, else the top-right corner.
 */
export function flyToBag(from: HTMLElement | null, src: string) {
  if (!from || !src || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const start = from.getBoundingClientRect();
  const target = Array.from(document.querySelectorAll<HTMLElement>('[data-cart-target], a[href="/cart"]'))
    .map(el => el.getBoundingClientRect())
    .find(r => r.width > 0 && r.bottom > 0 && r.top < innerHeight);
  const endX = target ? target.left + target.width / 2 : innerWidth - 32;
  const endY = target ? target.top + target.height / 2 : 24;
  const size = 72;
  // If the photo is scrolled away (sticky bar tap), start from the bottom of the screen.
  const onScreen = start.bottom > 0 && start.top < innerHeight;
  const x = (onScreen ? start.left + start.width / 2 : innerWidth / 2) - size / 2;
  const y = (onScreen ? start.top + start.height / 2 : innerHeight - 80) - size / 2;

  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  img.setAttribute("aria-hidden", "true");
  Object.assign(img.style, {
    position: "fixed", left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px`,
    objectFit: "cover", borderRadius: "9999px", pointerEvents: "none", zIndex: "100",
  });
  document.body.appendChild(img);
  if (!img.animate) return img.remove();
  const dx = endX - x - size / 2, dy = endY - y - size / 2;
  const anim = img.animate([
    { transform: "translate(0,0) scale(1)", opacity: 1 },
    { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 60}px) scale(.8)`, opacity: 1, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(.2)`, opacity: 0.2 },
  ], { duration: 650, easing: "cubic-bezier(.4,0,.2,1)" });
  anim.onfinish = anim.oncancel = () => img.remove();
}
