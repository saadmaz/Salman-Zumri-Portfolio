/** Text whose letters roll upwards when the closest `.roll-host` is hovered or focused. */
export function RollText({ children }: { children: string }) {
  return (
    <span className="roll">
      <span className="sr-only">{children}</span>
      <span aria-hidden className="roll-letters">
        {[...children].map((char, i) => (
          <span key={i} data-char={char} style={{ "--i": i } as React.CSSProperties}>
            {char}
          </span>
        ))}
      </span>
    </span>
  );
}
