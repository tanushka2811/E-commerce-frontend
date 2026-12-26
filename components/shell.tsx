"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUp, ArrowRight, ChevronDown, Heart, Menu, ShoppingBag, Search, Minus, Plus, Trash2 } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import {
  Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription, SheetClose,
} from "./ui/sheet";
import { useGetStoreQuery } from "../lib/api";
import { departments, departmentLink, departmentPhoto } from "../lib/styles";
import { useShopping } from "./shopping";
import { ProductCard, Price, productImage, productLink } from "./product";

const categories = [["/shop", "Shop all"], ...departments.map((name) => [departmentLink(name), name])];
function storeLinks(demo: boolean) {
  return demo
    ? [["/demo#edit", "Summer Edit"], ["#lookbook", "Lookbook"], ["#story", "Our story"]]
    : [["/#edit", "New Arrivals"], ["/lookbook", "Lookbook"], ["/our-story", "Our Story"]];
}

function BagLines({ demo = false }: { demo?: boolean }) {
  const { lines, change, open } = useShopping();
  return lines.map((line) => {
    const src = productImage(line.item.slug, line.sampleImage);
    const adjust = (by: number) => change(line, line.option, by);
    return (
      <div className="bag-line" key={line.option.id}>
        {src && <Image src={src} alt="" width={84} height={112} />}
        <div>
          <strong>{demo ? line.item.name :
            <Link href={productLink(line.item.slug, line.sampleImage)} onClick={() => open("")}>{line.item.name}</Link>}
          </strong>
          <p>{line.option.colour} / {line.option.size}</p>
          <Price paise={line.quantity * line.option.pricePaise} />
          <div className="quantity">
            <button aria-label="Decrease quantity" onClick={() => adjust(-1)}><Minus size={15} /></button>
            {line.quantity}
            <button aria-label="Increase quantity" onClick={() => adjust(1)}><Plus size={15} /></button>
            <button aria-label={"Remove " + line.item.name} onClick={() => adjust(-line.quantity)}><Trash2 size={16} /></button>
          </div>
        </div>
      </div>
    );
  });
}

function Subtotal() {
  const { lines } = useShopping();
  return (
    <strong className="line">
      Subtotal <Price paise={lines.reduce((sum, l) => sum + l.quantity * l.option.pricePaise, 0)} />
    </strong>
  );
}

function SavedStyles() {
  const { saved } = useShopping();
  return saved.map((style) => <ProductCard key={style.item.id} {...style} />);
}

export function ShoppingPage({ saved = false }: { saved?: boolean }) {
  const shop = useShopping();
  const count = saved ? shop.saved.length : shop.lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <main className="wrap page">
      <p className="eyebrow">Saved on this device</p>
      <h1>{saved ? "Wishlist" : "Shopping Bag"} <sup>({count})</sup></h1>
      {!count ? (
        <div className="empty-state">
          {saved ? <Heart size={34} /> : <ShoppingBag size={34} />}
          <h2>{saved ? "No saved styles yet" : "Your bag is empty"}</h2>
          <p>{saved ? "Tap the heart on a style to save it here." : "Choose a style and size to start your bag."}</p>
          <Link className="shop-link" href="/shop">Explore the collection <ArrowRight size={17} /></Link>
        </div>
      ) : saved ? (
        <div className="gridlooks"><SavedStyles /></div>
      ) : (
        <div className="bag-layout">
          <div><BagLines /></div>
          <aside>
            <h2>Order summary</h2>
            <Subtotal />
            <p>Checkout is unavailable during the preview. Items in your bag are not reserved.</p>
            <Link className="shop-link" href="/shop">Continue shopping <ArrowRight size={17} /></Link>
          </aside>
        </div>
      )}
    </main>
  );
}

