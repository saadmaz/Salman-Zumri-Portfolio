"use client";

import { useRef } from "react";
import * as THREE from "three";
import { addLights, createFigure } from "@/lib/figure";
import { damp, useStage } from "@/lib/stage";

/** Full-length character that walks on the spot while the page scrolls and stands still otherwise. */
export function AboutFigure() {
  const ref = useRef<HTMLCanvasElement>(null);

  useStage(ref, ({ scene }) => {
    const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 30);
    camera.position.set(0, 1.0, 5.9);
    camera.lookAt(0, 0.93, 0);
    addLights(scene);
    const figure = createFigure({ cup: true });
    figure.root.rotation.y = -0.38;
    scene.add(figure.root);

    let scroll = window.scrollY;
    let stride = 0;
    return {
      camera,
      frame(time, delta) {
        const previous = scroll;
        scroll = damp(scroll, window.scrollY, 6, delta);
        const speed = Math.min(1, Math.abs(scroll - previous) / Math.max(delta, 0.001) / 500);
        stride = damp(stride, speed, 6, delta);
        const phase = scroll * 0.012;
        const swing = Math.sin(phase) * 0.5 * stride;

        figure.legL.root.rotation.x = swing;
        figure.legR.root.rotation.x = -swing;
        figure.legL.joint.rotation.x = Math.max(0, Math.cos(phase)) * 0.8 * stride;
        figure.legR.joint.rotation.x = Math.max(0, -Math.cos(phase)) * 0.8 * stride;
        figure.armR.root.rotation.x = swing * 0.8;
        figure.armR.joint.rotation.x = -0.25;
        // The left arm holds the cup, so it barely swings.
        figure.armL.root.rotation.set(-0.35 - swing * 0.15, 0.35, -0.12);
        figure.armL.joint.rotation.x = -1.55;
        figure.root.position.y = Math.abs(Math.sin(phase)) * 0.02 * stride;
        figure.torso.scale.y = 1 + Math.sin(time * 1.6) * 0.004;
        figure.head.rotation.set(0.02, Math.sin(time * 0.5) * 0.3, 0);
      },
    };
  });

  return <canvas ref={ref} aria-hidden />;
}
