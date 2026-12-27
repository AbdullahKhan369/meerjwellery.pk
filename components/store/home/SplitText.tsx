/** Per-letter headline reveal (our own light version of the React Bits SplitText idea).
 *  CSS only, so the headline never waits for JavaScript. */
export default function SplitText({ lines }: { lines: string[] }) {
  let n = 0;
  return (
    <h1 className="hm-title" aria-label={lines.join(" ")}>
      {lines.map((line, l) => (
        <span key={l} className={l === 1 ? "hm-line hm-line-italic" : "hm-line"} aria-hidden="true">
          {line.split(" ").map((word, w) => (
            <span key={w}>
              {w > 0 && " "}
              <span className="hm-word">
                {Array.from(word).map((ch, c) => (
                  <span key={c} className="hm-char" style={{ animationDelay: `${Math.min(n++ * 28, 600)}ms` }}>{ch}</span>
                ))}
              </span>
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}
