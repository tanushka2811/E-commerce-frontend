"use client";
import Image from "next/image";
import {
  ArrowUp,
  Heart,
  Menu,
  ShoppingBag,
  Search,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
  SheetClose,
} from "./ui/sheet";
import { useGetStoreQuery } from "../lib/api";
import { useShopping } from "./shopping";
import { ProductCard, Price, productImage } from "./product";

function storeLinks(demo: boolean) {
  return [
    [demo ? "/demo#edit" : "/#edit", "Shop all"],
    ...(process.env.NEXT_PUBLIC_SAMPLE_STYLES === "false"
      ? []
      : [["#lookbook", "Lookbook"]]),
    ["#story", "Our story"],
  ];
}

function ShoppingDrawer({ saved = false }: { saved?: boolean }) {
  const shop = useShopping();
  const name = saved ? "Saved styles" : "Your bag";
  const count = saved
    ? shop.saved.length
    : shop.lines.reduce((sum, l) => sum + l.quantity, 0);
  return (
    <Sheet
      open={shop.panel === name}
      onOpenChange={(v) => shop.open(v ? name : "")}
    >
      <SheetTrigger
        aria-label={saved ? "Saved styles" : "Open bag, " + count + " items"}
      >
        {saved ? (
          <Heart fill={count ? "currentColor" : "none"} />
        ) : (
          <>
            <ShoppingBag />
            <span key={count} className="bag-count">
              {count}
            </span>
          </>
        )}
      </SheetTrigger>
      <SheetContent className="drawer p-6">
        <SheetTitle>
          {name} ({count})
        </SheetTitle>
        <SheetDescription>
          {!count
            ? saved
              ? "Tap a heart to save a style."
              : "Your bag is empty."
            : saved
              ? "Choose a size to add a style to your bag."
              : "Saved on this device. Checkout is unavailable."}
        </SheetDescription>
        {saved
          ? shop.saved.map((style) => (
              <ProductCard key={style.item.id} {...style} />
            ))
          : shop.lines.map((line) => {
              const src = productImage(line.item.slug, line.sampleImage);
              const adjust = (by: number) => shop.change(line, line.option, by);
              return (
                <div className="bag-line" key={line.option.id}>
                  {src && <Image src={src} alt="" width={84} height={112} />}
                  <div>
                    <strong>{line.item.name}</strong>
                    <p>
                      {line.option.colour} / {line.option.size}
                    </p>
                    <Price paise={line.quantity * line.option.pricePaise} />
                    <div className="quantity">
                      <button
                        aria-label="Decrease quantity"
                        onClick={() => adjust(-1)}
                      >
                        <Minus size={15} />
                      </button>
                      {line.quantity}
                      <button
                        aria-label="Increase quantity"
                        onClick={() => adjust(1)}
                      >
                        <Plus size={15} />
                      </button>
                      <button
                        aria-label={"Remove " + line.item.name}
                        onClick={() => adjust(-line.quantity)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
        {!saved && count > 0 && (
          <strong className="line">
            Subtotal{" "}
            <Price
              paise={shop.lines.reduce(
                (sum, l) => sum + l.quantity * l.option.pricePaise,
                0,
              )}
            />
          </strong>
        )}
        <SheetClose asChild>
          <a className="shop-link" href="#edit">
            Continue shopping &rarr;
          </a>
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
}

export function Header({ demo = false }: { demo?: boolean } = {}) {
  const { data, isError, refetch } = useGetStoreQuery(undefined, {
    skip: demo,
  });
  return (
    <>
      <div className="announcement" id="store-start">
        <a href="#edit">
          Summer Edit &nbsp; / &nbsp; Shop now &nbsp; &rarr;
        </a>
      </div>
      <header id="top">
        <Sheet>
          <SheetTrigger aria-label="Open menu" className="mobile">
            <Menu size={21} />
          </SheetTrigger>
          <SheetContent side="left" className="drawer menu-panel p-7">
            <SheetTitle>{data?.name ?? "FORM / 01"}</SheetTitle>
            <SheetDescription>The summer collection</SheetDescription>
            {storeLinks(demo).map(([href, label]) => (
              <SheetClose asChild key={href}>
                <a className="menu-link" href={href}>
                  {label} &nearr;
                </a>
              </SheetClose>
            ))}
            <SheetClose asChild>
              <a href="#search">Search the collection</a>
            </SheetClose>
            <Image
              src="/edit/rail.webp"
              width={340}
              height={230}
              alt="Summer collection on hangers"
            />
          </SheetContent>
        </Sheet>
        <a href={demo ? "/demo" : "/"} className="logo" aria-label="Store home">
          {data?.name ?? "FORM / 01"}
        </a>
        <nav aria-label="Main">
          {storeLinks(demo).map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <div className="tools">
          <a href="#search" aria-label="Search">
            <Search />
          </a>
          <ShoppingDrawer saved />
          <ShoppingDrawer />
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
  const { open } = useShopping();
  const brand = data?.name ?? "FORM / 01";
  return (
    <footer className="store-footer">
      <div className="footer-main">
        <div>
          <a className="footer-brand" href="#store-start">
            {brand}
          </a>
          <p>Everyday pieces for slow summer days.</p>
        </div>
        <nav aria-label="Footer">
          <strong>Collections</strong>
          {storeLinks(demo).map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <nav aria-label="Shopping">
          <strong>Shopping</strong>
          <a href="#search">Search</a>
          <button onClick={() => open("Saved styles")}>Saved styles</button>
          <button onClick={() => open("Your bag")}>Shopping bag</button>
        </nav>
      </div>
      <div className="footer-base">
        <span>&copy; {brand}</span>
        <span>India &nbsp; / &nbsp; INR &#8377;</span>
        <a href="#store-start">
          Back to top <ArrowUp size={16} aria-hidden />
        </a>
      </div>
    </footer>
  );
}
