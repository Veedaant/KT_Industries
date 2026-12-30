"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useTexture, useProgress } from "@react-three/drei";
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createWorld } from "./world";
type Props = {
  progress: RefObject<number>;
  onLoad: (n: number) => void;
  fail: () => void;
};
function Machinery({ progress, onLoad, fail }: Props) {
  const texture = useTexture("/images/hero/tyre.webp");
  const model = useGLTF("/models/reactor.glb", "/draco/");
  const world = useMemo(
    () => createWorld(texture, model.scene),
    [texture, model],
  );
  const { gl, invalidate } = useThree();
  const ready = useRef(false);
  const env = useMemo(() => {
    const pmrem = new T.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);
    room.dispose();
    pmrem.dispose();
    return env;
  }, [gl]);
  useEffect(() => {
    const refresh = () => invalidate(2);
    window.addEventListener("scroll", refresh, { passive: true });
    document.addEventListener("visibilitychange", refresh);
    const element = gl.domElement;
    element.addEventListener("webglcontextlost", fail);
    return () => {
      element.removeEventListener("webglcontextlost", fail);
      window.removeEventListener("scroll", refresh);
      document.removeEventListener("visibilitychange", refresh);
      env.dispose();
      world.root.traverse((m) => {
        if (m instanceof T.Mesh || m instanceof T.Points) {
          m.geometry.dispose();
          m.material.dispose();
          if (m.material.map && m.material.map !== texture)
            m.material.map.dispose();
        }
      });
    };
  }, [gl, env, invalidate, fail, world, texture]);
  const elapsed = useRef(0),
    slow = useRef(0);
  useFrame(({ camera, size, setDpr }, delta) => {
    // Only the free-spinning tyre and product samples animate when scrolling stops.
    const p = progress.current;
    if ((p < 20 || (p >= 65 && p < 80)) && !document.hidden) invalidate();
    elapsed.current += Math.min(delta, 0.12);
    world.update(
      progress.current,
      elapsed.current,
      camera as T.PerspectiveCamera,
      size.width,
      size.height,
    );
    if (delta > 0.045) {
      slow.current++;
      if (slow.current === 5) setDpr(0.85);
      if (slow.current === 15) setDpr(0.65);
    }
    if (!ready.current) {
      ready.current = true;
      onLoad(100);
    }
  });
  return (
    <>
      <primitive attach="environment" object={env.texture} />
      <primitive object={world.root} />
    </>
  );
}
function Meter({ onLoad }: { onLoad: Props["onLoad"] }) {
  const loaded = useProgress((s) => s.loaded);
  useEffect(() => {
    if (loaded) onLoad(Math.min(98, (loaded / 2) * 100));
  }, [loaded, onLoad]);
  return null;
}
class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export default function SceneManager(props: Props) {
  return (
    <Boundary fail={props.fail}>
      <Meter onLoad={props.onLoad} />
      <Canvas
        frameloop="demand"
        scene={{ environmentIntensity: 0.42 }}
        camera={{ fov: 34, near: 0.05, far: 170 }}
        dpr={[1, 1.65]}
        gl={{
          alpha: true,
          antialias: window.devicePixelRatio < 1.6,
          powerPreference: "high-performance",
        }}
      >
        <fog attach="fog" args={["#182124", 14, 83]} />
        <Suspense fallback={null}>
          <Machinery {...props} />
        </Suspense>
      </Canvas>
    </Boundary>
  );
}
