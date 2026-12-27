export default function Stars({ value }: { value: number }) {
  const n = Math.round(value);
  return (
    <span role="img" aria-label={`${value.toFixed(1)} out of 5`} className="tracking-wider text-emerald">
      {"★".repeat(n)}<span className="opacity-25">{"★".repeat(5 - n)}</span>
    </span>
  );
}
