/** Line-drawn pedestrians on a 2D canvas. One person is 316 units tall, faces right and stands on y = 316. */

type Tone = "paper" | "ink" | "mid" | "soft" | "accent";
type Hair = "short" | "long" | "bun" | "cap" | "hat" | "scarf" | "curly" | "beanie" | "bald";
type Prop = "tote" | "case" | "suitcase" | "phone" | "coffee" | "umbrella" | "dog" | "balloon";

type Look = {
  hair: Hair;
  body?: "coat" | "skirt";
  top?: Tone;
  legs?: Tone;
  trim?: Tone;
  back?: "backpack" | "guitar";
  prop?: Prop;
  headphones?: boolean;
  beard?: boolean;
  size?: number;
};

type Palette = { bg: string; line: string; accent: string };
type Colors = Record<Tone, string>;

type Person = {
  look: Look;
  /** 0 is the far side of the street, 1 is right in front. */
  depth: number;
  x: number;
  speed: number;
  direction: 1 | -1;
  phase: number;
  size: number;
};

const LOOKS: Look[] = [
  { hair: "cap", back: "backpack", trim: "accent", legs: "mid" },
  { hair: "long", body: "coat", top: "ink", prop: "tote", trim: "accent" },
  { hair: "short", prop: "phone", top: "soft", legs: "ink" },
  { hair: "scarf", body: "skirt", prop: "tote", top: "soft", trim: "mid" },
  { hair: "hat", body: "coat", top: "mid", prop: "case", trim: "ink" },
  { hair: "bun", prop: "dog", legs: "ink", top: "accent" },
  { hair: "short", body: "coat", prop: "umbrella", trim: "accent", legs: "ink" },
  { hair: "curly", back: "guitar", legs: "mid", trim: "soft" },
  { hair: "bald", beard: true, top: "ink", prop: "coffee" },
  { hair: "beanie", trim: "accent", headphones: true, legs: "ink", prop: "phone" },
  { hair: "long", body: "skirt", top: "paper", prop: "umbrella", trim: "ink" },
  { hair: "cap", trim: "accent", size: 0.62, prop: "balloon", legs: "soft" },
  { hair: "short", beard: true, prop: "suitcase", top: "mid", legs: "ink", trim: "soft" },
  { hair: "curly", body: "skirt", top: "accent", prop: "coffee" },
  { hair: "bun", back: "backpack", size: 0.68, top: "soft", trim: "ink" },
  { hair: "long", prop: "suitcase", legs: "ink", trim: "accent", headphones: true },
  { hair: "hat", prop: "dog", top: "soft", trim: "mid" },
  { hair: "scarf", body: "coat", prop: "phone", top: "paper", trim: "ink" },
  { hair: "short", headphones: true, back: "backpack", top: "ink", trim: "mid" },
  { hair: "beanie", body: "coat", top: "soft", prop: "coffee", trim: "ink" },
];

const path = (d: string) => new Path2D(d);

function createShapes() {
  return {
    shoe: path("M-11 0H9Q26 5 30 16H-12Z"),
    shirt: path("M66 72Q54 80 54 110L56 178Q80 188 104 178L104 110Q104 80 90 72Z"),
    coat: path("M66 72Q54 80 54 110L46 232Q76 244 110 230L104 110Q104 80 90 72Z"),
    skirt: path("M66 72Q54 80 56 110L58 160L40 256Q78 270 116 254L102 160L104 110Q102 80 90 72Z"),
    neck: path("M73 74V56H88V74Q80 80 73 74Z"),
    head: path("M64 38Q64 18 82 18Q100 20 100 36L106 45L100 48Q101 62 88 63Q66 62 64 38Z"),
    face: path("M92 36v4M93 54h6M72 42q-5 0-4 6q3 4 6 1"),
    beard: path("M72 46Q80 56 90 50L101 50Q101 66 88 67Q72 66 72 46Z"),
    backpack: path("M60 84Q30 84 30 112V148Q32 160 60 158Z"),
    pocket: path("M34 124H54V150H36Z"),
    guitar: path("M50 14L62 16L60 88Q72 104 58 120Q72 156 46 160Q24 156 36 122Q28 104 44 90Z"),
    hair: {
      short: path("M62 46Q55 18 78 16Q92 8 101 26Q92 34 80 32Q76 44 70 48Z"),
      long: path("M98 26Q80 6 63 24Q56 42 46 66Q42 84 52 88Q68 78 70 50Q74 32 98 26Z"),
      bun: path("M47 22a9 9 0 1 0 18 0a9 9 0 1 0-18 0M100 28Q86 8 64 22Q58 36 64 48Q72 34 100 28Z"),
      cap: path("M61 36Q60 12 82 13Q100 15 101 28L121 33L101 36Z"),
      hat: path("M46 34Q62 28 66 24Q66 6 82 7Q98 7 99 23Q106 27 119 29Q84 42 46 34Z"),
      scarf: path("M100 28Q92 8 72 14Q52 24 56 56Q52 74 62 82L92 74Q82 66 78 54Q74 34 100 28Z"),
      curly: path("M62 50Q50 44 56 34Q50 22 62 18Q66 6 78 11Q90 4 96 14Q106 18 100 28Q90 34 80 32Q78 46 70 48Q68 54 62 50Z"),
      beanie: path("M61 34Q60 8 81 9Q101 10 102 30Q82 26 61 34Z"),
      bald: null,
    },
  };
}
type Shapes = ReturnType<typeof createShapes>;

