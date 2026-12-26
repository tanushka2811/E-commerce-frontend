import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { departmentLink, includeStyles } from "../lib/styles";

const words = ["Light layers", "Soft cotton", "Sun-washed denim", "Loose linen", "Easy knits"];

// Both strips are driven by scrolling, so nothing moves on its own.
export function Ticker() {
  return (
    <div className="ticker" aria-hidden="true">
      <div>
        {[...words, ...words, ...words].map((word, i) => (
          <span key={i}>{i % 2 ? <i>{word}</i> : word}<b>✺</b></span>
        ))}
      </div>
    </div>
  );
}

export function Escape() {
  return (
    <section className="escape">
      <div className="escape-frame">
        <Image src="/edit/field.webp" fill sizes="100vw" alt="A pale blue dress in a golden wheat field" />
        <div className="escape-copy">
          <p className="eyebrow">Long days, light dresses</p>
          <h2>Out of <i>office.</i></h2>
          <Link className="banner-cta" href={includeStyles ? departmentLink("Dresses") : "/shop"}>
            {includeStyles ? "Shop dresses" : "Shop the edit"} <ArrowRight size={19} strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </section>
  );
}

const frames = [
  ["palm", "Denim jacket in dappled palm shade", "tall"],
  ["lavender", "White dress and straw hat in a lavender field", "wide"],
  ["chair", "Wide-leg jeans and a brown jacket in the studio", "tall"],
  ["breeze", "White dress moving in the wind on a grassy hill", "wide"],
  ["studioblue", "White ribbed top and pale blue jeans", "tall"],
  ["meadow", "Buttoned white dress in long green grass", "wide"],
];

export function Moodboard() {
  return (
    <section className="moodboard">
      <div className="wrap section-heading">
        <h2>From the <i>summer album</i></h2>
        <Link className="underline-link" href="/lookbook">Open the lookbook <ArrowRight size={17} /></Link>
      </div>
      <div className="strip">
        <div>
          {frames.map(([photo, alt, shape]) => (
            <div className={"frame " + shape} key={photo}>
              <Image src={"/edit/" + photo + ".webp"} alt={alt} fill sizes="(max-width:680px) 70vw, 36vw" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
