"use client";

import { useRef } from "react";
import * as THREE from "three";
import { addLights, createFigure } from "@/lib/figure";
import { damp, useStage } from "@/lib/stage";

/** The character from the thighs up, waving goodbye and following the pointer. */
export function FooterFigure() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useStage(ref, ({ canvas, scene }) => {
    const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 30);
    camera.position.set(0, 1.32, 3.95);
    addLights(scene);
    const figure = createFigure();
    scene.add(figure.root);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const track = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.current.x = THREE.MathUtils.clamp((event.clientX - box.left - box.width / 2) / (window.innerWidth / 2), -1, 1);
      pointer.current.y = THREE.MathUtils.clamp((event.clientY - box.top - box.height * 0.3) / (window.innerHeight / 2), -1, 1);
    };
    const release = () => {
      pointer.current = { x: 0, y: 0 };
    };
    const page = document.documentElement;
    if (!still) {
      window.addEventListener("pointermove", track, { passive: true });
      page.addEventListener("pointerleave", release);
    }

    let x = 0;
    let y = 0;
    return {
      camera,
      dispose() {
        window.removeEventListener("pointermove", track);
        page.removeEventListener("pointerleave", release);
      },
      frame(time, delta) {
        const t = still ? 0 : time;
        x = damp(x, pointer.current.x, 5, delta);
        y = damp(y, pointer.current.y, 5, delta);
        // Two waves, then a short rest with the hand still up.
        const wave = Math.sin(t * 7) * THREE.MathUtils.smoothstep(Math.sin(t * 1.4), -0.3, 0.3);

        figure.root.rotation.y = x * 0.25;
        figure.torso.rotation.z = Math.sin(t * 1.4) * 0.015;
        figure.head.rotation.set(y * 0.25, x * 0.5, -0.06);
        figure.armR.root.rotation.set(-0.15, 0, 1.0);
        figure.armR.joint.rotation.set(-0.3, 0, 1.95 + wave * 0.28);
        figure.armL.root.rotation.set(0.05, 0, -0.14);
        figure.armL.joint.rotation.x = -0.25;
        figure.update();
      },
    };
  });

  return <canvas ref={ref} aria-hidden />;
}
