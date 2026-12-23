"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Plus } from "lucide-react";
import { includeStyles, styles } from "../lib/styles";
import { useEffect, useRef, useState } from "react";

import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "./ui/sheet";
import { useGetProductsQuery } from "../lib/api";
import { ProductCard } from "./product";
import { useShopping } from "./shopping";

function Outfit() {
  const { panel, open } = useShopping();
  const visible = panel === "Outfit";
  const { data, isError, refetch } = useGetProductsQuery({}, { skip: !visible });
  const pieces = isError && includeStyles
    ? styles.filter(({ item }) => ["tee", "jeans"].includes(item.id))
    : data?.items.filter((item) =>
        ["everyday-tee", "straight-jean"].includes(item.slug),
      ).map((item) => ({ item }));
  return (
    <Sheet open={visible} onOpenChange={(v) => open(v ? "Outfit" : "")}>
      <SheetTrigger className="shop-spot">
        <Plus size={19} />
        Shop the look
      </SheetTrigger>
      <SheetContent className="drawer p-6">
        <SheetTitle>Shop the look</SheetTitle>
        <SheetDescription>
          {(isError && !includeStyles) || pieces?.length === 0
            ? "These pieces are currently unavailable."
            : isError ? "Preview styles. Live inventory is offline." : "Cotton and denim for summer."}
        </SheetDescription>
        {!data && !isError && <p role="status">Loading styles...</p>}
        {isError && <button onClick={() => refetch()}>Retry products</button>}
        {pieces?.map((style) => (
          <ProductCard key={style.item.id} {...style} />
        ))}
      </SheetContent>
    </Sheet>
  );
}

const slides = [
  {
    image: "summer",
    alt: "Cotton tee and blue jeans in late afternoon sunlight",
    lead: "Summer",
    accent: "Edit",
    label: "Spring / Summer 2026",
    description: "Light layers, soft cotton and sun-washed denim.",
    action: "Shop the edit",
    href: "/shop",
  },
  {
    image: "denim",
    alt: "A close look at indigo denim and contrasting seams",
    lead: "True",
    accent: "Blue",
    label: "The denim study",
    description: "Straight cuts and faded indigo, from jacket to jean.",
    action: "Explore denim",
    href: "/shop?category=denim",
  },
  {
    image: "studio",
    alt: "A rail of cotton and linen pieces in natural tones",
    lead: "Our",
    accent: "Story",
    label: "Inside the studio",
    description: "How a favourite tee became a summer wardrobe.",
    action: "Read our story",
    href: "/our-story",
  },
];
export function Campaign({ demo = false }: { demo?: boolean }) {
  const [index, setIndex] = useState(0);
  const frame = useRef<HTMLElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const slide = slides[index];
  function step(by: number) {
    setIndex((i) => (i + by + slides.length) % slides.length);
  }
  useEffect(() => {
    const el = frame.current!;
    const media = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let cleanup: () => void = () => {};
    let disposed = false;
    function run() {
      cleanup();
      if (!media.matches) return;
      void import("gsap").then(({ gsap }) => {
        if (disposed || !media.matches) return;
        const photo = el.querySelector(".film");
        const ctx = gsap.context(() => {
          gsap.from(".film img", {
            scale: 1.065,
            duration: 1.35,
            ease: "power2.out",
          });
          gsap.from(".copy h1", {
            rotationX: -40,
            y: 24,
            opacity: 0,
            transformOrigin: "bottom center",
            duration: 0.83,
            stagger: 0.09,
            ease: "power3.out",
          });
          const follow = gsap.quickTo(photo, "y", {
            duration: 0.46,
            ease: "power2.out",
          });
          const scroll = () => {
            const r = el.getBoundingClientRect();
            if (r.bottom > 0 && r.top < innerHeight)
              follow(Math.min(r.height * 0.14, Math.max(0, -r.top * 0.16)));
          };
          scroll();
          window.addEventListener("scroll", scroll, { passive: true });
          return () => window.removeEventListener("scroll", scroll);
        }, el);
        cleanup = () => ctx.revert();
      });
    }
    run();
    media.addEventListener("change", run);
    return () => {
      disposed = true;
      cleanup();
      media.removeEventListener("change", run);
    };
  }, [index]);
  return (
    <section
      className={"hero campaign scene" + index}
      ref={frame}
      aria-label="Campaign highlights"
      aria-roledescription="carousel"
      onTouchStart={(e) => {
        start.current =
          e.touches.length === 1
            ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
            : null;
      }}
      onTouchEnd={(e) => {
        if (start.current !== null) {
          const dx = e.changedTouches[0].clientX - start.current.x;
          const dy = e.changedTouches[0].clientY - start.current.y;
          if (Math.abs(dx) > Math.max(68, Math.abs(dy) * 1.5))
            step(dx < 0 ? 1 : -1);
        }
        start.current = null;
      }}
    >
      <div className="film" key={slide.image}>
        <Image
          src={"/edit/" + slide.image + ".webp"}
          fill
          sizes="(max-width: 680px) 130svh, (max-width: 960px) 125vw, 100vw"
          preload={index === 0}
          alt={slide.alt}
        />
      </div>
      <div className="copy" aria-live="polite">
        <p className="eyebrow">
          <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
            {Array.from({ length: 24 }, (_, i) => (
              <path key={i} d={i % 2 ? "M16 4v6" : "M16 0v10"} stroke="currentColor" transform={`rotate(${i * 15} 16 16)`} />
            ))}
          </svg>
          {slide.label}
        </p>
        <h1>
          {slide.lead} <i>{slide.accent}</i>
        </h1>
        <p className="campaign-description">{slide.description}</p>
        <div className="campaign-links">
          <Link className="cta" href={demo ? (index === 2 ? "#story" : "#edit") : slide.href}>
            {demo && index === 1 ? "Shop the edit" : slide.action}
            <ArrowRight size={19} strokeWidth={1.5} />
          </Link>
          <Link className="underline-link" href={demo ? "#lookbook" : "/lookbook"}>View lookbook</Link>
        </div>
      </div>
      {index === 0 && !demo && <Outfit />}
      <div className="reel">
        <div className="arrows">
          <button aria-label="Previous campaign" onClick={() => step(-1)}>
            <ArrowLeft />
          </button>
          <button aria-label="Next campaign" onClick={() => step(1)}>
            <ArrowRight />
          </button>
        </div>
        <div className="progress-rail">
          0{index + 1}
          <div>{slides.map((s, i) => (
            <button key={s.label} onClick={() => setIndex(i)}
              aria-label={s.label} aria-current={i === index ? "true" : undefined} />
          ))}</div>
          0{slides.length}
        </div>
      </div>
    </section>
  );
}
