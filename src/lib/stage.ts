import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";

export type Stage = {
  canvas: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
};

export type StageScene = {
  camera: THREE.Camera;
  /** `time` and `delta` are in seconds. */
  frame: (time: number, delta: number) => void;
  resize?: (width: number, height: number) => void;
  dispose?: () => void;
};

/**
 * Transparent three.js canvas. The WebGL context is only created once the canvas
 * gets close to the viewport, and rendering pauses whenever it is off screen.
 */
export function useStage(ref: RefObject<HTMLCanvasElement | null>, setup: (stage: Stage) => StageScene) {
  const initial = useRef(setup);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let current: StageScene | null = null;
    const scene = new THREE.Scene();
    let failed = false;
    let last = 0;

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!renderer || !current || !w || !h) return;
      renderer.setSize(w, h, false);
      if (current.camera instanceof THREE.PerspectiveCamera) {
        current.camera.aspect = w / h;
        current.camera.updateProjectionMatrix();
      }
      current.resize?.(w, h);
    };

    const start = () => {
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      } catch {
        // No WebGL: the page still works, it just has no 3D.
        failed = true;
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      current = initial.current({ canvas, renderer, scene });
      resize();
    };

    const loop = (ms: number) => {
      const delta = Math.min(0.05, (ms - last) / 1000);
      last = ms;
      if (!current || !renderer) return;
      current.frame(ms / 1000, delta);
      renderer.render(scene, current.camera);
    };

    const visibility = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !renderer && !failed) start();
        renderer?.setAnimationLoop(entry.isIntersecting ? loop : null);
      },
      { rootMargin: "25%" },
    );
    const size = new ResizeObserver(resize);
    visibility.observe(canvas);
    size.observe(canvas);

    return () => {
      visibility.disconnect();
      size.disconnect();
      renderer?.setAnimationLoop(null);
      current?.dispose?.();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        for (const material of [object.material].flat()) material.dispose();
      });
      renderer?.dispose();
    };
  }, [ref]);
}

/** Frame-rate independent smoothing. */
export const damp = (from: number, to: number, speed: number, delta: number) =>
  THREE.MathUtils.damp(from, to, speed, delta);
