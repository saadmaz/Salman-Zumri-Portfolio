import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type Limb = { root: THREE.Group; joint: THREE.Group };

export type Figure = {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armL: Limb;
  armR: Limb;
  legL: Limb;
  legR: Limb;
};

const COLORS = {
  suit: "#6f7a86",
  lapel: "#5f6a76",
  shirt: "#f4f6f9",
  tie: "#1d3c8c",
  skin: "#94583a",
  beard: "#2c1a13",
  hair: "#100d0d",
  frame: "#0b0b0d",
  shoe: "#c8ff2e",
  sole: "#f4f4ee",
  lip: "#b0685a",
};

const material = (color: string, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });

function add(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  mat: THREE.Material,
  position: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1],
) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  parent.add(mesh);
  return mesh;
}

const { smoothstep } = THREE.MathUtils;

/** Jacket outline as [radius, height], turned around the y axis and flattened to DEPTH. */
const JACKET = new THREE.SplineCurve(
  [
    [0, -0.08], [0.19, -0.08], [0.212, -0.06], [0.205, 0.05], [0.202, 0.15], [0.222, 0.32],
    [0.208, 0.45], [0.15, 0.545], [0.08, 0.58], [0, 0.585],
  ].map(([x, y]) => new THREE.Vector2(x, y)),
)
  .getPoints(60)
  .map((p) => new THREE.Vector2(Math.max(0, p.x), p.y));
const DEPTH = 0.74;

function jacketFront(x: number, y: number) {
  const i = Math.max(1, JACKET.findIndex((p, n) => n > 12 && p.y >= y));
  const [low, high] = [JACKET[i - 1], JACKET[i]];
  const radius = THREE.MathUtils.mapLinear(y, low.y, high.y, low.x, high.x);
  return DEPTH * Math.sqrt(Math.max(0, radius * radius - x * x));
}

