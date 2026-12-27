import styles from "./celebration.module.css";

const diamond = "M0-5 2 0 0 5-2 0Z";

export default function Celebration() {
  return (
    <svg viewBox="0 0 120 120" className={styles.seal} aria-hidden="true">
      <path className={`${styles.ring} stroke-gold`} pathLength={1} d="M60 14a46 46 0 0 0 0 92" />
      <path className={`${styles.ring} stroke-[#A9AFB2]`} pathLength={1} d="M60 14a46 46 0 0 1 0 92" />
      <path className={`${styles.tick} stroke-emerald`} pathLength={1} d="M42 61l13 13 24-27" />
      <g className={`${styles.glint} fill-gold`}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map(a => (
          <path key={a} d={diamond} transform={`rotate(${a} 60 60) translate(60 4)`} />
        ))}
      </g>
    </svg>
  );
}
