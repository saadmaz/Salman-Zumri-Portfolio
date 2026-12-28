// Converts the Rocketbox avatar to a small GLB: drops the cap, merges vertices, keeps the skeleton.
// Usage: node tools/mascot/model.mjs <folder with Male_Adult_17.fbx>
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// The minimum browser surface FBXLoader and GLTFExporter need. Textures are handled by textures.py.
globalThis.window = globalThis;
globalThis.document = { createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }) };
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};

const THREE = await import("three");
const { FBXLoader } = await import("three/examples/jsm/loaders/FBXLoader.js");
const { GLTFExporter } = await import("three/examples/jsm/exporters/GLTFExporter.js");
const { mergeVertices } = await import("three/examples/jsm/utils/BufferGeometryUtils.js");

const file = await readFile(join(process.argv[2], "Male_Adult_17.fbx"));
const model = new FBXLoader().parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.length), "");
const mesh = model.getObjectByProperty("isSkinnedMesh", true);
const { geometry } = mesh;
const uv = geometry.attributes.uv;

/** Whether a point of the head texture (0 to 1, y down) belongs to one of the cap's islands. */
const onCap = (u, v) =>
  Math.hypot(u - 0.16, v - 0.13) < 0.155 || Math.hypot(u - 0.828, v - 0.13) < 0.158 || (v > 0.69 && u > 0.275) || (v > 0.81 && u > 0.197);

const faces = [[], []];
for (const { start, count, materialIndex } of geometry.groups) {
  for (let i = start; i < start + count; i += 3) {
    const u = (uv.getX(i) + uv.getX(i + 1) + uv.getX(i + 2)) / 3;
    const v = 1 - (uv.getY(i) + uv.getY(i + 1) + uv.getY(i + 2)) / 3;
    if (materialIndex === 1 && onCap(u, v)) continue;
    faces[materialIndex].push(i, i + 1, i + 2);
  }
}
geometry.setIndex(faces.flat());
const slim = mergeVertices(geometry.toNonIndexed());
slim.clearGroups();
slim.addGroup(0, faces[0].length, 0);
slim.addGroup(faces[0].length, faces[1].length, 1);
mesh.geometry = slim;
mesh.material = ["body", "head"].map((name) => new THREE.MeshStandardMaterial({ name }));

const glb = await new GLTFExporter().parseAsync(model, { binary: true, animations: [] });
await writeFile(fileURLToPath(new URL("../../public/mascot/salman.glb", import.meta.url)), Buffer.from(glb));
console.log(`${faces.flat().length / 3} triangles, ${slim.attributes.position.count} vertices, ${Math.round(glb.byteLength / 1024)} KB`);