/** Cloth lying on the chest between two edges, each given as x for a height. `lift` keeps layers apart. */
function chestPatch(from: number, to: number, left: (y: number) => number, right: (y: number) => number, lift: number) {
  const geometry = new THREE.PlaneGeometry(1, 1, 10, 28);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const y = THREE.MathUtils.lerp(from, to, position.getY(i) + 0.5);
    const x = THREE.MathUtils.lerp(left(y), right(y), position.getX(i) + 0.5);
    position.setXYZ(i, x, y, jacketFront(x, y) + lift);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Short beard and moustache, painted into vertex colours. Coordinates are relative to the head group. */
function paintBeard(geometry: THREE.BufferGeometry, offset: THREE.Vector3, scale: THREE.Vector3) {
  const position = geometry.attributes.position;
  const skin = new THREE.Color(COLORS.skin);
  const beard = new THREE.Color(COLORS.beard);
  const colors = new Float32Array(position.count * 3);
  const point = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i).multiply(scale).add(offset);
    const side = Math.abs(point.x);
    const edge = 0.101 + 0.066 * smoothstep(side, 0.062, 0.114);
    const jaw = (1 - smoothstep(point.y, edge - 0.012, edge + 0.01)) * smoothstep(point.z, -0.045, -0.015);
    const moustache =
      smoothstep(point.y, 0.134, 0.139) * (1 - smoothstep(point.y, 0.147, 0.153)) *
      (1 - smoothstep(side, 0.03, 0.042)) * smoothstep(point.z, 0.05, 0.08);
    skin.clone().lerp(beard, Math.max(jaw * 0.74, moustache * 0.6)).toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

/** Short sides with a fuller, side-swept top: a unit sphere pushed out where hair grows and tucked under the skin elsewhere. */
function hairGeometry() {
  const geometry = new THREE.SphereGeometry(1, 160, 120);
  const position = geometry.attributes.position;
  const p = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    const hairline = p.z > 0 ? 0.64 * smoothstep(p.z, 0.2, 0.62) : -0.5 * smoothstep(-p.z, 0, 0.6);
    const grows = smoothstep(p.y, hairline - 0.03, hairline + 0.07);
    const top = smoothstep(p.y, 0.42, 0.85);
    const quiff = smoothstep(p.z, -0.1, 0.65) * smoothstep(p.y, 0.5, 0.75);
    const strands = Math.sin(p.x * 26 + p.z * 13 + Math.sin(p.z * 9) * 1.2) * 0.016 * (top + quiff * 0.6);
    const thickness = 0.035 + top * 0.19 + quiff * (0.16 + p.x * 0.12) + strands;
    p.multiplyScalar(0.95 + grows * (0.05 + thickness));
    position.setXYZ(i, p.x, p.y, p.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function roundedRect(path: THREE.Path, w: number, h: number, r: number) {
  path.moveTo(-w / 2 + r, -h / 2);
  path.lineTo(w / 2 - r, -h / 2).quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  path.lineTo(w / 2, h / 2 - r).quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  path.lineTo(-w / 2 + r, h / 2).quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  path.lineTo(-w / 2, -h / 2 + r).quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
}

function glassesRim() {
  const rim = new THREE.Shape();
  roundedRect(rim, 0.096, 0.07, 0.02);
  const hole = new THREE.Path();
  roundedRect(hole, 0.08, 0.055, 0.016);
  rim.holes.push(hole);
  return new THREE.ExtrudeGeometry(rim, { depth: 0.008, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2 });
}

/**
 * A cartoon Salman built from primitives, about 1.85 units tall with its feet at y = 0.
 * Limbs hang along -y. Negative x rotation swings one forward, knees bend with positive x
 * and elbows with negative x.
 */
export function createFigure({ cup = false } = {}): Figure {
  const suit = material(COLORS.suit, 0.9);
  const lapel = material(COLORS.lapel, 0.9);
  const shirt = material(COLORS.shirt, 0.8);
  const tie = material(COLORS.tie, 0.5);
  const skin = material(COLORS.skin, 0.6);
  const face = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 });
  const hair = material(COLORS.hair, 0.55);
  const frame = material(COLORS.frame, 0.25);
  const shoe = material(COLORS.shoe, 0.55);
  const sole = material(COLORS.sole, 0.7);
  const lip = material(COLORS.lip, 0.7);

  const root = new THREE.Group();

  // Jacket, shirt and tie
  const torso = new THREE.Group();
  torso.position.y = 0.88;
  root.add(torso);
  add(torso, new THREE.LatheGeometry(JACKET, 48), suit, [0, 0, 0], [1, 1, DEPTH]);
  const opening = (y: number) => 0.078 * smoothstep(y, 0.12, 0.6) + (y - 0.2) * 0.06;
  const lapelWidth = (y: number) => 0.058 * smoothstep(y, 0.19, 0.4) * (1 - 0.45 * smoothstep(y, 0.46, 0.56));
  const tieWidth = (y: number) => THREE.MathUtils.mapLinear(y, 0.2, 0.52, 0.031, 0.014);
  add(torso, chestPatch(0.2, 0.565, (y) => -opening(y), opening, 0.003), shirt);
  add(torso, chestPatch(0.2, 0.52, (y) => -Math.min(tieWidth(y), opening(y)), (y) => Math.min(tieWidth(y), opening(y)), 0.008), tie);
  add(torso, new THREE.SphereGeometry(0.02, 20, 16), tie, [0, 0.53, jacketFront(0, 0.53) + 0.004], [1, 0.9, 0.7]);
  add(torso, chestPatch(0.19, 0.555, opening, (y) => opening(y) + lapelWidth(y), 0.012), lapel);
  add(torso, chestPatch(0.19, 0.555, (y) => -opening(y) - lapelWidth(y), (y) => -opening(y), 0.012), lapel);
  add(torso, chestPatch(0.345, 0.357, () => 0.115, () => 0.17, 0.006), lapel);
  for (const y of [0.165, 0.08]) add(torso, new THREE.SphereGeometry(0.01, 12, 8), frame, [0, y, jacketFront(0, y)], [1, 1, 0.5]);
  const collar = add(torso, new THREE.TorusGeometry(0.064, 0.013, 16, 40), shirt, [0, 0.585, 0]);
  collar.rotation.x = Math.PI / 2 + 0.2;

  // Head
  const head = new THREE.Group();
  head.position.y = 0.6;
  torso.add(head);
  const skull = { offset: new THREE.Vector3(0, 0.185, 0), scale: new THREE.Vector3(0.12, 0.146, 0.127) };
  const jaw = { offset: new THREE.Vector3(0, 0.108, 0.022), scale: new THREE.Vector3(0.085, 0.07, 0.083) };
  add(head, new THREE.CylinderGeometry(0.055, 0.062, 0.14, 24), skin, [0, 0.02, 0]);
  for (const { offset, scale } of [skull, jaw]) {
    add(head, paintBeard(new THREE.SphereGeometry(1, 128, 96), offset, scale), face, offset.toArray(), scale.toArray());
  }
  add(head, hairGeometry(), hair, skull.offset.toArray(), skull.scale.toArray());
  add(head, new THREE.SphereGeometry(0.02, 16, 12), skin, [0, 0.168, 0.131], [0.95, 1.2, 1]);
  const mouth = add(head, new THREE.TorusGeometry(0.031, 0.0055, 8, 24, Math.PI * 0.6), lip, [0, 0.149, 0.1155]);
  mouth.rotation.z = Math.PI * 1.2;

  const rim = glassesRim();
  const white = material("#f6f3ee", 0.4);
  for (const side of [-1, 1]) {
    add(head, new THREE.SphereGeometry(0.026, 16, 12), skin, [side * 0.121, 0.175, -0.005], [0.5, 1.2, 0.85]);
    add(head, new THREE.SphereGeometry(0.017, 20, 16), white, [side * 0.047, 0.194, 0.106], [1.15, 0.72, 0.7]);
    add(head, new THREE.SphereGeometry(0.0085, 16, 12), frame, [side * 0.046, 0.194, 0.1165], [1, 1, 0.5]);
    const glass = add(head, rim, frame, [side * 0.053, 0.194, 0.128]);
    glass.rotation.y = side * 0.16;
    add(head, new THREE.BoxGeometry(0.006, 0.01, 0.13), frame, [side * 0.112, 0.206, 0.06]);
    const brow = add(head, new THREE.CapsuleGeometry(0.0055, 0.04, 6, 12), hair, [side * 0.05, 0.238, 0.114]);
    brow.rotation.set(0, side * 0.35, Math.PI / 2 + side * 0.08);
  }
  add(head, new THREE.BoxGeometry(0.02, 0.008, 0.008), frame, [0, 0.203, 0.136]);

  const limb = (parent: THREE.Object3D, x: number, y: number, radius: number, upper: number, lower: number): Limb => {
    const group = new THREE.Group();
    group.position.set(x, y, 0);
    parent.add(group);
    add(group, new THREE.CapsuleGeometry(radius, upper, 8, 24), suit, [0, -upper / 2, 0]);
    const joint = new THREE.Group();
    joint.position.y = -upper;
    group.add(joint);
    add(joint, new THREE.CapsuleGeometry(radius * 0.92, lower, 8, 24), suit, [0, -lower / 2, 0]);
    return { root: group, joint };
  };

  const arm = (side: number) => {
    const result = limb(torso, side * 0.205, 0.45, 0.078, 0.24, 0.17);
    result.root.rotation.z = side * 0.14;
    const cuff = add(result.joint, new THREE.TorusGeometry(0.046, 0.014, 12, 24), shirt, [0, -0.232, 0]);
    cuff.rotation.x = Math.PI / 2;
    add(result.joint, new THREE.SphereGeometry(0.05, 24, 16), skin, [0, -0.275, 0.004], [0.8, 1.15, 0.95]);
    return result;
  };

  const leg = (side: number) => {
    const result = limb(root, side * 0.102, 0.86, 0.106, 0.36, 0.31);
    add(result.joint, new THREE.SphereGeometry(0.1, 32, 20), shoe, [0, -0.425, 0.055], [0.78, 0.62, 1.45]);
    add(result.joint, new RoundedBoxGeometry(0.165, 0.045, 0.31, 4, 0.022), sole, [0, -0.475, 0.055]);
    return result;
  };

  const armL = arm(-1);
  const armR = arm(1);
  const legL = leg(-1);
  const legR = leg(1);

  if (cup) {
    const mug = new THREE.Group();
    mug.position.set(0, -0.29, 0.065);
    mug.rotation.x = Math.PI / 2 + 0.15;
    armL.joint.add(mug);
    add(mug, new THREE.CylinderGeometry(0.04, 0.03, 0.12, 24), sole);
    add(mug, new THREE.CylinderGeometry(0.043, 0.043, 0.016, 24), shoe, [0, 0.066, 0]);
  }

  return { root, torso, head, armL, armR, legL, legR };
}

export function addLights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight("#ffffff", "#b9b9c6", 2.1));
  const key = new THREE.DirectionalLight("#fff4e6", 2.6);
  key.position.set(-2, 3, 4);
  // Rim light keeps the dark clothes readable on the dark theme.
  const rim = new THREE.DirectionalLight("#dfe6ff", 3.2);
  rim.position.set(3, 2.5, -3);
  scene.add(key, rim);
}
