"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RotateCw } from "lucide-react";
const prints = [
  ["rail", "Natural fabrics on wooden hangers"],
  ["studioblue", "White ribbed top and pale blue jeans"],
  ["chair", "Wide-leg jeans and a brown jacket in the studio"],
];
export function Studio({ home = false }: { home?: boolean }) {
  const [front, set] = useState(0);
  return (
    <section id="story" className="studio">
      <div className="journal">
        <p className="eyebrow">The studio &nbsp; / &nbsp; FORM 01</p>
        <h2>
          One tee.
          <br />
          <i>One pair of jeans.</i>
        </h2>
        <p>
          We started with the pieces we reach for on a slow Sunday. A little
          room through the shoulders, a straight leg and soft cotton against the
          skin.
        </p>
        {home ? <Link href="/our-story">Our story ↗</Link> : <a href="#edit">Return to the edit ↑</a>}
      </div>
      <button
        className="prints"
        onClick={() => set((i) => (i + 1) % prints.length)}
        aria-label="Turn to the next studio photograph"
      >
        {prints.map(([file, alt], i) => (
          <span
            className={"print layer" + ((i - front + 3) % 3)}
            key={file}
            aria-hidden={i !== front}
          >
            <Image
              fill
              sizes="(max-width:680px) 64vw,32vw"
              src={"/edit/" + file + ".webp"}
              alt={alt}
            />
          </span>
        ))}
        <span className="turn">
          <RotateCw size={18} /> 0{front + 1} / 03
        </span>
      </button>
    </section>
  );
}
