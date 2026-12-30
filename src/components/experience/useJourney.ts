import { useCallback, useEffect, useRef, useState } from "react";
import { chapters, stops } from "@/config/experience";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export function useJourney() {
  const container = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const smooth = useRef<Lenis | null>(null);
  const [index, change] = useState(0);
  const [mode, setMode] = useState<"static" | "light" | "live">("static");
  const [loading, load] = useState(0);
  const onLoad = useCallback((n: number) => load((v) => Math.max(v, n)), []);
  const fail = useCallback(() => setMode("static"), []);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function check() {
      const device = navigator as Navigator & {
        deviceMemory?: number;
        connection?: { saveData?: boolean };
      };
      if (
        motion.matches ||
        device.connection?.saveData ||
        (device.deviceMemory ?? 8) < 4 ||
        navigator.hardwareConcurrency < 3
      ) {
        fail();
        return;
      }
      const gl = document.createElement("canvas").getContext("webgl2");
      if (!gl) {
        fail();
        return;
      }
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      setMode("live");
    }
    check();
    motion.addEventListener("change", check);
    return () => motion.removeEventListener("change", check);
  }, [fail]);
  useEffect(() => {
    const el = container.current!;
    gsap.registerPlugin(ScrollTrigger);
    function sync() {
      const value = gsap.utils.clamp(
        0,
        100,
        (-el.getBoundingClientRect().top /
          Math.max(1, el.offsetHeight - window.innerHeight)) *
          100,
      );
      progress.current = value;
      const segment = stops.findIndex((k) => chapters[k].land > value);
      const travelled =
        segment < 0
          ? 1
          : (segment -
              1 +
              gsap.utils.normalize(
                chapters[stops[segment - 1]].land,
                chapters[stops[segment]].land,
                value,
              )) /
            (stops.length - 1);
      el.style.setProperty("--travel", String(travelled));
      el.style.setProperty(
        "--shadow",
        String(1 - gsap.utils.clamp(0, 1, (value - 7) / 7)),
      );
      el.style.setProperty(
        "--end",
        String(gsap.utils.clamp(0, 1, (value - 90) / 8)),
      );
      el.style.setProperty(
        "--cut",
        String(gsap.utils.clamp(0, 1, Math.min(value - 40, 51 - value))),
      );
      change(chapters.filter((c) => c.start <= value).length - 1);
    }
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: sync,
      onRefresh: sync,
    });
    sync();
    const lenis =
      mode === "live"
        ? new Lenis({
            lerp: 0.14,
            autoRaf: true,
            anchors: true,
            prevent: (node) => node.closest("dialog,nav") !== null,
          })
        : null;
    smooth.current = lenis;
    lenis?.on("scroll", ScrollTrigger.update);
    return () => {
      trigger.kill();
      lenis?.destroy();
      smooth.current = null;
    };
  }, [mode]);
  function go(value: number) {
    const el = container.current!;
    const y =
      el.getBoundingClientRect().top +
      window.scrollY +
      ((el.offsetHeight - window.innerHeight) * value) / 100;
    if (smooth.current)
      smooth.current.scrollTo(y, {
        duration: Math.min(
          2,
          0.65 + Math.abs(value - progress.current) * 0.016,
        ),
      });
    else window.scrollTo({ top: y, behavior: "instant" });
  }
  function skip() {
    const el = document.getElementById("company")!;
    smooth.current?.scrollTo(el, { immediate: true, offset: -72 });
    if (!smooth.current) el.scrollIntoView({ behavior: "instant" });
    el.focus({ preventScroll: true });
  }
  return {
    container,
    progress,
    index,
    mode,
    setMode,
    loading,
    onLoad,
    fail,
    go,
    skip,
  };
}
