import type { CSSProperties } from "react";

type Look = {
  hair: "short" | "long" | "bun" | "cap" | "hat" | "scarf";
  coat?: "long" | "skirt";
  bag?: "tote" | "backpack" | "guitar";
};

const FRONT: Look[] = [
  { hair: "cap", bag: "backpack" },
  { hair: "long", coat: "long", bag: "tote" },
  { hair: "short", bag: "guitar" },
  { hair: "scarf", coat: "skirt", bag: "tote" },
  { hair: "hat", coat: "long" },
  { hair: "bun", bag: "backpack" },
  { hair: "short", coat: "long", bag: "tote" },
  { hair: "long", coat: "skirt" },
];
const BACK: Look[] = [...FRONT.slice(3), ...FRONT.slice(0, 3)];

/** A thick ink stroke with a thinner paper stroke on top reads as an outlined limb. */
function Limb({ d, width, className }: { d: string; width: number; className?: string }) {
  return (
    <g className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="var(--line)" strokeWidth={width} />
      <path d={d} stroke="var(--bg)" strokeWidth={width - 5} />
    </g>
  );
}

const Leg = ({ far }: { far?: boolean }) => (
  <g className={far ? "leg leg-far" : "leg"}>
    <g className="shin">
      <Limb d="M80 232V292" width={23} />
      <path d="M69 294h20q17 5 21 15H68z" fill="var(--bg)" stroke="var(--line)" strokeWidth="2.5" strokeLinejoin="round" />
    </g>
    <Limb d="M80 172V230" width={28} />
  </g>
);

const Arm = ({ far }: { far?: boolean }) => (
  <g className={far ? "arm arm-far" : "arm"}>
    <Limb d="M80 92Q76 116 78 130L98 156" width={19} />
    <circle cx="101" cy="160" r="7" fill="var(--bg)" stroke="var(--line)" strokeWidth="2.5" />
  </g>
);

function Hair({ kind }: { kind: Look["hair"] }) {
  const solid = { fill: "var(--line)", stroke: "var(--line)", strokeWidth: 2.5, strokeLinejoin: "round" } as const;
  const paper = { ...solid, fill: "var(--bg)" } as const;
  switch (kind) {
    case "short":
      return <path {...solid} d="M62 46Q55 18 78 16Q92 8 101 26Q92 34 80 32Q76 44 70 48Z" />;
    case "long":
      return <path {...solid} d="M98 26Q80 6 63 24Q56 42 42 62Q36 80 48 84Q66 76 70 50Q74 32 98 26Z" />;
    case "bun":
      return <><circle {...solid} cx="56" cy="22" r="9" /><path {...solid} d="M100 28Q86 8 64 22Q58 36 64 48Q72 34 100 28Z" /></>;
    case "cap":
      return <path {...paper} d="M60 34Q60 12 82 13Q100 15 101 28L120 33L101 35Z" />;
    case "hat":
      return <path {...solid} d="M46 34Q62 28 66 24Q66 6 82 7Q98 7 99 23Q106 27 119 29Q84 42 46 34Z" />;
    case "scarf":
      return <path {...paper} d="M100 28Q92 8 72 14Q52 24 56 56Q52 74 62 82L92 74Q82 66 78 54Q74 34 100 28Z" />;
  }
}

function Walker({ look }: { look: Look }) {
  const line = { fill: "var(--bg)", stroke: "var(--line)", strokeWidth: 2.5, strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 160 316" className="walker">
      <Arm far />
      <Leg far />
      <Leg />
      {look.bag === "backpack" && <path {...line} d="M60 84Q32 84 32 110V146Q34 158 60 156Z" />}
      {look.bag === "guitar" && <path {...line} d="M56 22L68 24L64 88Q74 104 62 120Q74 156 48 160Q26 156 38 122Q30 104 46 90Z" />}
      <path
        {...line}
        d={
          look.coat === "long" ? "M66 72Q54 80 54 110L46 236Q76 248 110 232L104 110Q104 80 90 72Z"
          : look.coat === "skirt" ? "M66 72Q54 80 56 110L58 160L40 262Q78 276 116 260L102 160L104 110Q102 80 90 72Z"
          : "M66 72Q54 80 54 110L56 178Q80 188 104 178L104 110Q104 80 90 72Z"
        }
      />
      <path d="M80 80Q84 120 82 172M62 176Q80 182 100 176" fill="none" stroke="var(--line)" strokeWidth="1.5" />
      <path {...line} d="M73 74V56H88V74Q80 80 73 74Z" />
      <path {...line} d="M64 38Q64 18 82 18Q100 20 100 36L106 45L100 48Q101 62 88 63Q66 62 64 38Z" />
      <path d="M91 37v4M93 54h6M72 42q-5 0-4 6q3 4 6 1" fill="none" stroke="var(--line)" strokeWidth="2.2" strokeLinecap="round" />
      <Hair kind={look.hair} />
      <Arm />
      {look.bag === "tote" && <path {...line} d="M62 142L78 100L92 142M54 142H102L98 188H58Z" />}
    </svg>
  );
}

