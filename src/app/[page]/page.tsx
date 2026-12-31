import { notFound } from "next/navigation";
import Image from "next/image";
import { ArrowUpRight, Mail, Phone, UserRound } from "lucide-react";
import {
  company as c,
  pages,
  plant,
  site,
  tyres,
  reactor,
  storage,
} from "@/config/company";
import {
  Banner,
  Catalogue,
  Values,
  Facility,
  Uses,
  Sustainability,
  CTA,
} from "@/components/Sections";
import { Timeline, Stats } from "@/components/Interactive";
import Form from "@/components/Form";
import { tyreTopic } from "@/lib/validation";
import { meta, breadcrumbs } from "@/lib/meta";
type Props = { params: Promise<{ page: keyof typeof pages }> };
const info = {
  about: [
    plant,
    "Engineering value from end-of-life tyres through responsible manufacturing and industrial partnerships.",
  ],
  products: [
    storage,
    "Explore materials recovered through tyre pyrolysis, their potential applications and technical requirements.",
  ],
  process: [
    reactor,
    "Tyre pyrolysis uses heat in a low-oxygen environment to separate rubber into oil, gas and carbon-rich solids while recovering steel.",
  ],
  infrastructure: [
    plant,
    "Explore the roles of thermal processing, separation, storage and testing in a tyre recovery facility.",
  ],
  sustainability: [
    site,
    "How tyre management and material recovery can contribute to a circular economy.",
  ],
  contact: [
    tyres,
    "Discuss product requirements, supply opportunities or a business partnership with KT Industries.",
  ],
  privacy: [plant, "How KT Industries handles your business enquiry."],
  terms: [
    plant,
    "Conditions for using this site and requesting product information.",
  ],
};
export function generateStaticParams() {
  return Object.keys(pages).map((page) => ({ page }));
}
export const dynamicParams = false;
export async function generateMetadata({ params }: Props) {
  const { page: k } = await params;
  if (!Object.hasOwn(info, k)) notFound();
  return meta("/" + k, pages[k], info[k][1], info[k][0]);
}
export default async function Page({ params, searchParams }: Props & {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { page: k } = await params;
  const selling = k === "contact" && (await searchParams).topic === "old-tyres";
  if (!Object.hasOwn(info, k)) notFound();
  return (
    <>
      <Banner
        title={pages[k]}
        label={c.name}
        image={info[k][0]}
        video={k === "products" || k === "about" ? `/videos/${k}-loop.mp4` : undefined}
      >
        <p>{info[k][1]}</p>
      </Banner>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs(k)) }}
      />
      {k === "about" && (
        <>
          <section className="split companyPurpose" aria-label="Mission and vision">
            <div>
              <small>Our mission</small>
              <h2>Give used tyres a productive next use.</h2>
              <p>
                KT Industries works at the intersection of waste tyre recycling
                and industrial supply. We focus on matching recovered materials
                to the needs of manufacturers and recyclers.
              </p>
            </div>
            <div>
              <small>Our vision</small>
              <h2>Give recovered materials equal consideration.</h2>
              <p>
                We envision a supply chain where buyers use testing, traceability
                and safe handling practices to compare recovered materials with
                virgin inputs.
              </p>
            </div>
            {(c.history || c.leadership) && <div className="col-span-full">
              {c.history && (
                <>
                  <h3>Company history</h3>
                  <p>{c.history}</p>
                </>
              )}
              {c.leadership && (
                <>
                  <h3>Leadership</h3>
                  <p>{c.leadership}</p>
                </>
              )}
            </div>}
          </section>
          <Stats />
          <Values />
          <section aria-labelledby="founders-title">
            <small>Leadership</small>
            <h2 id="founders-title">Our founders</h2>
            <div className="founders">
              {c.founders.map((founder) => (
                <article key={founder.profile}>
                  <div className="founderPortrait">
                    {founder.image ? (
                      <Image
                        src={founder.image}
                        alt={founder.name}
                        fill
                        sizes="(max-width: 640px) 90vw, (max-width: 860px) 42vw, 340px"
                      />
                    ) : (
                      <UserRound size={72} strokeWidth={1} aria-hidden />
                    )}
                  </div>
                  <div>
                    <h3>{founder.name}</h3>
                    <a
                      className="btn"
                      href={founder.profile}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Contact ${founder.name} on ${founder.platform}`}
                    >
                      Contact on {founder.platform} ↗
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
      {k === "products" && <Catalogue detail />}
      {k === "process" && (
        <>
          <Timeline />
          <Uses />
        </>
      )}
      {k === "infrastructure" && (
        <>
          <Facility />
          <Stats />
        </>
      )}
      {["process", "infrastructure"].includes(k) && (
        <section className="split">
          <h2>Safety & quality</h2>
          <div>
            <p>
              Controlled heating, safe gas handling and appropriate storage are
              critical to reducing risk. Operators must manage emissions and
              residues under applicable environmental requirements.
            </p>
            <p>
              Production planning starts with feedstock quality. Sampling and
              comparing recovered materials against buyer specifications helps
              determine their suitability. Contact us for current capabilities
              and testing information.
            </p>
          </div>
        </section>
      )}
      {k === "sustainability" && (
        <>
          <Sustainability />
          <Uses />
        </>
      )}
      {k === "contact" && (
        <section id="quote" className="split">
          <div>
            <small>Business enquiries</small>
            <h2>{selling ? "Sell your old tyres" : "Get a Quote"}</h2>
            <p>
              {selling
                ? "We accept old tyres. Share your contact details, tyre count and pickup location so our team can discuss your offer."
                : "Tell us what you need, where you need it and your preferred delivery schedule."}
            </p>
            <p>{c.address}</p>
            <p>{c.hours}</p>
            <div className="contactDetails">
              {c.phone && (
                <a href={"tel:" + c.phone.replaceAll(" ", "")}>
                  <Phone size={18} aria-hidden />
                  <strong>Contact</strong>
                  <span>{c.phone}</span>
                  <ArrowUpRight size={18} aria-hidden />
                </a>
              )}
              {c.email && (
                <a href={"mailto:" + c.email}>
                  <Mail size={18} aria-hidden />
                  <strong>Email</strong>
                  <span>{c.email}</span>
                  <ArrowUpRight size={18} aria-hidden />
                </a>
              )}
            </div>
            {c.whatsapp && <a href={"https://wa.me/" + c.whatsapp}>WhatsApp</a>}
            {c.map && <iframe title="Factory location" src={c.map} />}
          </div>
          <Form key={selling ? "tyres" : "quote"} product={selling ? tyreTopic : undefined} />
        </section>
      )}
      {k === "privacy" && (
        <section>
          <h2>Enquiry data</h2>
          <p>
            We store your contact details, company, order requirements, message
            and consent to assess and respond to your request. Authorised staff
            and hosting, database and email providers may process these details.
            We retain them as needed for business and legal obligations.
          </p>
          <p>
            We limit repeated requests to prevent abuse and use a session cookie
            for administrators. To withdraw consent or request access,
            correction or deletion, submit a general enquiry identifying the
            original request.
          </p>
        </section>
      )}
      {k === "terms" && (
        <section>
          <h2>Industrial use</h2>
          <p>
            Information and illustrative images are provided for general
            reference. Confirm product suitability, regulatory requirements,
            availability and handling conditions before use. Submitting an
            enquiry creates no purchase agreement. Written supply terms govern
            any order.
          </p>
          <p>
            Use this service only for legitimate business correspondence. Do not
            submit misleading information or attempt unauthorised access.
          </p>
        </section>
      )}
      {!["privacy", "terms", "contact"].includes(k) && <CTA />}
    </>
  );
}
