import { company as c, plant } from "@/config/company";
export function meta(
  path: string,
  title: string,
  description = c.description,
  image = plant,
) {
  const full = title + " | " + c.name;
  return {
    title: full,
    description,
    alternates: { canonical: path },
    openGraph: { title: full, description, url: path, images: [image] },
    twitter: {
      card: "summary_large_image" as const,
      title: full,
      description,
      images: [image],
    },
  };
}
export function breadcrumbs(...names: string[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: ["Home", ...names].map((name, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item:
        c.url +
        "/" +
        names.slice(0, i).join("/").toLowerCase().replaceAll(" ", "-"),
    })),
  };
}
