import { company } from "@/config/company";
export default function robots() {
  return {
    rules: { userAgent: "*", disallow: ["/admin", "/api/"] },
    sitemap: company.url + "/sitemap.xml",
  };
}
