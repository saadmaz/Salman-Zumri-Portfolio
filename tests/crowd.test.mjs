import assert from "node:assert/strict";
import { test } from "node:test";

globalThis.Path2D = class {};
const { createCrowd } = await import("../src/lib/crowd.ts");

/** A canvas context that records colours and rejects broken numbers. */
function recorder() {
  const colors = new Set();
  const calls = { save: 0 };
  const context = new Proxy(
    {},
    {
      get:
        (_, name) =>
        (...args) => {
          if (name === "save") calls.save++;
          for (const arg of args) if (typeof arg === "number") assert.ok(Number.isFinite(arg), `${String(name)} got ${arg}`);
        },
      set: (_, name, value) => {
        if (name === "fillStyle" || name === "strokeStyle") colors.add(value);
        return true;
      },
    },
  );
  return { context, colors, calls };
}

test("accepts the short colours that minified CSS produces", () => {
  const { context, colors } = recorder();
  const crowd = createCrowd(context);
  crowd.paint({ bg: "#fff", line: "#17171a", accent: "#c8ff2e" });
  crowd.resize(1500, 360);
  crowd.draw(0, 0.016);
  assert.ok(colors.size > 10);
  for (const color of colors) assert.doesNotMatch(color, /NaN/);
});

test("keeps walking without broken coordinates and gets busier on wide screens", () => {
  const people = [375, 1500].map((width) => {
    const { context, calls } = recorder();
    const crowd = createCrowd(context);
    crowd.paint({ bg: "#141416", line: "#d9d9d4", accent: "#c8ff2e" });
    crowd.resize(width, 360);
    for (let frame = 0; frame < 200; frame++) crowd.draw(frame * 0.05, 0.05);
    return calls.save;
  });
  assert.ok(people[0] > 0);
  assert.ok(people[1] > people[0] * 2);
});
