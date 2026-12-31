import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { Header, Brand } from "@/components/Interactive";
import { company as c, pages, products } from "@/config/company";
import Link from "next/link";
export const metadata = {
  metadataBase: new URL(c.url),
  icons: { icon: c.logo },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <footer className="dark">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <Brand />
              <p>{c.description}</p>
            </div>
            <div>
              <strong>Explore</strong>
              {Object.entries(pages).map(([k, v]) => (
                <Link key={k} href={"/" + k}>
                  {v}
                </Link>
              ))}
            </div>
            <div>
              <strong>Resources</strong>
              {products.map((p) => (
                <Link key={p.id} href={"/products/" + p.slug}>
                  {p.name}
                </Link>
              ))}
            </div>
            <div>
              <strong>KT Industries</strong>
              <p>{c.address}</p>
              <p>{c.hours}</p>
              {c.email && <a href={"mailto:" + c.email}>{c.email}</a>}
              {c.phone && <a href={"tel:" + c.phone.replaceAll(" ", "")}>{c.phone}</a>}
              {Object.entries(c.social).map(([k, v]) => (
                <a key={k} href={v}>
                  {k}
                </a>
              ))}
              <Link href="/contact">Business enquiries ↗</Link>
            </div>
          </div>
          <div className="mt-12 pt-6 border-t border-white/20">
            © {new Date().getFullYear()} {c.name} · Industrial scenes and
            materials are illustrative.
          </div>
        </footer>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: c.name,
              url: c.url,
              logo: c.url + c.logo,
            }),
          }}
        />
      </body>
    </html>
  );
}
