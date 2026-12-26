"use client";
import { useState } from "react";
import { ProductCard } from "../../components/product";
import Image from "next/image";
import { ArrowDownRight } from "lucide-react";
import { styles } from "../../lib/styles";
const groups = ["All", ...new Set(styles.map((row) => row.category))];
export function DemoEdit() {
  const [group, filter] = useState("All");
  const [q, search] = useState("");
  return (
    <section className="edit selection sample" id="edit">
      <p className="eyebrow">The collection</p>
      <h2>
        Summer <i>Edit</i>
      </h2>
      <div className="switches">
        <div>
          {groups.map((g) => (
            <button
              key={g}
              aria-pressed={group === g}
              onClick={() => filter(g)}
            >
              {g}
            </button>
          ))}
        </div>
        <input
          type="search"
          id="search"
          aria-label="Search the collection"
          placeholder="Search the edit"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <div className="gridlooks">
        {styles
          .filter(
            ({ category, item }) =>
              (group === "All" || category === group) &&
              [item.name, item.fabric, item.variants[0].colour, category]
                .join(" ")
                .toLowerCase()
                .includes(q.trim().toLowerCase()),
          )
          .map((style) => (
            <ProductCard key={style.item.id} {...style} />
          ))}
      </div>
      <div className="noresults">
        No styles match.{" "}
        <button
          onClick={() => {
            filter("All");
            search("");
          }}
        >
          Show all
        </button>
      </div>
      <div className="postcard" id="lookbook">
        <Image
          src="/edit/field.webp"
          alt="A pale blue dress in a golden wheat field"
          fill
          sizes="92vw"
        />
        <div>
          <p className="eyebrow">A seaside capsule</p>
          <h2>
            Out of <i>office.</i>
          </h2>
          <a
            href="#edit"
            onClick={() => {
              filter("Dresses");
              search("");
            }}
          >
            Explore dresses <ArrowDownRight size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}
