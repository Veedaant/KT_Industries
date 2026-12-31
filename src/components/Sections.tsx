import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  Factory,
  ShieldCheck,
  Recycle,
  Truck,
  Settings,
  Handshake,
} from "lucide-react";
import {
  company as c,
  products,
  values,
  reactor,
  plant,
  storage,
  lab,
  site,
} from "@/config/company";
import { Gallery, Reveal } from "./Interactive";
import ProductBannerVideo from "./ProductBannerVideo";
export function Banner({
  title,
  label,
  image,
  video,
  children,
}: {
  title: string;
  label: string;
  image: string;
  video?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="banner dark">
      <Image fill sizes="100vw" src={image} alt="" priority />
      {video && <ProductBannerVideo src={video} />}
      <div>
        <small>{label}</small>
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}
export function Intro() {
  return (
    <section className="split" id="intro">
      <Reveal src={reactor} />
      <div>
        <small>Who we are</small>
        <h2>Engineering Value from Waste.</h2>
        <p>
          KT Industries is focused on converting end-of-life tyres into valuable
          industrial resources through pyrolysis. Our approach combines
          manufacturing capabilities, responsible resource recovery, and a
          commitment to delivering consistent value to industrial partners.
        </p>
        <Link className="btn" href="/about">
          About KT Industries <ArrowRight />
        </Link>
      </div>
    </section>
  );
}
type Product = (typeof products)[number];
export function Specs({ p }: { p: Product }) {
  return (
    <>
      <h3>Technical specifications</h3>
      <table>
        <tbody>
          {Object.entries({
            Category: p.category,
            ...p.specs,
            ...(!Object.keys(p.specs).length
              ? { "Test data": "Contact us to confirm requirements" }
              : {}),
          }).map(([k, v]) => (
            <tr key={k}>
              <th>{k}</th>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {p.sheet && (
        <a href={p.sheet} download>
          Download specifications
        </a>
      )}
      {p.packaging && <p>{p.packaging}</p>}
    </>
  );
}
export function Catalogue({ detail = false, exclude = "" }) {
  return (
    <section className="tint">
      <small>Recovered resources</small>
      <h2>
        {exclude ? "Related resources" : "From Waste to Industrial Value."}
      </h2>
      <div className="grid gap-6 md:grid-cols-2">
        {products
          .filter((p) => p.id !== exclude)
          .map((p, i) => (
            <article key={p.id}>
              <Link className="card dark" href={"/products/" + p.slug}>
                <Image
                  fill
                  unoptimized
                  src={p.image}
                  alt={p.name}
                />
                <div>
                  <small>
                    0{i + 1} / {p.category}
                  </small>
                  <h3>
                    {p.name} <ArrowUpRight />
                  </h3>
                  <p>{p.description}</p>
                </div>
              </Link>
              {detail && (
                <div className="bg-white p-6">
                  <Specs p={p} />
                  <Link className="btn" href={"/products/" + p.slug + "#quote"}>
                    {p.commercial ? "Request a Quote" : "Process enquiry"}
                  </Link>
                </div>
              )}
            </article>
          ))}
      </div>
    </section>
  );
}
export function Values() {
  return (
    <section className="dark">
      <small>Why KT Industries</small>
      <h2>Built on Quality. Driven by Responsibility.</h2>
      <div className="values">
        {values.map(([name, text], i) => {
          const Icon = [
            Factory,
            ShieldCheck,
            Recycle,
            Truck,
            Settings,
            Handshake,
          ][i];
          return (
            <div key={name}>
              {i === 0 && (
                <Image
                  src={plant}
                  fill
                  sizes="(max-width: 1100px) 90vw, 44vw"
                  alt=""
                />
              )}
              <Icon />
              <h3>{name}</h3>
              <p>{text}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
export function Facility() {
  return (
    <section className="facilitySection">
      <small>Infrastructure · Illustrative gallery</small>
      <h2>Where Engineering Meets Industry.</h2>
      <Gallery
        items={[
          [plant, "Production facility"],
          [reactor, "Machinery"],
          [storage, "Oil storage"],
          [lab, "Quality control"],
        ]}
      />
      {c.video && <video controls src={c.video} />}
    </section>
  );
}
export function Uses() {
  return (
    <section className="tint">
      <small>Potential industrial applications</small>
      <h2>Industries & materials</h2>
      {products
        .filter((p) => p.commercial)
        .map((p) => (
          <div className="split border-t border-black/20 py-6" key={p.id}>
            <h3>{p.category}</h3>
            <p>{p.application}</p>
          </div>
        ))}
    </section>
  );
}
export function Sustainability() {
  return (
    <>
      <section className="split dark">
        <div>
          <small>Responsible manufacturing</small>
          <h2>Building a More Resource-Efficient Future.</h2>
          <p>
            Recovering materials from end-of-life tyres can divert waste from
            disposal. A circular approach starts with responsible collection and
            connects recovered materials to suitable industrial uses.
          </p>
          <p>
            Managing emissions, handling residues safely and meeting applicable
            environmental requirements are essential at every stage.
          </p>
          <strong>
            Waste Tyres → Resource Recovery → Industrial Applications ↺
          </strong>
        </div>
        <Image
          src={site}
          width={680}
          height={420}
          alt="Illustrative industrial site surrounded by trees"
        />
      </section>
      {!!Object.keys(c.documents).length && (
        <section>
          <h2>Certifications and compliance</h2>
          {Object.entries(c.documents).map(([name, path]) => (
            <a download key={path} href={path}>
              {name}
            </a>
          ))}
        </section>
      )}
    </>
  );
}
export function CTA() {
  return (
    <Banner
      title="Let’s Build a Better Industrial Future."
      label="Business enquiries"
      image={plant}
    >
      <p>
        Connect with KT Industries to discuss product requirements, industrial
        supply opportunities, and long-term business partnerships.
      </p>
      <div className="actions">
        <Link className="btn" href="/contact#quote">
          Request a Quote
        </Link>
        <Link className="btn outlineBtn" href="/contact">
          Contact Our Team
        </Link>
      </div>
    </Banner>
  );
}
