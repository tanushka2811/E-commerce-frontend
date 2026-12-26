import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = { title: "Our story | FORM / 01" };

export default function Story() {
  return (
    <main className="wrap page editorial-page">
      <div className="opener">
        <Image src="/edit/summer.webp" alt="Cotton tee and blue jeans in late afternoon sunlight" fill preload sizes="100vw" />
        <div>
          <p className="eyebrow">Inside FORM / 01</p>
          <h1>Our <i>Story</i></h1>
        </div>
      </div>
      <section className="spread">
        <div><Image src="/edit/studio.webp" alt="Light summer layers on the studio rail" fill sizes="(max-width:760px) 100vw, 50vw" /></div>
        <div>
          <h2>It started with a tee.</h2>
          <p>We kept coming back to the same Sunday outfit. A cotton tee with room through the shoulders, tucked into straight blue jeans.</p>
        </div>
      </section>
      <section className="spread">
        <div><Image src="/edit/studioblue.webp" alt="White ribbed top and pale blue jeans" fill sizes="(max-width:760px) 100vw, 50vw" /></div>
        <div>
          <h2>Then the rest <i>followed.</i></h2>
          <p>That pairing became the starting point for FORM / 01. Each piece in the summer edit brings something to it, from a loose linen blazer for the evening to a striped knit for a breezy morning.</p>
          <Link className="underline-link" href="/shop">Shop the collection <ArrowRight size={17} /></Link>
        </div>
      </section>
    </main>
  );
}
