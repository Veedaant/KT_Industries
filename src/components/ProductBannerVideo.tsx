"use client";

import { useEffect, useState } from "react";

export default function ProductBannerVideo({ src }: { src: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setShow(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  return show ? <video src={src} autoPlay muted loop playsInline aria-hidden="true" tabIndex={-1} /> : null;
}
