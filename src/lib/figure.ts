import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

type Limb = { root: THREE.Object3D; joint: THREE.Object3D };

/**
 * Handles for posing the character. They are plain objects whose axes line up with the
 * character (x to its left, y up, z forward) with the arms and legs hanging straight down.
 * Negative x rotation swings a limb forward, knees bend with positive x, elbows with negative x.
 * Call `update` after changing them to pass the pose on to the skeleton.
 */
export type Figure = {
  root: THREE.Group;
  torso: THREE.Object3D;
  head: THREE.Object3D;
  armL: Limb;
  armR: Limb;
  legL: Limb;
  legR: Limb;
  update: () => void;
};

const FOLDER = "/mascot";
const DOWN = new THREE.Vector3(0, -1, 0);

const COLORS = { frame: "#0b0b0d", cup: "#f4f4ee", lid: "#c8ff2e" };

// Joint positions of the model in metres, so poses can be set before it has loaded.
const JOINTS = {
  chest: [0, 1.168, -0.009],
  head: [0, 1.587, 0.008],
  shoulder: [0.21, 1.428, -0.025],
  hip: [0.088, 0.895, 0],
  upperArm: 0.286,
  thigh: 0.399,
} as const;

function handle(parent: THREE.Object3D, x: number, y: number, z: number) {
  const object = new THREE.Object3D();
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

function roundedRect<T extends THREE.Path>(path: T, w: number, h: number, r: number) {
  path.moveTo(-w / 2 + r, -h / 2);
  path.lineTo(w / 2 - r, -h / 2).quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  path.lineTo(w / 2, h / 2 - r).quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  path.lineTo(-w / 2 + r, h / 2).quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  path.lineTo(-w / 2, -h / 2 + r).quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return path;
}

/** Rectangular black glasses, positioned relative to the head joint. */
function createGlasses() {
  const material = new THREE.MeshStandardMaterial({ color: COLORS.frame, roughness: 0.25 });
  const glasses = new THREE.Group();
  const shape = roundedRect(new THREE.Shape(), 0.059, 0.041, 0.011);
  shape.holes.push(roundedRect(new THREE.Path(), 0.052, 0.034, 0.009));
  const rim = new THREE.ExtrudeGeometry(shape, {
    depth: 0.004,
    bevelEnabled: true,
    bevelSize: 0.0006,
    bevelThickness: 0.0006,
    bevelSegments: 2,
  });
  for (const side of [-1, 1]) {
    const front = new THREE.Mesh(rim, material);
    front.position.set(side * 0.0355, 0.097, 0.11);
    front.rotation.y = side * 0.2;
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.005, 0.108), material);
    temple.position.set(side * 0.0735, 0.106, 0.05);
    temple.rotation.y = side * -0.13;
    glasses.add(front, temple);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.004, 0.004), material);
  bridge.position.set(0, 0.103, 0.1175);
  glasses.add(bridge);
  return glasses;
}

/** Light and dark streaks running from the forehead to the neck. */
function strandTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#4a4340";
  ctx.fillRect(0, 0, 512, 512);
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) {
    const x = random() * 512;
    const y = random() * 512;
    const length = 40 + random() * 150;
    const shade = Math.round(20 + random() ** 2 * 190);
    ctx.strokeStyle = `rgb(${shade} ${shade * 0.93} ${shade * 0.88} / 0.5)`;
    ctx.lineWidth = 0.5 + random() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + length / 2, y + (random() - 0.5) * 12, x + length, y + (random() - 0.5) * 8);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.x = 2;
  return texture;
}

/** Short sides and a fuller, swept-back top, closing the scalp the model has under its removed cap. */
function createHair() {
  const { smoothstep } = THREE.MathUtils;
  const geometry = new THREE.SphereGeometry(1, 128, 128);
  const position = geometry.attributes.position;
  const p = new THREE.Vector3();
  const skull = { center: new THREE.Vector3(0, 0.105, 0.01), radius: new THREE.Vector3(0.084, 0.106, 0.096) };
  for (let i = 0; i < position.count; i++) {
    // Turn the sphere's poles to the sides so the texture runs front to back.
    p.set(position.getY(i), position.getZ(i), position.getX(i));
    const y = skull.center.y + p.y * skull.radius.y;
    const z = skull.center.z + p.z * skull.radius.z;
    // The opening is a tilted plane, high at the forehead and low at the neck.
    const above = y - (0.106 + 0.625 * z);
    const grows = smoothstep(above, -0.014, 0.004);
    const top = smoothstep(p.y, 0.45, 0.9);
    const front = smoothstep(p.z, 0, 0.7) * smoothstep(above, 0.0, 0.03);
    const clumps = Math.sin(p.x * 21 + Math.sin(p.z * 5) * 1.4) + 0.6 * Math.sin(p.x * 47 + p.z * 6);
    const volume = 0.05 + top * 0.1 + front * (0.12 + p.x * 0.07) + clumps * 0.011 * smoothstep(p.y, 0.3, 0.7);
    p.multiplyScalar(0.8 + grows * (0.2 + volume))
      .multiply(skull.radius)
      .add(skull.center);
    position.setXYZ(i, p.x, p.y, p.z);
  }
  geometry.computeVertexNormals();
  const strands = strandTexture();
  return new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color: "#2b2422", map: strands, bumpMap: strands, bumpScale: 1.2, roughness: 0.5 }),
  );
}