function Lane({ looks, className }: { looks: Look[]; className: string }) {
  // Rendered twice so the loop can jump back by half its width without a seam.
  return (
    <div className={`lane ${className}`}>
      {[...looks, ...looks].map((look, i) => (
        <span key={i} style={{ "--delay": `${-(i % looks.length) * 0.37}s` } as CSSProperties}><Walker look={look} /></span>
      ))}
    </div>
  );
}

export function Crowd() {
  return (
    <div className="crowd" aria-hidden>
      <Lane looks={BACK} className="lane-back" />
      <Lane looks={FRONT} className="lane-front" />
      <svg viewBox="0 0 160 316" className="standing">
        <path d="M52 292q-16 4-18 18h40v-18zM108 292q16 4 18 18H86v-18z" fill="var(--accent)" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M52 164L48 296H76L80 200L84 296H112L108 164Z" fill="#3b5866" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M32 156q-2 14 6 16t10-14zM128 156q2 14-6 16t-10-14z" fill="#94583a" stroke="#111" strokeWidth="2.5" />
        <path d="M66 74Q40 80 36 104L30 158H50L50 186H110L110 158H130L124 104Q120 80 94 74Z" fill="#3a3c43" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M52 126L80 134L108 126L109 176H51Z" fill="#7b7d86" />
        <path d="M51 108L80 116L109 108L108 126L80 134L52 126Z" fill="#191a1d" />
        <path d="M52 112L80 120L108 112" fill="none" stroke="var(--accent)" strokeWidth="4" />
        <path d="M54 112L50 158M106 112L110 158M31 152H50M110 152H129M51 178H109" fill="none" stroke="#191a1d" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M71 58H89V74L80 82L71 74Z" fill="#824b30" />
        <path d="M69 68Q58 74 60 84Q72 92 80 92Q88 92 100 84Q102 74 91 68Q90 78 80 80Q70 78 69 68Z" fill="#46484f" stroke="#111" strokeWidth="2" strokeLinejoin="round" />
        <path d="M80 92V186M72 90V108M88 90V108" stroke="#e9e9ec" strokeWidth="2" strokeLinecap="round" />
        <path d="M61 40q-6-2-5 4t6 6zM99 40q6-2 5 4t-6 6z" fill="#94583a" stroke="#111" strokeWidth="2" />
        <path d="M60 36Q60 16 80 16T100 36Q100 68 80 70Q60 68 60 36Z" fill="#94583a" stroke="#111" strokeWidth="2.5" />
        <path d="M61 46Q66 58 72 55Q80 51 88 55Q94 58 99 46Q98 69 80 70Q62 69 61 46Z" fill="#2c1a13" />
        <path d="M73 58.5Q80 63 87 58.5Q80 60 73 58.5Z" fill="#fff" stroke="#c98a78" strokeWidth="1.2" />
        <path d="M59 38Q52 14 68 11Q84 0 98 9Q108 16 101 38Q99 28 95 25Q80 27 68 23Q61 28 59 38Z" fill="#100d0d" />
        <path d="M65 33h10M85 33h10" stroke="#100d0d" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="70.5" cy="41" r="1.8" fill="#111" /><circle cx="89.5" cy="41" r="1.8" fill="#111" />
        <path d="M63 36.5h14v7q-1 4-5 4h-4q-4 0-5-4zM83 36.5h14v7q-1 4-5 4h-4q-4 0-5-4zM77 39h6M63 38l-3-1M97 38l3-1" fill="none" stroke="#0b0b0d" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
