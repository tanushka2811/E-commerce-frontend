"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Menu, ShoppingBag, Search } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
  SheetClose,
} from "./ui/sheet";
import { useGetStoreQuery } from "../lib/api";
export function Header({ demo = false }: { demo?: boolean } = {}) {
  const { data, isError, refetch } = useGetStoreQuery(undefined, {
    skip: demo,
  });
  const [bag, setBag] = useState(false);
  const links = [
    ["#edit", "Summer Edit"],
    ["#story", "Our story"],
  ];
  return (
    <>
      <div className="announcement">
        {demo
          ? "Client preview \u00b7 Sample catalogue"
          : "FORM / 01   \u2014   The Summer Collection"}
      </div>
      <header id="top">
        <Sheet>
          <SheetTrigger aria-label="Open menu" className="mobile">
            <Menu size={21} />
          </SheetTrigger>
          <SheetContent side="left" className="p-7">
            <SheetTitle>Explore</SheetTitle>
            <SheetDescription>Collection 01</SheetDescription>
            {links.map(([href, label]) => (
              <SheetClose asChild key={href}>
                <Link href={href}>{label}</Link>
              </SheetClose>
            ))}
          </SheetContent>
        </Sheet>
        <Link
          href={demo ? "/demo" : "/"}
          className="logo"
          aria-label="Store home"
        >
          {data?.name ?? "FORM / 01"}
        </Link>
        <nav>
          {links.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="tools">
          <Link
            href="#search"
            aria-label="Search"
            onClick={() =>
              setTimeout(() => document.getElementById("search")?.focus(), 50)
            }
          >
            <Search size={20} />
          </Link>
          <Sheet open={bag} onOpenChange={setBag}>
            <SheetTrigger aria-label="Open bag, 0 items">
              <ShoppingBag size={20} /> 0
            </SheetTrigger>
            <SheetContent className="p-7">
              <SheetTitle>Your bag (0)</SheetTitle>
              <SheetDescription>Your bag is empty.</SheetDescription>
              <SheetClose asChild>
                <Link href="#edit">Explore the collection →</Link>
              </SheetClose>
            </SheetContent>
          </Sheet>
        </div>
      </header>
      {isError && (
        <div role="alert" className="notice">
          Store details unavailable.{" "}
          <button onClick={() => refetch()}>Retry store</button>
        </div>
      )}
    </>
  );
}
export function Footer({ demo = false }: { demo?: boolean } = {}) {
  const { data } = useGetStoreQuery(undefined, { skip: demo });
  return (
    <footer>
      <span>&copy; FORM / 01</span>
      {!demo && process.env.NODE_ENV === "development" && (
        <Link href="/demo">Client preview</Link>
      )}
      <a href="#top">{data?.name ?? "FORM / 01"} ↑</a>
      {!demo && process.env.NODE_ENV === "development" && (
        <>
          <Link href="/design">Design</Link>
          <Link href="/dev/catalogue">Development catalogue</Link>
        </>
      )}
    </footer>
  );
}
