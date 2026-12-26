import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { departmentLink, includeStyles } from "@/lib/styles";

export const metadata = { title: "The summer lookbook | FORM / 01" };
const stories = [
  ["coast", "Dresses", "By the water", "Let a floral print do the work. Pick up a single colour from the pattern in a flat sandal, then add a woven bag."],
  ["tailor", "Layers", "Off the clock", "Wear a sand blazer open over a white tee. Roll the sleeves once and keep the trousers loose through the ankle."],
  ["indigo", "Denim", "All in blue", "Wear denim head to toe and keep the washes close. A cropped jacket over a high waist stops it feeling heavy."],
  ["stripes", "Tops", "A softer stripe", "Pair a wide stripe with chalk shorts. A half tuck at the waist gives a loose knit a little shape."],
];

export default function LookbookPage() {
  return (
    <main className="wrap page editorial-page">
      <div className="opener">
        <Image src="/edit/lavender.webp" alt="White dress and straw hat in a lavender field" fill preload sizes="100vw" />
        <div>
          <p className="eyebrow">Spring / Summer 2026</p>
          <h1>The <i>Lookbook</i></h1>
        </div>
      </div>
      {stories.map(([photo, category, title, copy], i) => (
        <section className="spread" key={photo}>
          <div><Image src={"/edit/" + photo + ".webp"} fill alt={title} sizes="(max-width:760px) 100vw, 50vw" /></div>
          <div>
            <p className="eyebrow">Look 0{i + 1} &nbsp; / &nbsp; {category}</p>
            <h2>{title}</h2>
            <p>{copy}</p>
            <Link className="underline-link" href={includeStyles ? departmentLink(category) : "/shop"}>
              {includeStyles ? "Shop " + category.toLowerCase() : "Shop the collection"} <ArrowUpRight size={17} />
            </Link>
          </div>
        </section>
      ))}
    </main>
  );
}
