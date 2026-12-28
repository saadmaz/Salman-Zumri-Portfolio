"use client";

import { useRef } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { socials } from "@/data/site";
import { damp, useStage } from "@/lib/stage";
import { socialPaths } from "./socialPaths";

const DEPTH = 5;

function extrude(path: string) {
  const { paths } = new SVGLoader().parse(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill-rule="evenodd" d="${path}"/></svg>`,
  );
  const shapes = paths.flatMap((p) => SVGLoader.createShapes(p));
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth: DEPTH,
    bevelEnabled: true,
    bevelSize: 0.22,
    bevelThickness: 0.3,
    bevelSegments: 3,
    curveSegments: 20,
  });
  geometry.translate(-12, -12, -DEPTH / 2);
  // SVG's y axis points down. Rotating (not mirroring) keeps face normals valid.
  geometry.rotateX(Math.PI);
  return geometry;
}

/** One canvas behind the links; each icon sits over its link's `[data-icon]` box and turns towards the pointer. */
export function SocialIcons() {
  const ref = useRef<HTMLCanvasElement>(null);

  useStage(ref, ({ canvas, scene }) => {
    // One world unit is one CSS pixel, which makes lining up with the DOM trivial.
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -500, 500);
    scene.add(new THREE.HemisphereLight("#ffffff", "#8a8a9a", 2.4));
    const key = new THREE.DirectionalLight("#ffffff", 3);
    key.position.set(-1, 1.5, 2);
    const rim = new THREE.DirectionalLight("#cfd8ff", 2.5);
    rim.position.set(2, 0.5, -0.5);
    scene.add(key, rim);

    const list = canvas.parentElement!;
    const slots = [...list.querySelectorAll<HTMLElement>("[data-icon]")];
    const icons = socials.map(({ icon }) => {
      const { path, color } = socialPaths[icon];
      const mesh = new THREE.Mesh(extrude(path), new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.1 }));
      scene.add(mesh);
      return mesh;
    });

    const pointer = { x: 0, y: 0 };
    let hovered = -1;
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      const link = (e.target as Element).closest?.(".social-link");
      hovered = link ? slots.findIndex((slot) => link.contains(slot)) : -1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return {
      camera,
      resize(width, height) {
        camera.right = width;
        camera.top = height;
        camera.updateProjectionMatrix();
        const base = canvas.getBoundingClientRect();
        icons.forEach((icon, i) => {
          const box = slots[i].getBoundingClientRect();
          icon.position.set(box.left - base.left + box.width / 2, height - (box.top - base.top + box.height / 2), 0);
          icon.userData.size = (box.height / 24) * 0.8;
        });
      },
      frame(time, delta) {
        icons.forEach((icon, i) => {
          const wobble = Math.sin(time * 0.9 + i * 1.4);
          const over = i === hovered;
          icon.rotation.y = damp(icon.rotation.y, (over ? 0 : 0.42 * (i % 2 ? -1 : 1)) + pointer.x * 0.5 + wobble * 0.12, 5, delta);
          icon.rotation.x = damp(icon.rotation.x, 0.12 + pointer.y * 0.3, 5, delta);
          icon.scale.setScalar(damp(icon.scale.x, icon.userData.size * (over ? 1.14 : 1), 8, delta));
        });
      },
      dispose: () => window.removeEventListener("pointermove", onMove),
    };
  });

  return <canvas ref={ref} aria-hidden />;
}
