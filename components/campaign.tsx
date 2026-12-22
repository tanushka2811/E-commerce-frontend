"use client";
import Image from "next/image";
import { ArrowRight, ArrowLeft, ArrowDownRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const slides = [
  {
    image: "summer",
    alt: "Cotton tee and blue jeans in late afternoon sunlight",
    lead: "Easy days,",
    accent: "well dressed.",
    label: "The summer edit",
    action: "Discover the edit",
  },
  {
    image: "denim",
    alt: "A close look at indigo denim and contrasting seams",
    lead: "True blue,",
    accent: "worn in.",
    label: "The denim study",
    action: "Explore the collection",
  },
  {
    image: "studio",
    alt: "A rail of cotton and linen pieces in natural tones",
    lead: "Fewer pieces,",
    accent: "more ways.",
    label: "Inside the studio",
    action: "Read our story",
  },
];
export function Campaign() {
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
          gsap.from(".copy h1 span", {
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
          sizes="100vw"
          preload={index === 0}
          alt={slide.alt}
        />
      </div>
      <div className="copy" aria-live="polite">
        <p className="eyebrow">
          <span /> {slide.label} &nbsp; / &nbsp; 0{index + 1}
        </p>
        <h1>
          <span>{slide.lead} </span>
          <span>
            <i>{slide.accent}</i>
          </span>
        </h1>
        <a className="cta" href={index === 2 ? "#story" : "#edit"}>
          {slide.action}
          <ArrowDownRight size={19} />
        </a>
      </div>
      <div className="reel">
        <div className="frames">
          {slides.map((s, i) => (
            <button
              key={s.label}
              onClick={() => setIndex(i)}
              aria-label={s.label}
              aria-current={i === index ? "true" : undefined}
            >
              0{i + 1}
            </button>
          ))}
        </div>
        <div className="arrows">
          <button aria-label="Previous campaign" onClick={() => step(-1)}>
            <ArrowLeft />
          </button>
          <button aria-label="Next campaign" onClick={() => step(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
