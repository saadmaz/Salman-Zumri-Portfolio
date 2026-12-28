"use client";

import { useRef } from "react";
import * as THREE from "three";
import { addLights, createFigure } from "@/lib/figure";
import { damp, useStage } from "@/lib/stage";

/** The character in free fall; scrolling tumbles it. */
export function FallingFigure() {
  const ref = useRef<HTMLCanvasElement>(null);

  useStage(ref, ({ scene }) => {
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 30);
    camera.position.z = 5.6;
    addLights(scene);
    const figure = createFigure();
    // Spin around the waist instead of the feet.
    figure.root.position.y = -0.95;
    const body = new THREE.Group();
    body.add(figure.root);
    scene.add(body);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scroll = window.scrollY;
    return {
      camera,
      resize: (width, height) => {
        camera.position.z = Math.max(5.6, 2.5 / (width / height) + 1.6);
      },
      frame(time, delta) {
        const t = still ? 0 : time;
        scroll = damp(scroll, still ? 0 : window.scrollY, 6, delta);
        const turn = scroll * 0.0016;
        body.rotation.set(Math.sin(turn * 1.3) * 0.55 - 0.15, Math.sin(turn * 1.5) * 1.2, Math.sin(turn) * 0.75);
        body.position.set(Math.sin(t * 0.8) * 0.04, Math.sin(t * 1.3) * 0.06, 0);

        const flap = Math.sin(t * 5) * 0.12;
        figure.armL.root.rotation.set(-0.5 + flap, 0, -2.35 + flap);
        figure.armR.root.rotation.set(0.3 - flap, 0, 1.95 + flap);
        figure.armL.joint.rotation.x = -0.5 - flap;
        figure.armR.joint.rotation.x = -0.8 + flap;
        figure.legL.root.rotation.set(-1.0 + flap, 0, -0.22);
        figure.legR.root.rotation.set(0.25 - flap, 0, 0.26);
        figure.legL.joint.rotation.x = 1.35 - flap;
        figure.legR.joint.rotation.x = 0.7 + flap;
        figure.head.rotation.set(-0.15, Math.sin(t * 0.9) * 0.25, 0);
        figure.update();
      },
    };
  });

  return <canvas ref={ref} aria-hidden />;
}
