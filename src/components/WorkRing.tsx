"use client";

import { useRef, type RefObject } from "react";
import * as THREE from "three";
import { projects } from "@/data/site";
import { damp, useStage } from "@/lib/stage";

const RADIUS = 2.05;
const STEP = (Math.PI * 2) / projects.length;
const ARC = Math.min(STEP * 0.86, 1.25);
const HEIGHT = (RADIUS * ARC) / 1.6;

function roundedMask() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.roundRect(2, 2, 1020, 636, 34);
  ctx.fill();
  return new THREE.CanvasTexture(canvas);
}

/** Curved project covers on a tilted ring. `position` is the fractional project index facing the viewer. */
export function WorkRing({ position }: { position: RefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useStage(ref, ({ scene, renderer }) => {
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
    const tilt = new THREE.Group();
    const ring = new THREE.Group();
    tilt.rotation.set(0.1, 0, 0.09);
    tilt.add(ring);
    scene.add(tilt);

    const mask = roundedMask();
    const loader = new THREE.TextureLoader();
    const geometry = new THREE.CylinderGeometry(RADIUS, RADIUS, HEIGHT, 48, 1, true, -ARC / 2, ARC);
    const textures: THREE.Texture[] = [mask];

    const panels = projects.map((project, i) => {
      const map = loader.load(project.cover);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      textures.push(map);
      const panel = new THREE.Mesh(
        geometry,
        new THREE.MeshBasicMaterial({ map, alphaMap: mask, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide }),
      );
      panel.rotation.y = i * STEP;
      ring.add(panel);
      return panel;
    });

    let angle = -position.current * STEP;
    return {
      camera,
      resize(width, height) {
        // Keep the front panel inside narrow canvases by stepping back.
        camera.position.z = Math.max(5.8, RADIUS + 6.3 / (width / height));
      },
      frame(time, delta) {
        angle = damp(angle, -position.current * STEP, 7, delta);
        ring.rotation.y = angle;
        tilt.position.y = Math.sin(time * 0.9) * 0.02;
        for (const panel of panels) {
          const facing = Math.cos(panel.rotation.y + angle);
          panel.material.color.setScalar(THREE.MathUtils.mapLinear(facing, -1, 1, 0.55, 1));
        }
      },
      dispose: () => textures.forEach((texture) => texture.dispose()),
    };
  });

  return <canvas ref={ref} aria-hidden />;
}
