import Hero from "@/components/Hero";
import { Stats, Timeline } from "@/components/Interactive";
import {
  Intro,
  Catalogue,
  Values,
  Facility,
  Uses,
  Sustainability,
  CTA,
} from "@/components/Sections";
import { meta } from "@/lib/meta";
export const metadata = meta(
  "/",
  "Tyre Pyrolysis & Industrial Resource Recovery",
);
export default function Home() {
  return (
    <>
      <Hero />
      <Intro />
      <Stats />
      <Catalogue />
      <Timeline />
      <Values />
      <Facility />
      <Uses />
      <Sustainability />
      <CTA />
    </>
  );
}
