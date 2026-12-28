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
        <path d="M50 164L46 296H76L80 200L84 296H114L110 164Z" fill="#1d1d21" stroke="var(--line)" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M66 72Q40 78 36 104L30 160Q42 172 54 164L52 178Q80 186 108 178L106 164Q118 172 130 160L124 104Q120 78 94 72Z" fill="#26262b" stroke="var(--line)" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M56 112L54 164M104 112L106 164M60 140L66 124H94L100 140V162H60ZM73 80V104M87 80V104" fill="none" stroke="#5b5b66" strokeWidth="2" strokeLinecap="round" />
        <path d="M70 58H90V76Q80 86 70 76Z" fill="#c98f68" />
        <path d="M60 40Q60 16 80 16T100 40Q100 66 80 68Q60 66 60 40Z" fill="#c98f68" stroke="#111" strokeWidth="2.5" />
        <path d="M58 42Q48 20 64 14Q74 2 88 9Q108 8 104 28Q106 36 101 42Q100 28 88 27Q72 30 66 27Q60 32 58 42Z" fill="#111" />
        <path d="M61 38H78Q78 48 70 48T61 38ZM82 38H99Q98 48 90 48T82 38ZM76 39H84" fill="#111" stroke="#111" strokeWidth="1.5" />
        <path d="M74 57Q80 61 87 56" fill="none" stroke="#7a4030" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </div>
  );
}
