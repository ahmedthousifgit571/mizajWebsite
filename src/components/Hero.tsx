"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HERO_SHADES } from "@/lib/products";
import { useStore } from "@/lib/store";

const HeroScene = dynamic(() => import("@/three/HeroScene"), { ssr: false });

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const intro = useRef(0);
  const [shade, setShade] = useState(0);
  const loaded = useStore((s) => s.loaded);

  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (s) => {
        progress.current = s.progress;
        const r = root.current!;
        gsap.set(r.querySelector("h1"), { opacity: 1 - s.progress * 2.2, y: -s.progress * 120 });
        gsap.set(r.querySelector(".shades"), { opacity: 1 - s.progress * 2.5 });
        gsap.set(r.querySelector(".giant"), { scale: 1 + s.progress * 0.25, opacity: 1 - s.progress });
        gsap.set(r.querySelector(".side"), { opacity: Math.max(0, (s.progress - 0.45) * 3) });
      },
    });
    return () => st.kill();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const r = root.current!;
    const tl = gsap.timeline();
    tl.to(intro, { current: 1, duration: 2.4, ease: "expo.out" }, 0)
      .fromTo(r.querySelectorAll("h1 .ln > span"), { yPercent: 110 }, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.09 }, 0.15)
      .fromTo(r.querySelectorAll(".shades, .marks"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.6)
      .fromTo(r.querySelector(".giant"), { opacity: 0, letterSpacing: "0.1em" }, { opacity: 1, letterSpacing: "-0.05em", duration: 2, ease: "expo.out" }, 0);
    return () => {
      tl.kill();
    };
  }, [loaded]);

  return (
    <section className="hero" id="top" ref={root} aria-label="Mizaj">
      <div className="stick">
        <div className="giant" aria-hidden="true">
          MIZAJ
        </div>
        <HeroScene color={HERO_SHADES[shade].color} progress={progress} intro={intro} />
        <h1>
          <span className="ln">
            <span>Tailored for</span>
          </span>
          <span className="ln">
            <span>the moments</span>
          </span>
          <span className="ln">
            <span>
              that <em className="s">matter.</em>
            </span>
          </span>
        </h1>
        <div className="side">
          <strong>Cut for one</strong>
          Every Mizaj suit starts with your measurements, not a size label. Lapel, lining and buttons are chosen with your tailor.
        </div>
        <div className="shades" role="group" aria-label="Try a cloth colour">
          <span className="lbl">Try the cloth</span>
          <span className="name">{HERO_SHADES[shade].name}</span>
          <div className="row">
            {HERO_SHADES.map((s, i) => (
              <button key={s.name} className="sw" aria-pressed={i === shade} aria-label={s.name} onClick={() => setShade(i)} data-cursor={s.name}>
                <i style={{ background: s.color }} />
              </button>
            ))}
          </div>
        </div>
        <div className="marks" aria-hidden="true">
          <span>+</span>
          <span>+</span>
          <span>Scroll to explore</span>
          <span>+</span>
          <span>+</span>
        </div>
      </div>
    </section>
  );
}
