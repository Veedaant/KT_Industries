import { processTopic } from "@/lib/validation";
import { products, reactor, tyres } from "@/config/company";
import { notFound } from "next/navigation";
import { Banner, Specs, Catalogue } from "@/components/Sections";
import { Gallery } from "@/components/Interactive";
import Form from "@/components/Form";
import { meta, breadcrumbs } from "@/lib/meta";
type Props = { params: Promise<{ slug: string }> };
const bannerVideos: Partial<Record<string, string>> = {
  "tyre-pyrolysis-oil": "/videos/tyre-pyrolysis-oil-loop.mp4",
  "carbon-char": "/videos/carbon-char-loop.mp4",
  "recovered-steel-wire": "/videos/recovered-steel-wire-loop.mp4",
  "pyrolysis-gas": "/videos/pyrolysis-gas-loop.mp4",
};

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}
async function get({ params }: Props) {
  const { slug } = await params;
  return products.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await get(props);
  return meta("/products/" + p.slug, p.name, p.description, p.image);
}
export default async function Page(props: Props) {
  const p = await get(props);
  return (
    <>
      <Banner
        title={p.name}
        label={p.category}
        image={p.image}
        video={bannerVideos[p.slug]}
      >
        <p>{p.description}</p>
        <a className="btn" href="#quote">
          {p.commercial ? "Request a Quote" : "Ask about our process"}
        </a>
      </Banner>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            breadcrumbs("products", p.slug),
            ...(p.commercial
              ? [
                  {
                    "@context": "https://schema.org",
                    "@type": "Product",
                    name: p.name,
                    description: p.description,
                    image: new URL(
                      p.image,
                      process.env.NEXT_PUBLIC_SITE_URL ||
                        "http://localhost:3000",
                    ).href,
                  },
                ]
              : []),
          ]),
        }}
      />
      <section className="split">
        <div>
          <small>Applications</small>
          <p>{p.application}</p>
          <Specs p={p} />
        </div>
        <div>
          <Gallery
            items={[
              [p.image, p.name],
              [tyres, "Feedstock"],
              [reactor, "Processing"],
            ]}
          />
        </div>
      </section>
      <section id="quote" className="split tint">
        <h2>{p.commercial ? "Request a Quote" : "Process enquiries"}</h2>
        <Form product={p.commercial ? p.name : processTopic} />
      </section>
      <Catalogue exclude={p.id} />
    </>
  );
}
