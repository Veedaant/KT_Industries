import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Filtered mechanical noise. No external audio or autoplay.
export default function Sound({ index }: { index: number }) {
  const [enabled, set] = useState(false);
  const filter = useRef<BiquadFilterNode | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const ctx = new AudioContext(),
      noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const channel = noise.getChannelData(0);
    for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource(),
      band = ctx.createBiquadFilter(),
      volume = ctx.createGain();
    volume.gain.value = 0.055;
    source.buffer = noise;
    source.loop = true;
    band.type = "bandpass";
    band.Q.value = 0.85;
    source.connect(band).connect(volume).connect(ctx.destination);
    source.start();
    filter.current = band;
    const suspend = () => (document.hidden ? ctx.suspend() : ctx.resume());
    document.addEventListener("visibilitychange", suspend);
    return () => {
      document.removeEventListener("visibilitychange", suspend);
      filter.current = null;
      void ctx.close();
    };
  }, [enabled]);
  useEffect(() => {
    const f = filter.current;
    f?.frequency.setTargetAtTime(
      [105, 140, 315, 85, 725, 285, 125, 90][index],
      f.context.currentTime,
      0.25,
    );
  }, [index, enabled]);
  return (
    <button
      aria-label="Industrial sound"
      aria-pressed={enabled}
      onClick={() => set(!enabled)}
    >
      {enabled ? <Volume2 /> : <VolumeX />}
      <span>Sound {enabled ? "on" : "off"}</span>
    </button>
  );
}
