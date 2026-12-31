import PyrolysisExperience from "@/components/experience/PyrolysisExperience";
import { meta } from "@/lib/meta";
import { company as c } from "@/config/company";
import Form from "@/components/Form";
import Link from "next/link";
import { Stats } from "@/components/Interactive";
import { X } from "lucide-react";
export const metadata = meta(
  "/",
  "Tyre Pyrolysis & Industrial Resource Recovery",
);
export default function Home() {
  return (
    <>
      <PyrolysisExperience />
      <button
        type="button"
        className="tyreNotice"
        popoverTarget="tyre-offer"
        aria-label="Sell your old tyres"
      />
      <aside id="tyre-offer" popover="auto" aria-labelledby="tyre-title">
        <button type="button" popoverTarget="tyre-offer" popoverTargetAction="hide" aria-label="Close">
          <X size={18} />
        </button>
        <h3 id="tyre-title">We accept old tyres</h3>
        <p>Tell us how many tyres you have and where they’re located.</p>
        <Link className="btn" href="/contact?topic=old-tyres#quote">Enquiry ↗</Link>
      </aside>
      <section id="company" tabIndex={-1} className="split">
        <div>
          <small>About KT Industries</small>
          <h2>Powering a Circular Future.</h2>
          <p>
            KT Industries recovers oil, carbon char and steel from end-of-life
            tyres through pyrolysis. Our mission is to match those materials to
            industrial needs. We envision supply chains where tested, recovered
            resources can replace suitable virgin inputs.
          </p>
          <div className="companyLinks">
            <Link href="/about">About us ↗</Link>
            <Link href="/process">Our process ↗</Link>
            <Link href="/infrastructure">Industrial capabilities ↗</Link>
          </div>
          <p>
            Explore product requirements, supply partnerships and quotations
            with our team.
          </p>
          {c.address && <p>{c.address}</p>}
          {c.hours && <p>{c.hours}</p>}
          {c.email && <a className="block w-fit" href={"mailto:" + c.email}>{c.email}</a>}
          {c.phone && <a className="block w-fit" href={"tel:" + c.phone.replaceAll(" ", "")}>{c.phone}</a>}
          {c.map && <iframe title="Factory location" src={c.map} />}
          <Link href="/contact">Contact us ↗</Link>
        </div>
        <div>
          <h3 className="mb-6">Request a quotation</h3>
          <Form />
        </div>
      </section>
      <Stats />
    </>
  );
}
