"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Pause, Play, Plus } from "lucide-react";
import { includeStyles, styles } from "../lib/styles";
import { Fragment, useEffect, useRef, useState } from "react";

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
import { slides } from "./campaign-slides";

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

export function Campaign({ demo = false }: { demo?: boolean }) {
  const [index, setIndex] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  // False until mounted, so the timer cannot finish before React is listening.
  const [onScreen, setOnScreen] = useState(false);
  const frame = useRef<HTMLElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const { panel } = useShopping();
  const slide = slides[index];
  const running = playing && !held && onScreen && !panel;
  function go(next: number) {
    if (next === index) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPrevious(still ? null : index);
    setIndex(next);
  }
  function step(by: number) {
    go((index + by + slides.length) % slides.length);
  }
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0.4 },
    );
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const el = frame.current!;
    const media = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let cleanup: () => void = () => {};
    let disposed = false;
    function run() {
      cleanup();
      cleanup = () => {};
      if (!media.matches) return;
      void import("gsap").then(({ gsap }) => {
        if (disposed || !media.matches) return;
        const ctx = gsap.context(() => {
          const follow = gsap.quickTo(".films", "y", {
            duration: 0.46,
            ease: "power2.out",
          });
          const scroll = () => {
            const r = el.getBoundingClientRect();
            if (r.bottom > 0 && r.top < innerHeight)
              follow(Math.min(r.height * 0.2, Math.max(0, -r.top * 0.24)));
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
  }, []);
  return (
    <section
      className={"hero campaign scene" + index}
      ref={frame}
      aria-label="Campaign highlights"
      aria-roledescription="carousel"
      onFocus={(e) => setHeld(e.target.matches(":focus-visible"))}
      onBlur={() => setHeld(false)}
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
      <div className="films">
        {slides.map((s, i) => {
          if (i !== index && i !== previous) return null;
          const current = i === index;
          return (
            <div
              key={s.image}
              className={"film film-" + s.image + (current ? (previous === null ? "" : " arriving") : " leaving")}
              aria-hidden={!current}
              onAnimationEnd={(e) => {
                if (e.animationName === "wipe") setPrevious(null);
              }}
            >
              <Image
                src={"/edit/" + s.image + ".webp"}
                fill
                sizes="(max-width: 680px) 160svh, (max-width: 960px) 125vw, 100vw"
                preload={i === 0}
                alt={current ? s.alt : ""}
              />
            </div>
          );
        })}
      </div>
      <div className="copy" aria-live={running ? "off" : "polite"}>
        <Fragment key={index}>
        <p className="eyebrow">
          <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
            {Array.from({ length: 24 }, (_, i) => (
              <path key={i} d={i % 2 ? "M16 4v6" : "M16 0v10"} stroke="currentColor" transform={`rotate(${i * 15} 16 16)`} />
            ))}
          </svg>
          {slide.label}
        </p>
        <h1>
          <span className="word"><b>{slide.lead}</b></span>{" "}
          <span className="word"><i>{slide.accent}</i></span>
        </h1>
        <p className="campaign-description">{slide.description}</p>
        <div className="campaign-links">
          <Link className="cta" href={demo ? (index === 2 ? "#story" : "#edit") : slide.href}>
            {demo && index === 1 ? "Shop the edit" : slide.action}
            <ArrowRight size={19} strokeWidth={1.5} />
          </Link>
          <Link className="underline-link" href={demo ? "#lookbook" : "/lookbook"}>View lookbook</Link>
        </div>
        </Fragment>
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
        <div className={"progress-rail" + (running ? " running" : "")}>
          0{index + 1}
          <div>{slides.map((s, i) => (
            <button key={s.label} onClick={() => go(i)}
              aria-label={s.label} aria-current={i === index ? "true" : undefined}>
              {/* The fill animation doubles as the autoplay timer. */}
              {i === index && playing && <span onAnimationEnd={() => step(1)} />}
            </button>
          ))}</div>
          0{slides.length}
          <button className="autoplay" aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            onClick={() => setPlaying(!playing)}>
            {playing ? <Pause size={14} /> : <Play size={14} />}
          </button>
        </div>
      </div>
    </section>
  );
}
