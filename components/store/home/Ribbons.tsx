/** Layered silk ribbons. Each layer drifts by transform only; paths overshoot both edges so no end shows. */
const RIBBONS = [
  { d: "M-120 150 C 200 40, 420 230, 720 130 S 1200 40, 1560 140 L1560 170 C 1230 90, 1010 190, 720 170 S 230 90, -120 200 Z", fill: "var(--emerald)", o: 0.95 },
  { d: "M-120 190 C 180 120, 460 250, 760 180 S 1240 90, 1560 190 L1560 205 C 1250 130, 1050 220, 760 215 S 200 160, -120 225 Z", fill: "url(#hm-silk)", o: 0.75 },
  { d: "M-120 215 C 260 160, 500 260, 800 215 S 1260 150, 1560 225 L1560 260 L-120 260 Z", fill: "var(--emerald)", o: 0.55 },
  { d: "M-120 176 C 220 90, 440 236, 740 162 S 1220 72, 1560 166", fill: "none", o: 0.7 },
];

export default function Ribbons() {
  return (
    <div className="hm-ribbons" aria-hidden="true">
      {RIBBONS.map((r, i) => (
        <svg key={i} className={`hm-ribbon hm-ribbon-${i}`} viewBox="0 0 1440 260" preserveAspectRatio="none">
          {i === 1 && (
            <defs>
              <linearGradient id="hm-silk" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#C6A15B" stopOpacity=".15" />
                <stop offset=".35" stopColor="#E9D8AE" />
                <stop offset=".6" stopColor="#C6A15B" stopOpacity=".35" />
                <stop offset=".85" stopColor="#E9D8AE" />
                <stop offset="1" stopColor="#C6A15B" stopOpacity=".2" />
              </linearGradient>
            </defs>
          )}
          <path d={r.d} fill={r.fill} opacity={r.o} stroke={r.fill === "none" ? "var(--gold)" : "none"} strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
      ))}
    </div>
  );
}
