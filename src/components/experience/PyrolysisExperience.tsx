"use client";
import { useState, useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronsRight,
  Plus,
  X,
  Pause,
  Play,
} from "lucide-react";
import {
  chapters,
  stops,
  loop,
  hall,
  processConfig,
} from "@/config/experience";
import { company, products, plant } from "@/config/company";
import { useJourney } from "./useJourney";
import Sound from "./Sound";
import "./experience.css";
const Scene = dynamic(() => import("./SceneManager"), { ssr: false });
function Products() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, select] = useState(products[0]);
  return (
    <>
      <div className="samples">
        {products.map((p) => (
          <button
            key={p.id}
            onClick={() => {
              select(p);
              dialog.current?.showModal();
            }}
          >
            <Plus />
            {p.id === "gas" ? "Non-condensable gas" : p.name}
          </button>
        ))}
      </div>
      <dialog
        className="detail"
        aria-labelledby="sample-title"
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        {selected && (
          <article>
            <button
              className="closeSample"
              aria-label="Close product"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
            <Image
              src={selected.image}
              alt={selected.name}
              width={550}
              height={245}
            />
            <div>
              <small>{selected.category}</small>
              <h3 id="sample-title">{selected.name}</h3>
              <p>{selected.description}</p>
              <p>{selected.application}</p>
              {Object.entries(selected.specs).map(([key, value]) => (
                <p key={key}>
                  {key} · {value}
                </p>
              ))}
              <Link
                className="btn"
                href={"/products/" + selected.slug + "#quote"}
              >
                {selected.commercial ? "Request a quote" : "Process enquiry"}{" "}
                <ArrowUpRight />
              </Link>
            </div>
          </article>
        )}
      </dialog>
    </>
  );
}
export default function PyrolysisExperience() {
  const {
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
  } = useJourney();
  const scene = chapters[index],
    active = index < 2 ? 0 : index - 1,
    live = mode === "live",
    ready = live && loading === 100;
  const next = () => go(chapters[index + 1]?.land ?? 100);
  return (
    <div
      className={"journey hero dark " + (ready ? "rendered" : "lite")}
      ref={container}
      data-step={index}
    >
      <div
        className="stage"
        aria-label="Illustrative tyre pyrolysis journey"
        role="region"
      >
        <div className="backdrop">
          <Image className="hall" src={hall} fill unoptimized priority alt="" />
          {(!ready || index === 7) && index !== 0 && (
            <Image
              className="still"
              key={"photo-" + index}
              src={index === 7 ? plant : scene.photo}
              fill
              sizes="100vw"
              alt=""
            />
          )}
        </div>
        <div className="tyreShadow" />
        {!ready && index === 0 && (
          <Image
            className="standin"
            priority
            unoptimized
            src="/images/story/tyre.webp"
            width={1024}
            height={1024}
            alt=""
          />
        )}
        {live && (
          <div aria-hidden="true" className="render">
            <Scene progress={progress} fail={fail} onLoad={onLoad} />
          </div>
        )}
        <div className="shade" />
        {live && !ready && (
          <div className="loadingKT" role="status">
            <div
              style={{
                background:
                  "conic-gradient(var(--lime) " + loading + "%, #ffffff36 0%)",
              }}
            >
              <Image
                src={company.logo}
                width={98}
                height={34}
                alt={company.name}
              />
            </div>
            Preparing the transformation...
          </div>
        )}
        <motion.div
          key={index}
          className="narrative"
          aria-live="polite"
          initial={live ? { opacity: 0, y: 14 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38 }}
        >
          <small>
            {index === 0 ? "Industrial Resource Recovery" : scene.name}
          </small>
          {index === 0 ? (
            <h1>
              Waste Today.
              <br />
              Resources
              <br />
              <em>Tomorrow.</em>
            </h1>
          ) : (
            <h2>{scene.title}</h2>
          )}
          <p>{scene.text}</p>
          {index === 0 ? (
            <div className="actions">
              <button className="btn" onClick={() => go(17)}>
                Explore Our Process <ArrowRight />
              </button>
              <Link className="btn outlineBtn" href="/contact">
                Contact Us <ArrowUpRight />
              </Link>
            </div>
          ) : index === 7 ? (
            <button className="btn" onClick={skip}>
              About & contact <ArrowDown />
            </button>
          ) : index === 5 ? (
            <Link href="/products" className="more">
              Product catalogue <ArrowUpRight />
            </Link>
          ) : index === 6 ? (
            <Link className="more" href="/sustainability">
              Our approach <ArrowUpRight />
            </Link>
          ) : (
            <Link
              className="more"
              href={index === 3 ? "/technology" : "/process"}
            >
              {index === 3 ? "Our technology" : "Process overview"}
              <ArrowUpRight />
            </Link>
          )}
          {index === 3 &&
            Object.entries(processConfig.specifications).map(([k, v]) => (
              <p key={k}>
                {k} · {v}
              </p>
            ))}
        </motion.div>
        {index === 3 && (
          <div className="annotations">
            <span>Vapour outlet</span>
            <span>Heated chamber</span>
          </div>
        )}
        {index === 5 && <Products />}
        {index === 6 && (
          <div className="cycle">
            {loop.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        )}
        <div className="stageNumber" aria-hidden="true">
          0{active + 1} <b>/ 07</b> &nbsp; {chapters[stops[active]].name}
        </div>
        <div
          className="journeyNav"
          role="navigation"
          aria-label="Transformation stages"
        >
          {stops.map((k, i) => (
            <button
              key={k}
              onClick={() => go(chapters[k].land)}
              aria-current={active === i ? "step" : undefined}
              aria-label={chapters[k].name}
            >
              <span>{chapters[k].name}</span>
              <i />
            </button>
          ))}
        </div>
        <div className="stageFoot">
          <button className="begin" onClick={index === 7 ? skip : next}>
            <i>
              <ArrowDown />
            </i>
            <span>
              {index === 0
                ? "Scroll to begin the transformation"
                : index === 7
                  ? "Company & contact"
                  : "Continue scrolling"}
            </span>
          </button>
          <div className="switches">
            {mode !== "static" && (
              <button
                aria-label={live ? "Pause animation" : "Resume animation"}
                title={live ? "Switch to stills" : "Resume animation"}
                onClick={() => setMode(live ? "light" : "live")}
              >
                {live ? <Pause /> : <Play />}
              </button>
            )}
            <Sound index={index} />
            <button onClick={skip}>
              Skip Animation <ChevronsRight />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
