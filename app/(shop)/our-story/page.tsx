import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = { title: "Our story | FORM / 01" };

export default function Story() {
  return (
    <main className="wrap page editorial-page">
      <p className="eyebrow">Inside FORM / 01</p>
      <h1>Our <i>Story</i></h1>
      <section className="spread">
        <div><Image src="/edit/studio.webp" alt="Light summer layers on the studio rail" fill sizes="(max-width:680px) 100vw, 50vw" /></div>
        <div>
          <h2>It started with a tee.</h2>
          <p>We kept coming back to the same Sunday outfit. A cotton tee with room through the shoulders, tucked into straight blue jeans.</p>
          <p>That pairing became the starting point for FORM / 01. Each piece in the summer edit brings something to it, from a loose linen blazer for the evening to a striped knit for a breezy morning.</p>
          <Link className="underline-link" href="/shop">Shop the collection <ArrowRight size={17} /></Link>
        </div>
      </section>
    </main>
  );
}
