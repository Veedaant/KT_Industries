import { pages, products, company } from "@/config/company";
export default function sitemap() {
  return [
    "",
    ...Object.keys(pages),
    ...products.map((p) => "products/" + p.slug),
  ].map((path) => ({ url: company.url + "/" + path }));
}
