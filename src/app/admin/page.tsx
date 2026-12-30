import { authorized } from "@/lib/auth";
import Dashboard from "./Dashboard";
export const metadata = {
  title: "Enquiries | KT Industries",
  robots: { index: false, follow: false },
};
export default async function Admin() {
  return (
    <section className="pt-40 min-h-screen">
      <small>KT Industries · Admin</small>
      <Dashboard signed={await authorized()} />
    </section>
  );
}
