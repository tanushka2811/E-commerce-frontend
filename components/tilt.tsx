"use client";
import React, { useEffect, useRef } from "react";
export function Tilt({ children }: { children: React.ReactNode }) {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = container.current!;
    const plane = node.querySelector<HTMLElement>(".plane")!;
    const media = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    let frame = 0;
    function reset() {
      cancelAnimationFrame(frame);
      plane.style.removeProperty("transform");
      plane.style.removeProperty("--light");
    }
    function move(e: PointerEvent) {
      if (!media.matches || e.pointerType === "touch") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = node.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width,
          y = (e.clientY - r.top) / r.height;
        plane.style.transform =
          "rotateX(" +
          (0.5 - y) * 10 +
          "deg) rotateY(" +
          (x - 0.5) * 12 +
          "deg) translateZ(9px)";
        plane.style.setProperty("--light", x * 100 + "% " + y * 100 + "%");
      });
    }
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", reset);
    media.addEventListener("change", reset);
    return () => {
      reset();
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", reset);
      media.removeEventListener("change", reset);
    };
  }, []);
  return (
    <div ref={container} className="tilt">
      <div className="plane">{children}</div>
    </div>
  );
}
