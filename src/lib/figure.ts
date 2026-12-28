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
  cloth: "#26262a",
  clothLight: "#35353b",
  skin: "#c98f68",
  hair: "#17120f",
  shoe: "#c8ff2e",
  sole: "#f4f4ee",
  lens: "#08080a",
  lip: "#8f5443",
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

/**
 * A stylised character built from primitives, about 1.85 units tall with its feet at y = 0.
 * Limbs hang along -y. Negative x rotation swings one forward, knees bend with positive x
 * and elbows with negative x.
 */
export function createFigure({ cup = false } = {}): Figure {
  const cloth = material(COLORS.cloth, 0.95);
  const trim = material(COLORS.clothLight, 0.95);
  const skin = material(COLORS.skin, 0.6);
  const hair = material(COLORS.hair, 0.9);
  const shoe = material(COLORS.shoe, 0.55);
  const sole = material(COLORS.sole, 0.7);
  const lens = material(COLORS.lens, 0.12);
  const lip = material(COLORS.lip, 0.7);

  const root = new THREE.Group();

  // Hoodie
  const torso = new THREE.Group();
  torso.position.y = 0.88;
  root.add(torso);
  const profile = [
    [0, -0.05], [0.18, -0.05], [0.205, -0.02], [0.205, 0.03], [0.235, 0.07], [0.24, 0.2],
    [0.232, 0.36], [0.205, 0.47], [0.15, 0.545], [0.08, 0.58], [0, 0.585],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const smooth = new THREE.SplineCurve(profile).getPoints(48).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y));
  add(torso, new THREE.LatheGeometry(smooth, 48), cloth, [0, 0, 0], [1, 1, 0.74]);
  add(torso, new RoundedBoxGeometry(0.27, 0.15, 0.06, 4, 0.03), trim, [0, 0.13, 0.155]);
  const hood = add(torso, new THREE.TorusGeometry(0.108, 0.05, 16, 40), trim, [0, 0.56, -0.012], [1.08, 1, 1]);
  hood.rotation.x = Math.PI / 2 + 0.28;
  for (const x of [-0.045, 0.045]) {
    const cord = add(torso, new THREE.CapsuleGeometry(0.007, 0.13, 4, 8), sole, [x, 0.44, 0.168]);
    cord.rotation.x = -0.16;
  }

  // Head
  const head = new THREE.Group();
  head.position.y = 0.6;
  torso.add(head);
  add(head, new THREE.CylinderGeometry(0.055, 0.062, 0.14, 24), skin, [0, 0.02, 0]);
  add(head, new THREE.SphereGeometry(0.13, 48, 32), skin, [0, 0.185, 0], [0.92, 1.12, 0.98]);
  add(head, new THREE.SphereGeometry(0.085, 32, 24), skin, [0, 0.108, 0.022], [0.98, 0.8, 0.95]);
  add(head, new THREE.SphereGeometry(0.02, 16, 12), skin, [0, 0.168, 0.133], [0.85, 1.25, 1]);
  const mouth = add(head, new THREE.TorusGeometry(0.026, 0.0055, 8, 20, Math.PI * 0.8), lip, [0, 0.125, 0.112]);
  mouth.rotation.z = Math.PI * 1.1;
  for (const side of [-1, 1]) {
    add(head, new THREE.SphereGeometry(0.026, 16, 12), skin, [side * 0.121, 0.175, -0.005], [0.5, 1.2, 0.85]);
    const glass = add(head, new RoundedBoxGeometry(0.092, 0.054, 0.024, 4, 0.012), lens, [side * 0.052, 0.198, 0.12]);
    glass.rotation.y = side * 0.24;
    add(head, new THREE.BoxGeometry(0.008, 0.012, 0.12), lens, [side * 0.117, 0.204, 0.055]);
  }
  add(head, new THREE.BoxGeometry(0.03, 0.01, 0.012), lens, [0, 0.21, 0.13]);

  // Curls: points spread evenly over the crown, skipping the face.
  const curl = new THREE.IcosahedronGeometry(0.04, 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const count = 150;
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / count) * 1.35;
    const ring = Math.sqrt(1 - y * y);
    const x = Math.cos(i * golden) * ring;
    const z = Math.sin(i * golden) * ring;
    if (y < 0.55 && z > -0.1 + y * 0.35) continue;
    const s = 0.8 + ((i * 7) % 5) * 0.1;
    add(head, curl, hair, [x * 0.127, 0.2 + y * 0.137, z * 0.13 - 0.004], [s, s, s]);
  }

  const limb = (parent: THREE.Object3D, x: number, y: number, radius: number, upper: number, lower: number): Limb => {
    const group = new THREE.Group();
    group.position.set(x, y, 0);
    parent.add(group);
    add(group, new THREE.CapsuleGeometry(radius, upper, 8, 24), cloth, [0, -upper / 2, 0]);
    const joint = new THREE.Group();
    joint.position.y = -upper;
    group.add(joint);
    add(joint, new THREE.CapsuleGeometry(radius * 0.92, lower, 8, 24), cloth, [0, -lower / 2, 0]);
    return { root: group, joint };
  };

  const arm = (side: number) => {
    const result = limb(torso, side * 0.205, 0.45, 0.078, 0.24, 0.17);
    result.root.rotation.z = side * 0.14;
    const cuff = add(result.joint, new THREE.TorusGeometry(0.05, 0.02, 12, 24), trim, [0, -0.225, 0]);
    cuff.rotation.x = Math.PI / 2;
    add(result.joint, new THREE.SphereGeometry(0.05, 24, 16), skin, [0, -0.275, 0.004], [0.8, 1.15, 0.95]);
    return result;
  };

  const leg = (side: number) => {
    const result = limb(root, side * 0.102, 0.86, 0.106, 0.36, 0.31);
    add(result.root, new RoundedBoxGeometry(0.05, 0.15, 0.13, 3, 0.02), trim, [side * 0.09, -0.27, 0]);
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