const HAIR_IS_WORN: Hair[] = ["cap", "scarf", "beanie"];
const HIP = 174;
const THIGH = 58;
const SHIN = 60;
const REACH = 0.44;
/** Distance covered in one full walk cycle, so that feet do not slide. */
const CYCLE = 4 * (THIGH + SHIN) * Math.sin(REACH);

type Point = [number, number];
/** `angle` is measured from straight down, positive is forward. */
const from = ([x, y]: Point, angle: number, length: number): Point => [x + Math.sin(angle) * length, y + Math.cos(angle) * length];

function leg(phase: number) {
  const thigh = Math.sin(phase) * REACH;
  // The knee folds while the leg swings forward.
  const shin = thigh - 0.06 - Math.max(0, Math.cos(phase)) * 0.85;
  const knee = from([80, HIP], thigh, THIGH);
  return { knee, ankle: from(knee, shin, SHIN), tilt: Math.min(0, shin) * -0.75 };
}

function drawPerson(ctx: CanvasRenderingContext2D, shapes: Shapes, colors: Colors, { look, phase }: Person, time: number) {
  const top = colors[look.top ?? "paper"];
  const trim = colors[look.trim ?? "paper"];
  const trousers = colors[look.legs ?? "paper"];
  const seam = look.top === "ink" ? colors.paper : colors.ink;

  const solid = (shape: Path2D, fill: string) => {
    ctx.fillStyle = fill;
    ctx.fill(shape);
    ctx.stroke(shape);
  };
  /** A thick ink stroke with a thinner one on top reads as an outlined limb. */
  const limb = (points: Point[], width: number, fill: string) => {
    ctx.beginPath();
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.lineWidth = width - 5;
    ctx.strokeStyle = fill;
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = colors.ink;
  };
  const circle = (x: number, y: number, r: number, fill: string) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();
  };
  const box = (x: number, y: number, w: number, h: number, r: number, fill: string) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();
  };
  const strokeLine = (...points: Point[]) => {
    ctx.beginPath();
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.stroke();
  };

  ctx.strokeStyle = colors.ink;
  ctx.lineWidth = 2.6;

  const near = leg(phase);
  const far = leg(phase + Math.PI);
  // Whichever foot is lower carries the body, which also gives the walk its bob.
  const lift = 300 - Math.max(near.ankle[1], far.ankle[1]);
  ctx.translate(0, lift);

  const drawLeg = ({ knee, ankle, tilt }: ReturnType<typeof leg>) => {
    ctx.save();
    ctx.translate(...ankle);
    ctx.rotate(tilt);
    solid(shapes.shoe, colors.paper);
    ctx.restore();
    limb([[80, HIP], knee, ankle], 25, trousers);
  };
  const drawArm = (upper: number, bend: number) => {
    const elbow = from([79, 94], upper, 36);
    const hand = from(elbow, upper + bend, 38);
    circle(...from(hand, upper + bend, 5), 7, colors.paper);
    limb([[79, 94], elbow, hand], 19, top);
    return from(hand, upper + bend, 5);
  };

  const swing = Math.sin(phase) * 0.45;
  drawArm(swing, 0.35);
  drawLeg(far);
  drawLeg(near);

  if (look.back === "backpack") {
    solid(shapes.backpack, trim);
    ctx.stroke(shapes.pocket);
  }
  if (look.back === "guitar") solid(shapes.guitar, trim);

  solid(shapes[look.body ?? "shirt"], top);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = seam;
  strokeLine([83, 84], [84, 120], [82, look.body ? 226 : 176]);
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = colors.ink;

  solid(shapes.neck, colors.paper);
  solid(shapes.head, colors.paper);
  if (look.beard) solid(shapes.beard, colors.ink);
  ctx.stroke(shapes.face);
  const hair = shapes.hair[look.hair];
  if (hair) solid(hair, HAIR_IS_WORN.includes(look.hair) ? trim : colors.ink);
  if (look.headphones) {
    ctx.beginPath();
    ctx.arc(80, 34, 25, Math.PI * 1.02, Math.PI * 1.75);
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.lineWidth = 2.6;
    box(68, 34, 13, 19, 6, colors.accent);
  }

  switch (look.prop) {
    case "phone": {
      const [x, y] = drawArm(0.35, 1.75);
      box(x + 1, y - 17, 9, 19, 2, colors.ink);
      break;
    }
    case "coffee": {
      const [x, y] = drawArm(0.15 + swing * 0.15, 1.45);
      box(x - 6, y - 20, 13, 20, 3, colors.paper);
      box(x - 8, y - 24, 17, 6, 2, colors.accent);
      break;
    }
    case "umbrella": {
      const [x, y] = drawArm(0.3, 1.6);
      strokeLine([x, y], [x - 8, -34]);
      ctx.beginPath();
      ctx.moveTo(x - 82, 8);
      ctx.quadraticCurveTo(x - 72, -44, x - 8, -44);
      ctx.quadraticCurveTo(x + 58, -44, x + 66, 8);
      for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(x + 66 - 37 * i - 18, -8, x + 66 - 37 * (i + 1), 8);
      ctx.closePath();
      ctx.fillStyle = trim;
      ctx.fill();
      ctx.stroke();
      break;
    }
    case "tote":
    case "case": {
      const [x, y] = drawArm(-swing * 0.4, 0.2);
      strokeLine([x - 12, y + 20], [x, y], [x + 12, y + 20]);
      if (look.prop === "tote") box(x - 23, y + 20, 46, 48, 3, trim);
      else box(x - 30, y + 18, 60, 40, 5, trim);
      break;
    }
    case "suitcase": {
      const [x, y] = drawArm(-0.5, 0.1);
      strokeLine([x, y], [x - 26, 210 - lift * 0.5]);
      box(x - 62, 208 - lift, 46, 82, 7, trim);
      strokeLine([x - 50, 222 - lift], [x - 50, 276 - lift]);
      strokeLine([x - 28, 222 - lift], [x - 28, 276 - lift]);
      circle(x - 54, 297 - lift, 6, colors.ink);
      circle(x - 24, 297 - lift, 6, colors.ink);
      break;
    }
    case "dog": {
      const [x, y] = drawArm(0.3, 0.4);
      const ground = 316 - lift;
      strokeLine([x, y], [186, ground - 52]);
      const trot = Math.sin(phase * 2) * 7;
      for (const [hip, step] of [
        [158, trot],
        [192, -trot],
        [162, -trot],
        [196, trot],
      ]) {
        limb(
          [
            [hip, ground - 34],
            [hip + step, ground - 5],
          ],
          10,
          colors.paper,
        );
      }
      ctx.beginPath();
      ctx.moveTo(152, ground - 46);
      ctx.quadraticCurveTo(136, ground - 60, 140 + Math.sin(time * 14) * 5, ground - 72);
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.lineWidth = 2.6;
      box(148, ground - 54, 56, 26, 12, colors.paper);
      box(192, ground - 76, 30, 26, 10, colors.paper);
      box(214, ground - 66, 18, 14, 6, colors.paper);
      box(192, ground - 78, 11, 22, 5, colors.ink);
      circle(212, ground - 66, 1.4, colors.ink);
      box(190, ground - 54, 14, 6, 3, colors.accent);
      break;
    }
    case "balloon": {
      const [x, y] = drawArm(0.5, 1.7);
      const sway = Math.sin(time * 1.6 + phase * 0.1) * 6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x - 14, y - 60, x - 18 + sway, y - 98);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x - 18 + sway, y - 130, 26, 32, 0, 0, Math.PI * 2);
      ctx.fillStyle = colors.accent;
      ctx.fill();
      ctx.stroke();
      break;
    }
    default:
      drawArm(-swing, 0.35);
  }
}

