"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { company } from "@/config/company";
import "./hero.css";

export default function Hero() {
  const hero = useRef<HTMLElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const section = hero.current!,
      tyre = wheel.current!;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function update() {
      frame = 0;
      if (paused || preference.matches) {
        tyre.style.transform = "none";
        section.classList.remove("docked");
        return;
      }
      const top = Math.max(0, window.scrollY);
      const height = window.innerHeight;
      const width = document.documentElement.clientWidth;
      const size = tyre.offsetWidth;
      const distance = Math.max(
        1,
        document.documentElement.scrollHeight - height,
      );
      // The first part moves the tyre out of the hero. The remaining distance tracks the document through the footer.
      const depart = Math.min(section.offsetHeight * 0.68, distance);
      const fraction = Math.min(1, top / depart);
      const ease = fraction * fraction * (3 - 2 * fraction);
      const progress = Math.max(
        0,
        Math.min(1, (top - depart) / Math.max(1, distance - depart)),
      );
      const gutter = Math.min(50, width * 0.031);
      const endSize = Math.min(48, gutter * 1.52);
      const start = tyre.offsetTop;
      const dock = height * 0.59;
      section.style.setProperty("--dock", dock + "px");
      const travel = height - dock - gutter - 12;
      const x = (width / 2 - gutter) * ease;
      const y = (dock - start) * ease + travel * progress;
      // Shrink before reaching the links below the wheel.
      const scale = 1 - (1 - endSize / size) * (1 - (1 - fraction) ** 2.1);
      tyre.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
      tyre.style.setProperty("--turn", `${top * 0.4}deg`);
      section.style.setProperty(
        "--reveal",
        String(Math.max(0, 1 - fraction * 5)),
      );
      section.style.setProperty("--progress", String(progress));
      section.classList.toggle("docked", fraction === 1);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    observer.observe(section);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    preference.addEventListener("change", schedule);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      preference.removeEventListener("change", schedule);
    };
  }, [paused]);

  return (
    <section ref={hero} className={"hero dark" + (paused ? " paused" : "")}>
      <div className="heroEyebrow">Industrial Resource Recovery</div>
      <div className="dial" aria-hidden="true">
        <i />
        <b />
      </div>
      <div className="pathLine" aria-hidden="true" />
      <div ref={wheel} className="traveller" aria-hidden="true">
        <div className="rubber">
          <Image
            src="/images/hero/tyre.webp"
            width={1254}
            height={1254}
            priority
            unoptimized
            alt=""
          />
        </div>
      </div>
      <h1 className="hub" aria-label={company.name}>
        <span>{company.name.split(" ")[0]}</span>{" "}
        {company.name.split(" ").slice(1).join(" ")}
      </h1>
      <div className="motto">
        {company.tagline.split(". ").map((phrase) => (
          <div key={phrase}>
            {phrase.split(" ")[0]}
            <br />
            {phrase.split(" ")[1].replace(".", "")}
            <em>.</em>
          </div>
        ))}
      </div>
      <div className="controls">
        <Link className="productJump" href="/products">
          Explore Products <ArrowUpRight size={18} />
        </Link>
        <a href="#intro" className="scrollHint">
          <ArrowDown size={18} /> Scroll to explore
        </a>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? "Resume tyre animation" : "Pause tyre animation"}
        >
          {paused ? <Play /> : <Pause />}
        </button>
      </div>
    </section>
  );
}
