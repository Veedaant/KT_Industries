"use client";
import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  Menu,
  X,
  Mouse,
  Expand,
  Truck,
  Settings,
  Flame,
  Droplets,
  Recycle,
} from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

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
          .slice(0, 7)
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
const slides = [
  [plant, "Pyrolysis facility"],
  [tyres, "Waste tyre collection"],
  [reactor, "Thermal processing"],
];
export function Hero() {
  const [i, set] = useState(0),
    reduce = useReducedMotion(),
    { scrollY } = useScroll(),
    y = useTransform(scrollY, [0, 1000], [0, 110]);
  return (
    <section className="hero dark">
      <motion.div className="absolute inset-0" style={{ y: reduce ? 0 : y }}>
        <Image
          priority
          fill
          sizes="100vw"
          key={i}
          className="fade"
          src={slides[i][0]}
          alt={"Illustrative " + slides[i][1]}
        />
      </motion.div>
      <div className="heroCopy">
        <small>Industrial Resource Recovery</small>
        <h1>
          {c.tagline.split(". ")[0]}.<br />
          <em>{c.tagline.split(". ")[1]}</em>
        </h1>
        <p>
          KT Industries transforms end-of-life tyres into valuable industrial
          resources through responsible pyrolysis technology and a commitment to
          manufacturing excellence.
        </p>
        <div className="actions">
          <Link className="btn" href="/products">
            Explore Our Products <ArrowRight />
          </Link>
          <Link className="btn outlineBtn" href="/contact">
            Partner With Us <ArrowUpRight />
          </Link>
        </div>
      </div>
      <div className="rail">
        <a href="#intro">
          <Mouse size={23} /> Scroll to explore
        </a>
        <div className="flex items-center gap-3">
          <span aria-live="polite">0{i + 1}</span>
          <div className="track">
            <div style={{ width: ((i + 1) * 100) / 3 + "%" }} />
          </div>
          03{" "}
          {[-1, 1].map((d) => (
            <button
              key={d}
              aria-label={d < 0 ? "Previous image" : "Next image"}
              onClick={() => set((i + d + 3) % 3)}
            >
              {d < 0 ? <ArrowLeft /> : <ArrowRight />}
            </button>
          ))}
        </div>
      </div>
    </section>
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
  const ref = useRef(null),
    { scrollYProgress } = useScroll({
      target: ref,
      offset: ["start end", "center center"],
    }),
    [i, set] = useState(2);
  return (
    <section ref={ref}>
      <small>Our process</small>
      <h2>Technology That Transforms.</h2>
      <div className="steps">
        <motion.div style={{ scaleX: scrollYProgress }} />
        {stages.map(([title], j) => {
          const Icon = [Truck, Settings, Flame, Droplets, Recycle][j];
          return (
            <button key={title} aria-pressed={i === j} onClick={() => set(j)}>
              <Icon /> 0{j + 1} · {title}
            </button>
          );
        })}
      </div>
      <div className="split dark p-8 fade" key={i} aria-live="polite">
        <div>
          <h3>{stages[i][0]}</h3>
          <p>{stages[i][1]}</p>
        </div>
        <Image src={stages[i][2]} width={600} height={300} alt={stages[i][0]} />
      </div>
    </section>
  );
}
export function Gallery({ items }: { items: string[][] }) {
  const [i, set] = useState(0),
    ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className="gallery"
        aria-label="Expand image"
        onClick={() => ref.current?.showModal()}
      >
        <Image
          fill
          sizes="90vw"
          key={i}
          className="fade"
          src={items[i][0]}
          alt={items[i][1]}
        />
        <Expand />
      </button>
      <div className="tabs">
        {items.map(([, name], j) => (
          <button key={name} aria-pressed={i === j} onClick={() => set(j)}>
            {name}
          </button>
        ))}
      </div>
      <dialog ref={ref}>
        <Image width={1600} height={900} src={items[i][0]} alt={items[i][1]} />
        <button aria-label="Close" onClick={() => ref.current?.close()}>
          <X />
        </button>
      </dialog>
    </>
  );
}