function ShoppingDrawer({ saved = false, demo }: { saved?: boolean; demo: boolean }) {
  const shop = useShopping();
  const name = saved ? "Saved styles" : "Your bag";
  const count = saved ? shop.saved.length : shop.lines.reduce((sum, l) => sum + l.quantity, 0);
  return (
    <Sheet open={shop.panel === name} onOpenChange={(v) => shop.open(v ? name : "")}>
      <SheetTrigger aria-label={saved ? "Saved styles" : "Open bag, " + count + " items"}>
        {saved ? <Heart fill={count ? "currentColor" : "none"} /> : (
          <><ShoppingBag /><span key={count} className="bag-count">({count})</span></>
        )}
      </SheetTrigger>
      <SheetContent className="drawer p-6">
        <SheetTitle>{name} ({count})</SheetTitle>
        <SheetDescription>
          {!count ? (saved ? "Tap a heart to save a style." : "Your bag is empty.")
            : saved ? "Choose a size to add a style to your bag." : "Saved on this device. Checkout is unavailable."}
        </SheetDescription>
        {!demo && (
          <SheetClose asChild>
            <Link className="underline-link" href={saved ? "/wishlist" : "/bag"}>
              {saved ? "View wishlist" : "View full bag"} <ArrowRight size={16} />
            </Link>
          </SheetClose>
        )}
        {saved ? <SavedStyles /> : <BagLines demo={demo} />}
        {!saved && count > 0 && <Subtotal />}
        <SheetClose asChild>
          <Link className="shop-link" href={demo ? "/demo#edit" : "/shop"}>Continue shopping &rarr;</Link>
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
}

export function Header({ demo = false }: { demo?: boolean } = {}) {
  const { data } = useGetStoreQuery(undefined, { skip: demo });
  const search = demo ? "#search" : "/search";
  return (
    <>
      <div id="store-start" />
      <header id="top">
        <Sheet>
          <SheetTrigger aria-label="Open menu" className="mobile"><Menu size={21} /></SheetTrigger>
          <SheetContent side="left" className="drawer menu-panel p-7">
            <SheetTitle>{data?.name ?? "FORM / 01"}</SheetTitle>
            <SheetDescription>Summer Edit</SheetDescription>
            {[...(demo ? [] : categories), ...storeLinks(demo)].map(([href, label]) => (
              <SheetClose asChild key={href}>
                <Link className="menu-link" href={href}>{label} &nearr;</Link>
              </SheetClose>
            ))}
            <SheetClose asChild><Link href={search}>Search the collection</Link></SheetClose>
            <Image src="/edit/rail.webp" width={340} height={230} alt="Summer collection on hangers" />
          </SheetContent>
        </Sheet>
        <Link href={demo ? "/demo" : "/"} className="logo" aria-label="Store home">
          {!data || data.name === "FORM / 01" ? <>FORM<span>/</span>01</> : data.name}
        </Link>
        <nav aria-label="Main">
          {!demo && (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger className="shop-nav">Shop <ChevronDown size={14} /></DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content className="shop-menu" align="start" sideOffset={10}>
                  {categories.map(([href, label]) => (
                    <DropdownMenu.Item key={href} asChild>
                      <Link href={href}>
                        <span><Image src={departmentPhoto(label)} alt="" fill sizes="180px" /></span>
                        {label}
                      </Link>
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          )}
          {storeLinks(demo).map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <div className="tools">
          <Link href={search} aria-label="Search"><Search /></Link>
          <ShoppingDrawer demo={demo} saved />
          <ShoppingDrawer demo={demo} />
        </div>
      </header>
    </>
  );
}

export function Footer({ demo = false }: { demo?: boolean } = {}) {
  const { data, isError, refetch } = useGetStoreQuery(undefined, { skip: demo });
  const { open } = useShopping();
  const brand = data?.name ?? "FORM / 01";
  return (
    <footer className="store-footer">
      <div className="footer-main">
        <div>
          <Link className="footer-brand" href={demo ? "/demo" : "/"}>{brand}</Link>
          <p>Everyday pieces for slow summer days.</p>
          {isError && <button className="underline-link" onClick={() => refetch()}>Retry store</button>}
        </div>
        <nav aria-label="Footer">
          <strong>Collections</strong>
          {!demo && <Link href="/shop">Shop all</Link>}
          {storeLinks(demo).map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <nav aria-label="Shopping">
          <strong>Shopping</strong>
          <Link href={demo ? "#search" : "/search"}>Search</Link>
          {demo ? <>
            <button onClick={() => open("Saved styles")}>Saved styles</button>
            <button onClick={() => open("Your bag")}>Shopping bag</button>
          </> : <>
            <Link href="/wishlist">Wishlist</Link>
            <Link href="/bag">Shopping bag</Link>
          </>}
        </nav>
      </div>
      <div className="footer-base">
        <span>&copy; {brand}</span>
        <span>India &nbsp; / &nbsp; INR &#8377;</span>
        <a href="#store-start">Back to top <ArrowUp size={16} aria-hidden /></a>
      </div>
    </footer>
  );
}
