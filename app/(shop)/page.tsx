import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Arrivals, Lookbook } from "../../components/collection";
import { Campaign } from "../../components/campaign";
import { Escape, Moodboard, Ticker } from "../../components/editorial";
import { Studio } from "../../components/studio";
export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  return (
    <main>
      <Campaign />
      <Ticker />
      <section className="wrap arrivals" id="edit">
        <div className="section-heading">
          <h2>New <i>Arrivals</i></h2>
          <Link className="underline-link" href="/shop">View all <ArrowUpRight size={17} /></Link>
        </div>
        <Arrivals />
      </section>
      <Lookbook />
      <Escape />
      <Moodboard />
      <Studio home />
    </main>
  );
}
