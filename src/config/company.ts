export const company = {
  name: "KT Industries",
  tagline: "Transforming Waste. Creating Value.",
  logo: "/images/brand/kt.svg",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  description:
    "Industrial resource recovery through tyre pyrolysis. Explore pyrolysis oil, carbon char and recovered steel wire from KT Industries.",
  address: "",
  phone: "+91 89566 75775",
  email: "Kti010127@gmail.com",
  hours: "",
  whatsapp: "",
  map: "",
  video: "",
  history: "",
  leadership: "",
  // Place portraits in public/images and use paths like /images/founder-1.webp.
  founders: [
    {
      name: "Sushant Tidke",
      platform: "LinkedIn",
      profile: "https://www.linkedin.com/in/tidkessinternational/",
      image: "/images/sushant-portrait.webp",
    },
    {
      name: "Vikram Kejdiwal",
      platform: "Instagram",
      profile: "https://www.instagram.com/_vikram_kejadiwal_/",
      image: "/images/vikram-kejdiwal.jpg",
    },
  ],
  social: {} as Record<string, string>,
  documents: {} as Record<string, string>,
  stats: {
    "Annual Processing Capacity": 0,
    "Years of Experience": 0,
    "Total Tyres Recycled": 0,
    "Industrial Clients": 0,
  },
};
export const pages = {
  about: "About Us",
  products: "Products",
  process: "Our Process",
  infrastructure: "Infrastructure",
  sustainability: "Sustainability",
  contact: "Contact",
  privacy: "Privacy Policy",
  terms: "Terms and Conditions",
};
export const products = [
  [
    "tyre-pyrolysis-oil",
    "Tyre Pyrolysis Oil",
    "oil",
    "Oil recovered through the thermal processing of end-of-life tyres for suitable industrial applications.",
    "Industrial energy",
    "Assess fuel compatibility, flash point, viscosity and sulphur limits with your engineering team before use.",
  ],
  [
    "carbon-char",
    "Carbon Char",
    "char",
    "Carbon-rich material recovered during tyre pyrolysis, with potential industrial applications depending on its quality and further processing.",
    "Carbon material processing",
    "Raw char may be screened and refined for carbon applications. It is distinct from refined recovered carbon black. Check ash and moisture requirements.",
  ],
  [
    "recovered-steel-wire",
    "Recovered Steel Wire",
    "wire",
    "Steel recovered from end-of-life tyres for suitable metal recycling and industrial applications.",
    "Metal recycling",
    "Recyclers can assess the wire as scrap feedstock against their limits for rubber residue and other contaminants.",
  ],
  [
    "pyrolysis-gas",
    "Pyrolysis Gas",
    "gas",
    "Process-generated gas that may be recovered and utilised as an internal energy source in suitable pyrolysis systems.",
    "Internal process resource",
    "Non-condensable gases may supply heat to a compatible reactor under controlled conditions.",
  ],
]
  .map(([slug, name, id, description, category, application]) => ({
    slug,
    name,
    id,
    description,
    category,
    application,
    image: "/images/products/" + id + "-hd.webp",
    available: true,
    commercial: id !== "gas",
    specs: {} as Record<string, string>,
    sheet: "",
    packaging: "",
  }))
  .filter((p) => p.available);
export const plant = "/images/hero/plant.webp",
  tyres = "/images/process/tyres-hd.webp",
  reactor = "/images/infrastructure/reactor-hd.webp",
  storage = "/images/infrastructure/storage-hd.webp",
  lab = "/images/infrastructure/lab-hd.webp",
  site = "/images/sustainability/site.webp";
export const values = [
  [
    "Manufacturing Excellence",
    "Plan each step around the properties of the incoming tyres.",
  ],
  ["Product Quality", "Match material testing to the intended end use."],
  [
    "Responsible Resource Recovery",
    "Consider the destination of each output before processing.",
  ],
  ["Reliable Supply", "Agree on volumes and delivery windows before dispatch."],
  [
    "Industrial Expertise",
    "Bring engineering considerations into purchasing decisions.",
  ],
  [
    "Customer-Focused Partnerships",
    "Start with the buyer’s operating requirements.",
  ],
];
