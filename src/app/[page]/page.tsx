import { notFound } from "next/navigation";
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
import { meta, breadcrumbs } from "@/lib/meta";
type Props = { params: Promise<{ page: keyof typeof pages }> };
const info = {
  technology: [
    reactor,
    "Inside tyre pyrolysis, heat separates complex rubber compounds into smaller molecules in an oxygen-limited chamber.",
  ],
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
export default async function Page({ params }: Props) {
  const { page: k } = await params;
  if (!Object.hasOwn(info, k)) notFound();
  return (
    <>
      <Banner title={pages[k]} label={c.name} image={info[k][0]} video={k === "products" ? "/videos/products-loop.mp4" : undefined}>
        <p>{info[k][1]}</p>
      </Banner>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs(k)) }}
      />
      {k === "about" && (
        <>
          <section className="split">
            <div>
              <small>Mission</small>
              <h2>Give used tyres a productive next use.</h2>
            </div>
            <div>
              <p>
                KT Industries works at the intersection of waste tyre recycling
                and industrial supply. We focus on matching recovered materials
                to the needs of manufacturers and recyclers.
              </p>
              <h3>Our vision</h3>
              <p>
                A supply chain where buyers consider recovered materials
                alongside virgin inputs, guided by testing, traceability and
                safe handling.
              </p>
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
            </div>
          </section>
          <Stats />
          <Values />
        </>
      )}
      {k === "technology" && (
        <>
          <section className="split">
            <div>
              <small>Thermal conversion</small>
              <h2>Inside the reactor</h2>
            </div>
            <div>
              <h3>Heat without conventional burning</h3>
              <p>
                Limiting oxygen lets heated rubber decompose into vapours, gas
                and a carbon-rich solid. Steel reinforcement remains available
                for separation.
              </p>
              <h3>Cooling and separation</h3>
              <p>
                As vapour cools, condensable compounds collect as liquid oil.
                Gas that remains may be used for process heat in suitable
                installations. Each material needs assessment against its
                intended use.
              </p>
            </div>
          </section>
          <Timeline />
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
            <h2>Get a Quote</h2>
            <p>
              Tell us what you need, where you need it and your preferred
              delivery schedule.
            </p>
            <p>{c.address}</p>
            <p>{c.hours}</p>
            {c.email && <a href={"mailto:" + c.email}>{c.email}</a>}
            {c.phone && <a href={"tel:" + c.phone}>{c.phone}</a>}
            {c.whatsapp && <a href={"https://wa.me/" + c.whatsapp}>WhatsApp</a>}
            {c.map && <iframe title="Factory location" src={c.map} />}
          </div>
          <Form />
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
