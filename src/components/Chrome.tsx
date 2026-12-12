"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useStore } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

/** Lenis smooth scrolling wired into GSAP's ticker and ScrollTrigger */
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const dbg = new URLSearchParams(location.search).get("y");
    if (dbg) setTimeout(() => lenis?.scrollTo(Number(dbg) * innerHeight, { immediate: true, force: true }), 600);
    const tick = (t: number) => lenis?.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);
  return null;
}

/** A blend-mode cursor that grows into a labelled disc over interactive things */
export function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLElement>(null);
  useEffect(() => {
    const c = el.current!;
    const xTo = gsap.quickTo(c, "x", { duration: 0.35, ease: "power3" });
    const yTo = gsap.quickTo(c, "y", { duration: 0.35, ease: "power3" });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor]");
      c.classList.toggle("big", !!t);
      if (label.current) label.current.textContent = t?.dataset.cursor ?? "";
    };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, []);
  return (
    <div className="cursor" ref={el} aria-hidden="true">
      <i ref={label} />
    </div>
  );
}

export function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = root.current!;
    const num = r.querySelector(".num")!;
    const bar = r.querySelector(".bar b")!;
    const o = { v: 0 };
    if (location.search.includes("skip")) {
      gsap.set(r, { display: "none" });
      useStore.getState().setLoaded();
      onDone();
      return;
    }
    getLenis()?.stop();
    const tl = gsap.timeline();
    tl.to(o, {
      v: 100,
      duration: 2.2,
      ease: "power2.inOut",
      onUpdate: () => {
        num.textContent = String(Math.round(o.v)).padStart(3, "0");
        gsap.set(bar, { scaleX: o.v / 100 });
      },
    })
      .to(r.querySelectorAll(".num, .bar, .tag"), { yPercent: -30, opacity: 0, duration: 0.5, ease: "power2.in" })
      .to(r, { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "expo.inOut" }, "-=0.1")
      .add(() => {
        getLenis()?.start();
        useStore.getState().setLoaded();
        onDone();
      }, "-=0.7")
      .set(r, { display: "none" });
    return () => {
      tl.kill();
    };
  }, [onDone]);
  return (
    <div className="loader" ref={root} style={{ clipPath: "inset(0 0 0% 0)" }} aria-hidden="true">
      <div className="bar">
        <b />
      </div>
      <div className="num">000</div>
      <div className="tag">
        Mizaj
        <br />
        Customised attire for weddings and celebrations
      </div>
    </div>
  );
}

export function Header() {
  const items = useStore((s) => s.items.length);
  const setDrawer = useStore((s) => s.setDrawer);
  return (
    <>
    <a href="#top" className="brand" aria-label="Mizaj home">
      MIZAJ
    </a>
    <header className="hdr">
      <nav aria-label="Main">
        <a className="pill hide-sm" href="#rail" data-cursor="View">
          The Rail
        </a>
        <a className="pill hide-sm" href="#fabrics" data-cursor="View">
          Fabrics
        </a>
        <button className="pill" onClick={() => setDrawer(true)} data-cursor="Open">
          Fitting list <span className="n">{items}</span>
        </button>
        <button className="pill blue hide-sm" onClick={() => setDrawer(true)} data-cursor="Book">
          Book a fitting
        </button>
      </nav>
    </header>
    </>
  );
}
