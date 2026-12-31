"use client";
import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  ChevronDown,
  Menu,
  X,
  Expand,
  Truck,
  Settings,
  Flame,
  Droplets,
  Recycle,
} from "lucide-react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";

import {
  company as c,
  pages,
  products,
  plant,
  tyres,
  reactor,
  storage,
} from "@/config/company";
export function Brand() {
  return (
    <Link href="/">
      <Image unoptimized src={c.logo} width={180} height={54} alt={c.name} />
    </Link>
  );
}
export function Header() {
  const menuButton = useRef<HTMLButtonElement>(null),
    productButton = useRef<HTMLButtonElement>(null);
  const path = usePathname(),
    [solid, set] = useState(false),
    [open, toggle] = useState(false),
    [drop, show] = useState(false);
  function close() {
    toggle(false);
    show(false);
  }
  useEffect(() => {
    const update = () => set(scrollY > 30);
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header
      className={solid || open ? "solid" : ""}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        if (drop) {
          show(false);
          productButton.current?.focus();
        } else if (open) {
          close();
          menuButton.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) close();
      }}
    >
      <Brand />
      <nav className={open ? "opened" : ""}>
        {Object.entries({ "": "Home", ...pages })
          .slice(0, 8)
          .sort(([a], [b]) => (a === "contact" ? 1 : b === "contact" ? -1 : 0))
          .map(([k, v]) => (
            <div key={k} className="relative flex items-center">
              <Link
                aria-current={
                  path === "/" + k ||
                  (k === "products" && path.startsWith("/products/"))
                    ? "page"
                    : undefined
                }
                href={"/" + k}
              >
                {v}
              </Link>
              {k === "products" && (
                <>
                  <button
                    ref={productButton}
                    aria-expanded={drop}
                    aria-label="Toggle products"
                    onClick={() => show(!drop)}
                  >
                    <ChevronDown size={16} />
                  </button>
                  {drop && (
                    <aside>
                      {products.map((p) => (
                        <Link key={p.slug} href={"/products/" + p.slug}>
                          {p.name}
                        </Link>
                      ))}
                    </aside>
                  )}
                </>
              )}
            </div>
          ))}
      </nav>
      <Link
        className="btn"
        href={
          products.find((p) => path === "/products/" + p.slug && p.commercial)
            ? "#quote"
            : "/contact#quote"
        }
      >
        Get a Quote <ArrowUpRight />
      </Link>
      <button
        ref={menuButton}
        className="hamb"
        aria-label="Toggle navigation"
        aria-expanded={open}
        onClick={() => {
          if (open) return close();
          toggle(true);
          if (!open)
            requestAnimationFrame(() =>
              document.querySelector<HTMLElement>("nav a")?.focus(),
            );
        }}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
export function Reveal({ src }: { src: string }) {
  return (
    <motion.div
      className="photo"
      initial={false}
      whileInView={{ clipPath: ["inset(0 12% 0 0)", "inset(0 0% 0 0)"] }}
      viewport={{ once: true }}
    >
      <Image
        fill
        sizes="(max-width: 800px) 90vw, 44vw"
        src={src}
        alt="Illustrative production machinery"
      />
      <b>KT INDUSTRIES</b>
    </motion.div>
  );
}
export function Stats() {
  return Object.entries(c.stats).some(([, v]) => v) ? (
    <section className="dark grid gap-5 md:grid-cols-4">
      {Object.entries(c.stats)
        .filter(([, v]) => v)
        .map(([k, v]) => (
          <div key={k} className="border-l pl-6">
            <motion.h2
              className="text-lime-400"
              viewport={{ once: true }}
              onViewportEnter={(e) => {
                if (
                  e &&
                  !matchMedia("(prefers-reduced-motion: reduce)").matches
                )
                  import("gsap").then(({ gsap }) =>
                    gsap.fromTo(
                      e.target,
                      { innerText: 0 },
                      { innerText: v, snap: { innerText: 1 } },
                    ),
                  );
              }}
            >
              {v}
            </motion.h2>
            {k}
          </div>
        ))}
    </section>
  ) : null;
}
const stages = [
  [
    "Waste Tyre Collection",
    "End-of-life tyres are gathered and checked for unsuitable material.",
    tyres,
  ],
  [
    "Tyre Preparation",
    "Tyres are sorted and sized to suit the processing system.",
    tyres,
  ],
  [
    "Pyrolysis",
    "Heat breaks down rubber in an oxygen-limited chamber, releasing vapours and leaving solids.",
    reactor,
  ],
  [
    "Condensation and Separation",
    "Cooling separates liquid oil from gases that remain in vapour form.",
    storage,
  ],
  [
    "Resource Recovery",
    "Char and steel are separated for assessment alongside oil and process gas.",
    plant,
  ],
];
export function Timeline() {
  const track = useRef<HTMLDivElement>(null);
  const [i, set] = useState(0);
  const stickyTop = 96;
  const { scrollYProgress } = useScroll({
    target: track,
    offset: [`start ${stickyTop}px`, `end ${stickyTop}px`],
  });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (!track.current?.offsetHeight) return;
    set(Math.min(stages.length - 1, Math.floor(progress * stages.length)));
  });

  function jumpToStage(index: number) {
    const bounds = track.current?.getBoundingClientRect();
    if (!bounds?.height) {
      set(index);
      return;
    }
    window.scrollTo({
      top:
        window.scrollY +
        bounds.top -
        stickyTop +
        bounds.height * ((index + 0.5) / stages.length),
    });
  }

  return (
    <section>
      <div className="timeline">
        <div className="timeline-track" ref={track} aria-hidden="true" />
        <div className="timeline-panel" style={{ top: stickyTop }}>
          <small>Our process</small>
          <h2>Technology That Transforms.</h2>
          <div className="steps">
            <motion.div
              style={{ scaleX: scrollYProgress }}
              aria-hidden="true"
            />
            {stages.map(([title], j) => {
              const Icon = [Truck, Settings, Flame, Droplets, Recycle][j];
              return (
                <button
                  key={title}
                  aria-pressed={i === j}
                  onClick={() => jumpToStage(j)}
                >
                  <Icon aria-hidden="true" />
                  <span>
                    0{j + 1}
                    <span className="timeline-step-title"> · {title}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="split dark timeline-detail" aria-live="polite">
            <div key={i} className="fade">
              <h3>{stages[i][0]}</h3>
              <p>{stages[i][1]}</p>
            </div>
            <Image
              key={stages[i][2]}
              className="fade"
              src={stages[i][2]}
              width={600}
              height={300}
              alt=""
            />
          </div>
        </div>
      </div>
    </section>
  );
}
function FacilityGallery({ items }: { items: string[][] }) {
  const track = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function measure() {
    if (!track.current || !frame.current) return;
    const distance = track.current.offsetHeight - frame.current.offsetHeight;
    const start = track.current.getBoundingClientRect().top -
      parseFloat(getComputedStyle(frame.current).top);
    return { distance, start };
  }

  useEffect(() => {
    function update() {
      const bounds = measure();
      if (!bounds?.distance) return;
      const progress = Math.min(1, Math.max(0, -bounds.start / bounds.distance));
      setActive(Math.round(progress * (items.length - 1)));
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items.length]);

  function select(index: number) {
    const bounds = measure();
    if (!bounds?.distance) {
      setActive(index);
      return;
    }
    window.scrollBy({ top: bounds.start + bounds.distance * index / (items.length - 1) });
  }

  return (
    <div className="facilityTrack" ref={track}>
      <div className="facilityFrame" ref={frame}>
        <div className="gallery facilityGallery">
          {items.map(([src, name], index) => (
            <Image key={src} fill unoptimized src={src} alt={name}
              aria-hidden={active !== index} />
          ))}
        </div>
        <div className="tabs">
          {items.map(([, name], index) => (
            <button key={name} aria-pressed={index === active} onClick={() => select(index)}>
              {name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Gallery({ items, thumbnails = false }: { items: string[][]; thumbnails?: boolean }) {
  const [i, set] = useState(0),
    ref = useRef<HTMLDialogElement>(null);
  if (!thumbnails) return <FacilityGallery items={items} />;
  return (
    <>
      <button
        className={thumbnails ? "gallery" : "gallery facilityGallery"}
        aria-label="Expand image"
        onClick={() => ref.current?.showModal()}
      >
        <Image
          fill
          unoptimized
          key={i}
          className="fade"
          src={items[i][0]}
          alt={items[i][1]}
        />
        <Expand />
      </button>
      <div className={thumbnails ? "productThumbs" : "tabs"}>
        {items.map(([src, name], j) => (
          <button key={name} aria-pressed={i === j} onClick={() => set(j)}>
            {thumbnails && <Image src={src} alt="" width={240} height={112} />}
            {thumbnails && j === 0 ? "Product" : name}
          </button>
        ))}
      </div>
      <dialog ref={ref}>
        <Image unoptimized width={1600} height={900} src={items[i][0]} alt={items[i][1]} />
        <button aria-label="Close" onClick={() => ref.current?.close()}>
          <X />
        </button>
      </dialog>
    </>
  );
}
