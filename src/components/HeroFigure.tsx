"use client";

import { useRef } from "react";
import * as THREE from "three";
import { addLights, createFigure } from "@/lib/figure";
import { damp, useStage } from "@/lib/stage";

/** Head-and-shoulders view of the character, looking towards the pointer. */
export function HeroFigure() {
  const ref = useRef<HTMLCanvasElement>(null);

  useStage(ref, ({ canvas, scene }) => {
    const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 20);
    camera.position.set(0, 1.43, 2.86);
    camera.lookAt(0, 1.36, 0);
    addLights(scene);
    const figure = createFigure();
    scene.add(figure.root);

    const pointer = { x: 0, y: 0 };
    const look = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = THREE.MathUtils.clamp((e.clientX - box.left - box.width / 2) / (window.innerWidth / 2), -1, 1);
      pointer.y = THREE.MathUtils.clamp((e.clientY - box.top - box.height * 0.35) / (window.innerHeight / 2), -1, 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return {
      camera,
      frame(time, delta) {
        look.x = damp(look.x, pointer.x, 5, delta);
        look.y = damp(look.y, pointer.y, 5, delta);
        figure.head.rotation.set(look.y * 0.32 - 0.04, look.x * 0.75, look.x * -0.06);
        figure.torso.rotation.y = look.x * 0.22;
        figure.armL.root.rotation.z = -0.14 - Math.sin(time * 1.6) * 0.012;
        figure.armR.root.rotation.z = 0.14 + Math.sin(time * 1.6) * 0.012;
        figure.update();
      },
      dispose: () => window.removeEventListener("pointermove", onMove),
    };
  });

  return <canvas ref={ref} aria-hidden />;
}