function createCup() {
  const cup = new THREE.Group();
  const paper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.03, 0.12, 24),
    new THREE.MeshStandardMaterial({ color: COLORS.cup, roughness: 0.7 }),
  );
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.043, 0.043, 0.016, 24),
    new THREE.MeshStandardMaterial({ color: COLORS.lid, roughness: 0.5 }),
  );
  lid.position.y = 0.066;
  cup.add(paper, lid);
  return cup;
}

async function loadModel(root: THREE.Group) {
  const textures = new THREE.TextureLoader();
  const material = async (name: string, roughness: number) => {
    const [map, normalMap] = await Promise.all([
      textures.loadAsync(`${FOLDER}/${name}.webp`),
      textures.loadAsync(`${FOLDER}/${name}-normal.webp`),
    ]);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return new THREE.MeshStandardMaterial({ map, normalMap, roughness });
  };
  const [gltf, body, head] = await Promise.all([
    new GLTFLoader().loadAsync(`${FOLDER}/salman.glb`),
    material("body", 0.85),
    material("head", 0.62),
  ]);
  gltf.scene.scale.setScalar(0.01);
  gltf.scene.traverse((object) => {
    if (!(object instanceof THREE.SkinnedMesh)) return;
    object.material = object.material.name === "body" ? body : head;
    // Poses move far outside the rest-pose bounds that culling relies on.
    object.frustumCulled = false;
  });
  root.add(gltf.scene);
  return gltf.scene;
}

export function createFigure({ cup = false } = {}): Figure {
  const root = new THREE.Group();
  const torso = handle(root, ...JOINTS.chest);
  const inChest = (x: number, y: number, z: number) => [x, y - JOINTS.chest[1], z - JOINTS.chest[2]] as const;

  const head = handle(torso, ...inChest(...JOINTS.head));
  head.add(createGlasses(), createHair());

  const arm = (side: number): Limb => {
    const [x, y, z] = inChest(...JOINTS.shoulder);
    const upper = handle(torso, side * x, y, z);
    upper.rotation.z = side * 0.14;
    return { root: upper, joint: handle(upper, 0, -JOINTS.upperArm, 0) };
  };
  const leg = (side: number): Limb => {
    const [x, y, z] = JOINTS.hip;
    const upper = handle(root, side * x, y, z);
    return { root: upper, joint: handle(upper, 0, -JOINTS.thigh, 0) };
  };
  const armL = arm(-1);
  const armR = arm(1);
  const legL = leg(-1);
  const legR = leg(1);

  if (cup) {
    const mug = createCup();
    mug.position.set(0, -0.35, 0.06);
    mug.rotation.x = Math.PI / 2 + 0.15;
    armL.joint.add(mug);
  }

  type Link = { bone: THREE.Object3D; control: THREE.Object3D; neutral: THREE.Quaternion };
  let links: Link[] = [];
  let model: THREE.Object3D | null = null;

  /** Reads the rest pose once, straightening each limb so it points down like its handle. */
  const connect = (scene: THREE.Object3D) => {
    root.updateWorldMatrix(true, true);
    const toRoot = root.matrixWorld.clone().invert();
    const position = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3()).applyMatrix4(toRoot);
    const rootTurn = root.getWorldQuaternion(new THREE.Quaternion()).invert();
    const bone = (name: string) => scene.getObjectByName(`Bip01_${name}`)!;

    const link = (name: string, control: THREE.Object3D, next?: string): Link => {
      const target = bone(name);
      const neutral = rootTurn.clone().multiply(target.getWorldQuaternion(new THREE.Quaternion()));
      if (next) {
        const direction = position(bone(next)).sub(position(target)).normalize();
        neutral.premultiply(new THREE.Quaternion().setFromUnitVectors(direction, DOWN));
      }
      return { bone: target, control, neutral };
    };
    // Parents first: `update` relies on it. The model's own right is the viewer's left, at negative x.
    links = [
      link("Spine1", torso),
      link("Head", head),
      link("R_UpperArm", armL.root, "R_Forearm"),
      link("R_Forearm", armL.joint, "R_Hand"),
      link("L_UpperArm", armR.root, "L_Forearm"),
      link("L_Forearm", armR.joint, "L_Hand"),
      link("R_Thigh", legL.root, "R_Calf"),
      link("R_Calf", legL.joint, "R_Foot"),
      link("L_Thigh", legR.root, "L_Calf"),
      link("L_Calf", legR.joint, "L_Foot"),
    ];
    model = scene;
  };

  const parentTurn = new THREE.Quaternion();
  const update = () => {
    if (!model) return;
    root.updateWorldMatrix(true, true);
    for (const { bone, control, neutral } of links) {
      bone.parent!.updateWorldMatrix(true, false);
      bone.parent!.getWorldQuaternion(parentTurn).invert();
      control.getWorldQuaternion(bone.quaternion).multiply(neutral).premultiply(parentTurn);
    }
  };

  loadModel(root).then(connect, (error) => {
    // Without the model there is nothing worth showing, including the glasses.
    root.visible = false;
    console.error("The mascot could not be loaded", error);
  });

  return { root, torso, head, armL, armR, legL, legR, update };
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