/** Accepts the short form too, because minified CSS turns #ffffff into #fff. */
const channels = (hex: string) => {
  const digits = hex.length === 4 ? hex.replace(/[^#]/g, "$&$&") : hex;
  return [1, 3, 5].map((i) => parseInt(digits.slice(i, i + 2), 16));
};
function mix(a: string, b: string, amount: number) {
  const to = channels(b);
  return `rgb(${channels(a)
    .map((value, i) => Math.round(value + (to[i] - value) * amount))
    .join(" ")})`;
}

const MARGIN = 170;
const SHADES = 6;

export function createCrowd(ctx: CanvasRenderingContext2D) {
  const shapes = createShapes();
  let people: Person[] = [];
  let shades: Colors[] = [];
  let width = 0;
  let height = 0;
  let unit = 1;
  let street = 0;

  return {
    /** Distant people fade towards the background, but stay opaque so they overlap cleanly. */
    paint({ bg, line, accent }: Palette) {
      shades = Array.from({ length: SHADES }, (_, i) => {
        const fade = 0.74 * (1 - i / (SHADES - 1)) ** 0.8;
        const ink = 1 - fade;
        return {
          paper: bg,
          ink: mix(bg, line, ink),
          mid: mix(bg, line, 0.42 * ink),
          soft: mix(bg, line, 0.16 * ink),
          accent: mix(bg, accent, ink),
        };
      });
    },
    resize(w: number, h: number) {
      width = w;
      height = h;
      unit = (h * 0.86) / 316;
      street = w / unit + MARGIN * 2;
      const count = Math.round(street / 16);
      if (people.length === count) return;
      people = Array.from({ length: count }, (_, i) => {
        const look = LOOKS[(i * 7) % LOOKS.length];
        return {
          look,
          depth: (i + 0.5) / count,
          // The golden ratio spreads neighbours in depth evenly along the street.
          x: ((i * 0.618034 + Math.random() * 0.03) % 1) * street,
          speed: 62 + Math.random() * 60,
          direction: Math.random() < 0.5 ? 1 : -1,
          phase: Math.random() * Math.PI * 2,
          size: (look.size ?? 1) * (0.94 + Math.random() * 0.1),
        };
      });
    },
    draw(time: number, delta: number) {
      // The pixel size is rounded, so clear slightly past the edge.
      ctx.clearRect(0, 0, width + 2, height + 2);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const person of people) {
        const step = person.speed * delta;
        person.x = (person.x + step * person.direction + street) % street;
        person.phase += ((step / person.size) * Math.PI * 2) / CYCLE;

        const near = 0.66 + person.depth * 0.34;
        const scale = unit * near * person.size;
        // Feet move up with distance while heads stay close to one eye line.
        const ground = height - 2 - (1 - person.depth) * height * 0.2;
        ctx.save();
        ctx.translate((person.x - MARGIN) * unit, ground);
        ctx.scale(scale * person.direction, scale);
        ctx.translate(-80, -316);
        drawPerson(ctx, shapes, shades[Math.min(SHADES - 1, Math.floor(person.depth * SHADES))], person, time);
        ctx.restore();
      }
    },
  };
}

/** Fills the canvas with a walking crowd that follows its size and the page theme. Returns a clean-up function. */
export function mountCrowd(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const crowd = createCrowd(ctx);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let request = 0;
  let last = 0;
  let visible = false;

  const loop = (ms: number) => {
    crowd.draw(ms / 1000, Math.min(0.05, (ms - last) / 1000));
    last = ms;
    request = requestAnimationFrame(loop);
  };
  const paint = () => {
    const style = getComputedStyle(document.documentElement);
    const read = (name: string) => style.getPropertyValue(name).trim();
    crowd.paint({ bg: read("--bg"), line: read("--line"), accent: read("--accent") });
    crowd.draw(last / 1000, 0);
  };
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio, 1.5);
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    crowd.resize(w, h);
    crowd.draw(last / 1000, 0);
  };
  paint();
  resize();

  const size = new ResizeObserver(resize);
  size.observe(canvas);
  const theme = new MutationObserver(paint);
  theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  const visibility = new IntersectionObserver(([entry]) => {
    if (still || visible === entry.isIntersecting) return;
    visible = entry.isIntersecting;
    cancelAnimationFrame(request);
    if (visible) request = requestAnimationFrame(loop);
  });
  visibility.observe(canvas);

  return () => {
    size.disconnect();
    theme.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(request);
  };
}
