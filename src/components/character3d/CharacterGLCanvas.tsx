import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { Renderer } from 'expo-three';
import { useEffect, useRef } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import * as THREE from 'three';

import {
  applyToyColors,
  buildToyRig,
  disposeToyRig,
  type ToyRig,
} from '@/lib/character3d/buildToyRig';
import type {
  Character3DBehavior,
  Character3DColors,
  Character3DExpression,
} from '@/lib/character3d/types';
import { updateToyRig } from '@/lib/character3d/updateToyRig';

// Metro + three: keep a single global instance for expo-three side effects.
const g = globalThis as typeof globalThis & { THREE?: typeof THREE };
g.THREE = g.THREE || THREE;

type Props = {
  width: number;
  height: number;
  colors: Character3DColors;
  behavior: Character3DBehavior;
  expression: Character3DExpression;
  x: number;
  facing: 1 | -1;
  reduceMotion: boolean;
  tapPulse: number;
  style?: StyleProp<ViewStyle>;
  onError?: () => void;
};

type SceneHandle = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  rig: ToyRig;
  gl: ExpoWebGLRenderingContext;
  frame: number | null;
  start: number;
  alive: boolean;
};

/**
 * Expo Go–friendly procedural 3D character (primitives only — no GLTF).
 * Uses expo-gl + three via expo-three Renderer.
 */
export function CharacterGLCanvas({
  width,
  height,
  colors,
  behavior,
  expression,
  x,
  facing,
  reduceMotion,
  tapPulse,
  style,
  onError,
}: Props) {
  const handleRef = useRef<SceneHandle | null>(null);
  const propsRef = useRef({ colors, behavior, expression, x, facing, reduceMotion, tapPulse });
  propsRef.current = { colors, behavior, expression, x, facing, reduceMotion, tapPulse };
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    const h = handleRef.current;
    if (!h) return;
    applyToyColors(h.rig, colors);
  }, [colors]);

  useEffect(() => {
    return () => {
      const h = handleRef.current;
      if (!h) return;
      h.alive = false;
      if (h.frame != null) cancelAnimationFrame(h.frame);
      disposeToyRig(h.rig);
      h.renderer.dispose();
      handleRef.current = null;
    };
  }, []);

  const onContextCreate = async (gl: ExpoWebGLRenderingContext) => {
    try {
      const renderer = new Renderer({ gl }) as unknown as THREE.WebGLRenderer;
      renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        32,
        gl.drawingBufferWidth / gl.drawingBufferHeight,
        0.1,
        40,
      );
      // Soft 3/4 lifestyle framing (reads as CG, not a flat side silhouette).
      camera.position.set(1.55, 1.35, 3.85);
      camera.lookAt(0, 0.72, 0);

      const ambient = new THREE.AmbientLight(0xfff6ea, 0.92);
      const key = new THREE.DirectionalLight(0xfff2e0, 0.85);
      key.position.set(2.2, 4.5, 3.5);
      const fill = new THREE.DirectionalLight(0xdde6f0, 0.35);
      fill.position.set(-2.5, 1.5, 1.5);
      scene.add(ambient, key, fill);

      const rig = buildToyRig(propsRef.current.colors);
      // Scale toy to sit nicely in the home room viewport.
      rig.root.scale.setScalar(1.22);
      scene.add(rig.root);

      const handle: SceneHandle = {
        renderer,
        scene,
        camera,
        rig,
        gl,
        frame: null,
        start: performance.now(),
        alive: true,
      };
      handleRef.current = handle;

      const pixelToWorld = 0.011;

      const tick = (now: number) => {
        if (!handle.alive) return;
        try {
          const p = propsRef.current;
          const time = (now - handle.start) / 1000;
          updateToyRig(handle.rig, {
            time,
            behavior: p.behavior,
            x: p.x * pixelToWorld,
            facing: p.facing,
            reduceMotion: p.reduceMotion,
            tapPulse: p.tapPulse,
            expression: p.expression,
          });
          // Keep camera framed on walker (preserve 3/4 offset).
          const focusX = p.x * pixelToWorld;
          handle.camera.position.x = 1.55 + focusX * 0.45;
          handle.camera.lookAt(focusX * 0.55, 0.72, 0);

          handle.renderer.render(handle.scene, handle.camera);
          handle.gl.endFrameEXP();
          handle.frame = requestAnimationFrame(tick);
        } catch {
          handle.alive = false;
          onErrorRef.current?.();
        }
      };

      handle.frame = requestAnimationFrame(tick);
    } catch {
      onErrorRef.current?.();
    }
  };

  return (
    <View style={[{ width, height }, style]} pointerEvents="none">
      <GLView style={StyleSheet.absoluteFill} onContextCreate={onContextCreate} />
    </View>
  );
}
