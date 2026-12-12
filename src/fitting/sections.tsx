"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LOOKS } from "@/lib/looks";
import { useStore } from "@/lib/store";
import { getLenis } from "@/components/Chrome";
import { ENQUIRY, NAV, WHATSAPP } from "@/site/content";
import { Logo } from "@/site/Logo";

gsap.registerPlugin(ScrollTrigger);

export const tryOn = (i: number) => {
  const l = getLenis();
  if (l) l.scrollTo("#rail", { duration: 1.4 });
  else document.getElementById("rail")?.scrollIntoView({ behavior: "smooth" });
  setTimeout(() => dispatchEvent(new CustomEvent("mizaj:try", { detail: i })), 500);
};

/* ---------------- Loader: the curtains of the fitting room open ---------------- */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = root.current!;
    const done = () => useStore.getState().setLoaded();
    if (location.search.includes("skip")) {
      gsap.set(r, { display: "none" });
      done();
      return;
    }
    getLenis()?.stop();
    const o = { v: 0 };
    const num = r.querySelector(".ld-num")!;
    // wait for the first look to be in the browser cache
    // wait for the garments on the rail to be in the browser cache
    const ready = Promise.all(
      LOOKS.map(
        (l) =>
          new Promise<void>((res) => {
            const img = new Image();
            img.onload = img.onerror = () => res();
            img.src = `looks/garments/${l.id}.webp`;
          }),
      ),
    ).then(() => undefined);
    const tl: gsap.core.Timeline = gsap.timeline({ paused: true });
    tl.fromTo(r.querySelectorAll(".ld-word .ch"), { yPercent: 120 }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.06 }, 0)
      .to(o, { v: 100, duration: 1.8, ease: "power2.inOut", onUpdate: () => (num.textContent = String(Math.round(o.v)).padStart(3, "0")) }, 0)
      .add(() => {
        if (!isReady) tl.pause();
      }, 1.9)
      .to(r.querySelectorAll(".ld-word .ch, .ld-num, .ld-tag"), { yPercent: -120, opacity: 0, duration: 0.6, ease: "power3.in", stagger: 0.02 })
      .to(r.querySelector(".cl"), { xPercent: -100, duration: 1.4, ease: "expo.inOut" }, "-=0.1")
      .to(r.querySelector(".cr"), { xPercent: 100, duration: 1.4, ease: "expo.inOut" }, "<")
      .add(() => {
        getLenis()?.start();
        done();
      }, "-=1.0")
      .set(r, { display: "none" });
    // if the first image is slow, the curtain stays closed until it lands
    let isReady = false;
    ready.then(() => {
      isReady = true;
      if (tl.paused()) tl.resume();
    });
    tl.play();
    return () => {
      tl.kill();
    };
  }, []);
  return (
    <div className="ld" ref={root} aria-hidden="true">
      <div className="cl" />
      <div className="cr" />
      <div className="ld-word">
        {[..."MIZAJ"].map((c, i) => (
          <span className="ch" key={i}>
            {c}
          </span>
        ))}
      </div>
      <div className="ld-num">000</div>
      <div className="ld-tag">Customised attire for weddings and celebrations</div>
    </div>
  );
}

/* ---------------- Header ---------------- */
export function Header() {
  const items = useStore((s) => s.items.length);
  const setDrawer = useStore((s) => s.setDrawer);
  const [solid, setSolid] = useState(false);
  const [top, setTop] = useState(true);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    // over the rail the header blends into the photo; past it, it gets its own bar so it never sits on top of section titles
    const on = () => {
      setSolid(scrollY > innerHeight * 0.55);
      // on the first screen the big logo lock-up stands in for the header logo
      setTop(scrollY < innerHeight * 0.3);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    const l = getLenis();
    if (menu) l?.stop();
    else l?.start();
    document.documentElement.classList.toggle("menu-open", menu);
    const k = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [menu]);
  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMenu(false);
    const l = getLenis();
    if (l) {
      l.start();
      l.scrollTo(href, { duration: 1.4 });
    } else document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <>
      <header className={`hd ${solid ? "solid" : ""} ${top && !menu ? "top" : ""} ${menu ? "is-menu" : ""}`}>
        <a href="#home" className="hd-brand" aria-label="Mizaj, home" onClick={go("#home")}>
          <Logo mark={false} className="hd-logo" />
        </a>
        <nav aria-label="Main" className="hd-links">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} onClick={go(n.href)} data-cursor="View">
              <span className="hl">
                <span>{n.label}</span>
                <span aria-hidden="true">{n.label}</span>
              </span>
            </a>
          ))}
        </nav>
        <div className="hd-right">
          <a className="hd-tel" href={`tel:${ENQUIRY.tel}`} data-cursor="Call" aria-label={`Call ${ENQUIRY.label}`}>
            <svg className="hd-ico" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6.6 3.5h2.6l1.5 4.3-2.1 1.5a12 12 0 0 0 6.1 6.1l1.5-2.1 4.3 1.5v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z" />
            </svg>
            <em>{ENQUIRY.label}</em>
          </a>
          <button onClick={() => setDrawer(true)} data-cursor="Open" className="hd-list" aria-label={`Fitting list, ${items} items`}>
            <span className="hd-bagi">
              <svg className="hd-ico" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 8h14l-1.1 12.1a1 1 0 0 1-1 .9H7.1a1 1 0 0 1-1-.9L5 8Z" />
                <path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" />
              </svg>
              <b className={items ? "on" : ""}>{items}</b>
            </span>
            <em>Fitting list</em>
          </button>
          <button className="hd-burger" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu((m) => !m)}>
            <span>{menu ? "Close" : "Menu"}</span>
            <i aria-hidden="true" />
          </button>
        </div>
      </header>
      <div id="menu" className={`mn ${menu ? "on" : ""}`} aria-hidden={!menu} inert={!menu}>
        <nav aria-label="Menu">
          {NAV.map((n, i) => (
            <a key={n.href} href={n.href} onClick={go(n.href)} style={{ transitionDelay: menu ? `${0.08 + i * 0.04}s` : "0s" }}>
              <small>{String(i + 1).padStart(2, "0")}</small>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="mn-foot">
          <a href={`tel:${ENQUIRY.tel}`}>
            <small>For enquiry</small>
            {ENQUIRY.label}
          </a>
          <a href={`https://wa.me/${WHATSAPP.number}`} target="_blank" rel="noreferrer">
            <small>WhatsApp</small>
            {WHATSAPP.label}
          </a>
        </div>
      </div>
    </>
  );
}
