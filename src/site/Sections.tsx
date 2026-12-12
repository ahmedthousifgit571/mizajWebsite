"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { useStore } from "@/lib/store";
import {
  ABOUT,
  BLOGS,
  EMAIL,
  ENQUIRY,
  FABRICS,
  FAQ,
  HEAD_OFFICE,
  NAV,
  OFFICE,
  PROCESS,
  REVIEWS,
  REVIEW_SHORT,
  SOCIALS,
  ROADMAP,
  STATS,
  STORE_LIST,
  STORE_NOTE,
  WHATSAPP,
  WHY,
} from "./content";
import { Logo } from "./Logo";
import { StoreScene, Walker } from "./Stores";
import { ParticleDune } from "./Particles";

gsap.registerPlugin(ScrollTrigger, Flip);

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Fade-and-rise for every [data-rise] inside a section, plus hairlines that draw in */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.batch(ref.current!.querySelectorAll("[data-rise]"), {
        start: "top 88%",
        once: true,
        onEnter: (els) => gsap.fromTo(els, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.07, overwrite: true }),
      });
      ref.current!.querySelectorAll<HTMLElement>("[data-line]").forEach((el) =>
        gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 92%", once: true } }),
      );
    }, ref);
    return () => ctx.revert();
  }, []);
  return ref;
}

/* ---------------- About ---------------- */
/** Splits a heading into words that rise out of a mask; words wrapped in *stars* are set in brand blue. */
function Rise({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => {
        const blue = w.startsWith("*");
        const word = w.replace(/\*/g, "");
        return (
          <span className="rw" key={i}>
            <span className={`rw-in ${blue || w.endsWith("*") ? "blue" : ""}`}>{word}</span>
          </span>
        );
      })}
    </span>
  );
}

export function About() {
  const ref = useRef<HTMLElement>(null);
  const nums = useRef<HTMLElement[]>([]);
  const road = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const r = ref.current!;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      // headings: each word rises out of its own mask
      r.querySelectorAll<HTMLElement>("[data-words]").forEach((h) =>
        gsap.fromTo(h.querySelectorAll(".rw-in"), { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.05, scrollTrigger: { trigger: h, start: "top 85%", once: true } }),
      );
      ScrollTrigger.batch(r.querySelectorAll("[data-rise]"), {
        start: "top 88%",
        once: true,
        onEnter: (els) => gsap.fromTo(els, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.08, overwrite: true }),
      });

      // the story reads itself in: words go from pale to ink as you scroll past them
      r.querySelectorAll<HTMLElement>(".ab-read").forEach((p) =>
        gsap.fromTo(p.querySelectorAll(".w"), { opacity: 0.16 }, { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: p, start: "top 82%", end: "bottom 50%", scrub: true } }),
      );

      // the brand panel: the mark drops in, the wordmark wipes across, and the panel drifts as you pass
      const panel = r.querySelector(".ab-panel")!;
      gsap.timeline({ scrollTrigger: { trigger: panel, start: "top 75%", once: true } })
        .fromTo(panel, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "expo.inOut" })
        .fromTo(panel.querySelector(".ab-mark"), { yPercent: -60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: "bounce.out" }, 0.8)
        .fromTo(panel.querySelector(".ab-word"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.2, ease: "expo.inOut" }, 1.0)
        .fromTo(panel.querySelectorAll(".ab-panel-cap > *"), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.08 }, 1.5);
      gsap.fromTo(panel.querySelector(".ab-panel-in"), { yPercent: 8 }, { yPercent: -8, ease: "none", scrollTrigger: { trigger: panel, start: "top bottom", end: "bottom top", scrub: true } });

      // stats count up, each with a blue rule that fills
      nums.current.forEach((el, i) => {
        const o = { v: 0 };
        gsap.to(o, { v: STATS[i].n, duration: 2.2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true }, onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString("en-IN")) });
      });
      gsap.fromTo(r.querySelectorAll(".ab-stat i"), { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: "expo.inOut", stagger: 0.12, scrollTrigger: { trigger: r.querySelector(".ab-stats"), start: "top 85%", once: true } });

      // CEO: the portrait is uncovered from below and settles as it scrolls
      const ceo = r.querySelector(".ab-ceo")!;
      gsap.fromTo(ceo.querySelector(".ab-ceo-pic"), { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: ceo, start: "top 70%", once: true } });
      gsap.fromTo(ceo.querySelector(".ab-ceo-pic img"), { scale: 1.25, yPercent: 6 }, { scale: 1.02, yPercent: -4, ease: "none", scrollTrigger: { trigger: ceo, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(ceo.querySelector(".ab-sign"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: ceo.querySelector(".ab-sign"), start: "top 90%", once: true } });
    }, r);

    // road map: the section pins and the years slide past as you scroll down (phones too, under their shorter header)
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const top = () => (innerWidth < 900 ? 56 : 90);
      const row = road.current!;
      const wrap = row.parentElement!;
      const dist = () => row.scrollWidth - wrap.clientWidth;
      const walker = wrap.querySelector<HTMLElement>(".ab-walker");
      // the story: he walks into each shop in everyday clothes, and a suited version of him steps out and poses
      const stops = [...row.querySelectorAll<HTMLElement>("li")].map((li) => ({ li, door: li.querySelector<SVGGraphicsElement>(".door"), svg: li.querySelector("svg") }));
      const story = () => {
        if (!walker) return;
        const wr = walker.getBoundingClientRect();
        const wx = wr.left + wr.width / 2;
        let away = false;
        stops.forEach(({ li, door, svg }) => {
          if (!door || !svg) return;
          const dr = door.getBoundingClientRect();
          const d = (wx - (dr.left + dr.width / 2)) / (svg.getBoundingClientRect().width / 320); // in drawing units
          li.classList.toggle("inside", d > -12 && d < 30);
          li.classList.toggle("out", d >= 30);
          if (d > -12 && d < 150) away = true;
        });
        // once every shop has had its customer, no one is left walking
        walker.classList.toggle("away", away || stops.every(({ li }) => li.classList.contains("out")));
      };
      let still = 0;
      const tw = gsap.to(row, {
        x: () => -dist(),
        ease: "none",
        // runs as the (smoothed) street actually moves: he keeps walking across the screen, so he reaches every shop by the end
        onUpdate() {
          if (walker) walker.style.left = `${7 + 86 * this.progress()}%`;
          story();
        },
        scrollTrigger: {
          trigger: r.querySelector(".ab-road"),
          start: () => `top top+=${top()}`,
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          // the little groom walks while the street moves, and turns round when you scroll back
          onUpdate: (self) => {
            if (!walker) return;
            walker.classList.add("walk");
            walker.classList.toggle("back", self.direction < 0);
            clearTimeout(still);
            still = window.setTimeout(() => walker.classList.remove("walk"), 220);
          },
        },
      });
      gsap.fromTo(r.querySelector(".ab-road-fill"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: r.querySelector(".ab-road"), start: () => `top top+=${top()}`, end: () => `+=${dist()}`, scrub: 0.6, invalidateOnRefresh: true } });
      requestAnimationFrame(story);
      return () => {
        clearTimeout(still);
        tw.kill();
      };
    });
    // each little shop builds itself when it comes into view (works for the pinned row and the swipe row)
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("on"), io.unobserve(e.target))),
      { threshold: 0.45 },
    );
    road.current?.querySelectorAll("li").forEach((li) => io.observe(li));
    return () => {
      io.disconnect();
      mm.revert();
      ctx.revert();
    };
  }, []);

  const read = (t: string) =>
    t.split(" ").map((w, i) => (
      <span className="w" key={i}>
        {w}{" "}
      </span>
    ));

  return (
    <section id="about" className="ab" ref={ref}>
      <div className="ab-top">
        <p className="eyebrow" data-rise>
          About us · Since 2010
        </p>
        <h2 data-words>
          <Rise text="Crafting elegance, *defining attitude.*" />
        </h2>
      </div>

      <div className="ab-intro">
        <div className="ab-panel" aria-label="Mizaj">
          <div className="ab-panel-in">
            <Logo only="mark" className="ab-mark" />
            <Logo mark={false} className="ab-word" label="" />
            <div className="ab-panel-cap">
              <span>Est. 2010</span>
              <span>Chennai · India</span>
            </div>
          </div>
        </div>
        <div className="ab-story">
          <p className="ab-lead" data-rise>
            {ABOUT.lead}
          </p>
          <p className="ab-read">{read(ABOUT.intro)}</p>
          {ABOUT.story.map((p) => (
            <p className="ab-read" key={p.slice(0, 20)}>
              {read(p)}
            </p>
          ))}
        </div>
      </div>

      <dl className="ab-stats">
        {STATS.map((s, i) => (
          <div key={s.label} className="ab-stat" data-rise>
            <dd>
              <span
                ref={(el) => {
                  if (el) nums.current[i] = el;
                }}
              >
                0
              </span>
              <sup>{s.suffix}</sup>
            </dd>
            <i aria-hidden="true" />
            <dt>{s.label}</dt>
          </div>
        ))}
      </dl>

      <figure className="ab-ceo">
        <div className="ab-ceo-pic">
          <img src="images/abdulrafi.png" alt={`${ABOUT.ceo.name}, ${ABOUT.ceo.role} of Mizaj`} loading="lazy" />
        </div>
        <div className="ab-ceo-txt">
          <p className="eyebrow" data-rise>
            Message from the CEO
          </p>
          <h3 data-words>
            <Rise text={ABOUT.ceo.title} />
          </h3>
          <blockquote>
            {ABOUT.ceo.quote.map((p) => (
              <p key={p.slice(0, 20)} data-rise>
                {p}
              </p>
            ))}
          </blockquote>
          <figcaption data-rise>
            <b className="ab-sign">{ABOUT.ceo.name}</b>
            <span>{ABOUT.ceo.role}</span>
          </figcaption>
        </div>
      </figure>

      <div className="ab-fac has-pic">
        <div className="ab-fac-txt">
          <p className="eyebrow" data-rise>
            Our factory
          </p>
          <h3 data-words>
            <Rise text="Customised excellence with *unmatched quality.*" />
          </h3>
          <p data-rise>{ABOUT.factory.intro}</p>
          <p data-rise>{ABOUT.factory.body}</p>
        </div>
        <div className="ab-fac-art" data-rise>
          <img src="images/mizajBuilding.webp" alt="The Mizaj building" loading="lazy" />
          <div className="ab-fac-fig">
            <b>18,000</b>
            <span>sq. ft. of workshop</span>
            <b>80+</b>
            <span>skilled tailors</span>
          </div>
        </div>
      </div>

      <div className="ab-road">
        <div className="ab-road-head">
          <p className="eyebrow">Road map</p>
          <h3>
            From one store in Parry&apos;s to <span className="blue">{ROADMAP.length} milestones.</span>
          </h3>
        </div>
        <div className="ab-road-wrap" data-lenis-prevent-horizontal>
          <i className="ab-road-line" aria-hidden="true">
            <i className="ab-road-fill" />
          </i>
          <ol className="ab-road-row" ref={road}>
            {ROADMAP.map((r) => (
              <li key={r.y + r.t}>
                <StoreScene k={r.k} />
                <i aria-hidden="true" />
                <span className="y">{r.y}</span>
                <span className="t">{r.t}</span>
              </li>
            ))}
          </ol>
          <Walker />
        </div>
      </div>
    </section>
  );
}

/* ---------------- Why choose us ---------------- */
/* little line icons for the ten reasons, in the same order as WHY */
const WHY_ICONS = [
  <g key="0"><circle cx="12" cy="9.5" r="6.5" /><path d="M8.6 15 L7 21.5 L12 19.5 L17 21.5 L15.4 15" /><text x="12" y="11.8" textAnchor="middle" fontSize="6.4" fontWeight="800" stroke="none" fill="currentColor">15</text></g>,
  <g key="1"><path d="M10 5.5a2 2 0 1 1 2.6 1.9c-.6.2-.6.9-.6 1.6" /><path d="M12 9 L3 16.5 h18 Z" /><path d="M6 20 h12" strokeDasharray="1.5 1.5" /></g>,
  <g key="2"><circle cx="12" cy="12" r="8.5" /><path d="M8 12.2 l2.8 2.8 L16.4 9" /></g>,
  <g key="3"><path d="M8.5 3 h7 l4.5 4 -3 2.4 V21 H7 V9.4 L4 7 Z" /><path d="M12 3 v7 M10.6 13 h2.8 M10.6 16 h2.8" /></g>,
  <g key="4"><circle cx="9" cy="13.5" r="5.2" /><circle cx="15" cy="13.5" r="5.2" /><path d="M7.6 5.6 L9 3.6 L10.4 5.6 M13.6 5.6 L15 3.6 L16.4 5.6" /></g>,
  <g key="5"><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M4 10 L10 4 M4 16 L16 4 M8 20 L20 8 M14 20 L20 14" /></g>,
  <g key="6"><path d="M4 20 L17 7" /><ellipse cx="18.4" cy="5.6" rx="1.6" ry="2.4" transform="rotate(45 18.4 5.6)" /><path d="M14 15.5 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1 Z M6 5 l.7 1.4 1.4 .7 -1.4 .7 -.7 1.4 -.7 -1.4 -1.4 -.7 1.4 -.7 Z" /></g>,
  <g key="7"><circle cx="9" cy="8.5" r="3.2" /><path d="M3 20.5 c0 -4 2.7 -6.2 6 -6.2 s6 2.2 6 6.2" /><path d="M14.5 3.5 h6.5 v5 h-3 l-2 2 v-2 h-1.5 Z" /></g>,
  <g key="8"><circle cx="6" cy="6.5" r="2.6" /><circle cx="6" cy="17.5" r="2.6" /><path d="M8.2 8 L20 17 M8.2 16 L20 7" /></g>,
  <g key="9"><rect x="3" y="7" width="12.5" height="10" rx="2" /><path d="M15.5 11 l5.5 -3.4 v8.8 l-5.5 -3.4" /><circle cx="9.2" cy="12" r="2" /></g>,
];

/* where each card sits around him at the start: top % of the arena, how far in from the edge (% of the side gutter), and depth */
const WHY_SPOTS: { side: "l" | "r"; y: number; x: number; z: number }[] = [
  { side: "l", y: 1, x: 10, z: 0.7 },
  { side: "l", y: 20, x: 44, z: 1 },
  { side: "l", y: 39, x: 4, z: 0.85 },
  { side: "l", y: 58, x: 38, z: 0.6 },
  { side: "l", y: 77, x: 8, z: 0.95 },
  { side: "r", y: 3, x: 40, z: 0.9 },
  { side: "r", y: 22, x: 6, z: 0.65 },
  { side: "r", y: 41, x: 42, z: 1 },
  { side: "r", y: 60, x: 4, z: 0.75 },
  { side: "r", y: 79, x: 36, z: 0.9 },
];

/* ---------------- Why choose us: a sketch of the groom with the reasons around him; on scroll the reasons sink into him and he comes to life in colour ---------------- */
export function Why() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const r = ref.current!;
    const stage = r.querySelector<HTMLElement>(".wy2-stage")!;
    const arena = r.querySelector<HTMLElement>(".wy2-arena")!;
    const cards = [...r.querySelectorAll<HTMLElement>(".wy2-card")];
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      // the point on his chest every card sinks into
      const to = (el: HTMLElement) => {
        const a = arena.getBoundingClientRect();
        const c = el.getBoundingClientRect();
        return { x: a.left + a.width / 2 - (c.left + c.width / 2), y: a.top + a.height * 0.42 - (c.top + c.height / 2) };
      };
      // outer cards (nearest the screen edge) go first, the ones hugging him last
      const order = [...cards].sort((p, q) => Number(p.dataset.x) - Number(q.dataset.x));
      const tl = gsap.timeline({
        scrollTrigger: { trigger: stage, start: "top top", end: "+=180%", pin: true, scrub: 0.9, invalidateOnRefresh: true },
      });
      tl.to({}, { duration: 0.18 }) // a beat to read the cards
        .to(
          order,
          {
            x: (_i, el) => to(el).x * 0.92,
            y: (_i, el) => to(el).y * 0.92,
            scale: 0.28,
            opacity: 0,
            filter: "blur(8px)",
            ease: "power2.in",
            duration: 0.62,
            stagger: 0.045,
          },
          0.18,
        )
        .to(".wy2-sketch", { opacity: 0, ease: "power1.inOut", duration: 0.5 }, 0.38)
        .fromTo(".wy2-man", { opacity: 0 }, { opacity: 1, ease: "power1.inOut", duration: 0.5 }, 0.38)
        .fromTo(".wy2-fig", { scale: 1.06 }, { scale: 0.94, ease: "none", duration: 1.05 }, 0)
        .fromTo(".wy2-halo", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, ease: "power2.out", duration: 0.5 }, 0.55)
        .to({}, { duration: 0.2 }); // he holds the stage before the next section slides up
      // the cards drift a little with the mouse, the nearer ones more
      const move = (e: PointerEvent) => {
        const s = stage.getBoundingClientRect();
        stage.style.setProperty("--mx", String((e.clientX - s.left) / s.width - 0.5));
        stage.style.setProperty("--my", String((e.clientY - s.top) / s.height - 0.5));
      };
      stage.addEventListener("pointermove", move);
      return () => stage.removeEventListener("pointermove", move);
    });
    // phones: the same scene in miniature. The reasons start spread around him as chips, pop in as the stage arrives,
    // then sink into his chest (outer ones first) while the sketch fills with colour.
    mm.add("(max-width: 899px) and (prefers-reduced-motion: no-preference)", () => {
      const to = (el: HTMLElement) => {
        const a = arena.getBoundingClientRect();
        const c = el.getBoundingClientRect();
        return { x: a.left + a.width / 2 - (c.left + c.width / 2), y: a.top + a.height * 0.36 - (c.top + c.height / 2) };
      };
      const order = [...cards].sort((p, q) => Number(p.dataset.x) - Number(q.dataset.x));
      gsap.fromTo(
        cards.map((c) => c.querySelector(".wy2-in")),
        { opacity: 0, scale: 0.6, y: 14 },
        {
          opacity: 1, scale: 1, y: 0, duration: 0.6, ease: "back.out(1.6)", stagger: 0.05,
          scrollTrigger: { trigger: stage, start: "top 70%", toggleActions: "play none none reverse" },
        },
      );
      const tl = gsap.timeline({
        scrollTrigger: { trigger: stage, start: "top top", end: "+=160%", pin: true, scrub: 0.8, invalidateOnRefresh: true },
      });
      tl.to({}, { duration: 0.2 })
        .to(
          order,
          {
            x: (_i, el) => to(el).x * 0.94,
            y: (_i, el) => to(el).y * 0.94,
            scale: 0.25,
            opacity: 0,
            filter: "blur(6px)",
            ease: "power2.in",
            duration: 0.6,
            stagger: 0.045,
            immediateRender: false,
          },
          0.2,
        )
        .to(".wy2-sketch", { opacity: 0, ease: "power1.inOut", duration: 0.5 }, 0.4)
        .fromTo(".wy2-man", { opacity: 0 }, { opacity: 1, ease: "power1.inOut", duration: 0.5 }, 0.4)
        .fromTo(".wy2-fig", { scale: 1.04 }, { scale: 0.96, ease: "none", duration: 1.05 }, 0)
        .fromTo(".wy2-halo", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, ease: "power2.out", duration: 0.5 }, 0.55)
        .to({}, { duration: 0.2 });
    });
    return () => mm.revert();
  }, []);
  return (
    <section id="why" className="wy2" ref={ref}>
      <div className="wy2-stage">
        <div className="wy2-head">
          <p className="eyebrow">Why choose us</p>
          <h2>
            Mizaj makes the <em>perfect groom.</em>
          </h2>
          <p>From premium fabrics to impeccable tailoring, we craft custom suits that exude elegance, confidence, and timeless style for your big day.</p>
        </div>
        <div className="wy2-arena">
          <div className="wy2-halo" aria-hidden="true" />
          <ul className="wy2-cards">
            {WHY.map((w, i) => {
              const p = WHY_SPOTS[i];
              return (
                <li
                  key={w.t}
                  data-x={p.x}
                  className={`wy2-card wy2-${p.side}`}
                  style={{ ["--x" as string]: p.x / 100, top: `${p.y}%`, ["--z" as string]: p.z } as React.CSSProperties}
                >
                  <div className="wy2-par">
                    <div className="wy2-in" style={{ animationDelay: `${-i * 0.7}s` }}>
                      <span className="wy2-ico">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          {WHY_ICONS[i]}
                        </svg>
                      </span>
                      <span className="wy2-txt">
                        <b>{w.t}</b>
                        <span>{w.d}</span>
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="wy2-fig">
            <img className="wy2-sketch" src="images/whychooseus-sketch.webp" alt="" aria-hidden="true" draggable={false} />
            <img className="wy2-man" src="images/whychooseus.webp" alt="A groom in a blue Mizaj suit with a bow tie" draggable={false} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Customization ---------------- */
export function Customization() {
  const ref = useReveal<HTMLElement>();
  return (
    <section id="customization" className="cu" ref={ref}>
      <div className="cu-head">
        <p className="eyebrow" data-rise>
          Customization
        </p>
        <h2 data-rise>
          One suit <em>at a time.</em>
        </h2>
        <p data-rise>{PROCESS.intro}</p>
      </div>
      <ol className="cu-steps">
        {PROCESS.steps.map((s, i) => (
          <li key={s.t}>
            <i className="hair" data-line />
            <span className="n" data-rise>
              {pad2(i + 1)}
            </span>
            <h3 data-rise>{s.t}</h3>
            <p data-rise>{s.d}</p>
          </li>
        ))}
      </ol>
      <p className="cu-fac" data-rise>
        {PROCESS.facility}
      </p>
      <div className="cu-marquee" aria-hidden="true">
        <div className="row">
          {[0, 1].map((k) => (
            <span key={k}>
              {PROCESS.steps.map((s) => (
                <span key={s.t}>
                  {s.t}
                  <i>✦</i>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Fabrics ---------------- */
// small woven swatches drawn in CSS, one per item
const SWATCH: Record<string, string> = {
  Twill: "repeating-linear-gradient(45deg, var(--a) 0 3px, var(--b) 3px 6px)",
  Plain: "repeating-linear-gradient(0deg, var(--a) 0 2px, transparent 2px 4px), repeating-linear-gradient(90deg, var(--a) 0 2px, var(--b) 2px 4px)",
  Herringbone: "repeating-linear-gradient(45deg, var(--a) 0 3px, var(--b) 3px 6px) 0 0 / 12px 12px, repeating-linear-gradient(-45deg, var(--a) 0 3px, var(--b) 3px 6px) 6px 0 / 12px 12px",
  Satin: "linear-gradient(120deg, var(--b), var(--a) 45%, var(--b) 55%, var(--a))",
  Oxford: "repeating-linear-gradient(0deg, var(--a) 0 1px, var(--b) 1px 3px), repeating-linear-gradient(90deg, rgba(255,255,255,.25) 0 1px, transparent 1px 3px)",
  Chambray: "repeating-linear-gradient(90deg, var(--a) 0 1px, var(--b) 1px 2px)",
  Solids: "var(--a)",
  Stripes: "repeating-linear-gradient(90deg, var(--a) 0 7px, var(--b) 7px 8px)",
  Checks: "repeating-linear-gradient(0deg, transparent 0 8px, var(--b) 8px 10px), repeating-linear-gradient(90deg, var(--a) 0 8px, var(--b) 8px 10px)",
  Houndstooth: "conic-gradient(from 45deg, var(--a) 25%, var(--b) 0 50%, var(--a) 0 75%, var(--b) 0) 0 0 / 10px 10px",
  Jacquard: "radial-gradient(circle at 50% 50%, var(--b) 0 2px, transparent 3px) 0 0 / 10px 10px, var(--a)",
  Dobby: "radial-gradient(var(--b) 1px, transparent 1.5px) 0 0 / 6px 6px, var(--a)",
};
const TONES = [
  ["#1f2747", "#2e3a66"],
  ["#4a4a44", "#5d5d56"],
  ["#6b5a45", "#7d6b55"],
  ["#2c2a33", "#3b3945"],
  ["#55585c", "#696c70"],
  ["#c9bfae", "#d9d1c3"],
];

export function Fabrics() {
  const ref = useReveal<HTMLElement>();
  const [tab, setTab] = useState(0);
  const g = FABRICS.groups[tab];
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.fromTo(grid.current!.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.05, ease: "power3.out" });
  }, [tab]);
  return (
    <section id="fabrics" className="fb" ref={ref}>
      <div className="fb-head">
        <p className="eyebrow" data-rise>
          Fabrics
        </p>
        <h2 data-rise>
          Precision in <em>every weave.</em>
        </h2>
        <p data-rise>{FABRICS.intro}</p>
      </div>
      <div className="fb-tabs" role="tablist" data-rise>
        {FABRICS.groups.map((x, i) => (
          <button key={x.key} role="tab" aria-selected={tab === i} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>
            <span>{pad2(i + 1)}</span>
            {x.key}
          </button>
        ))}
      </div>
      <p className="fb-note">{g.note}</p>
      <div className="fb-grid" ref={grid}>
        {g.items.map((it, i) => {
          const [a, b] = TONES[i % TONES.length];
          return (
            <article key={it.t}>
              {g.key === "Brands" ? (
                <span className="fb-mono" aria-hidden="true">
                  {it.t
                    .split(" ")
                    .map((w) => w[0])
                    .join("")}
                </span>
              ) : (
                <span
                  className="fb-sw"
                  aria-hidden="true"
                  style={{ ["--a" as string]: a, ["--b" as string]: b, background: SWATCH[it.t] ?? `linear-gradient(135deg, ${a}, ${b})` }}
                />
              )}
              <h3>{it.t}</h3>
              <p>{it.d}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ---------------- Stores ---------------- */
/** Where a store card takes you: its Google Maps pin, or a Maps search when mizaj.com gives no pin. The UK has no shop address, so it goes to its own site. */
function storeLink(s: (typeof STORE_LIST)[number]) {
  if (s.map) return { href: s.map, label: "Open in Google Maps" };
  if (s.city === "United Kingdom") return { href: s.url ?? "https://www.mizaj.uk/", label: "Visit mizaj.uk" };
  const q = ["Mizaj", s.address ?? `${s.area}, ${s.city}`].join(" ");
  return { href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`, label: "Open in Google Maps" };
}

export function Stores() {
  const ref = useReveal<HTMLElement>();
  const grid = useRef<HTMLUListElement>(null);
  const flip = useRef<Flip.FlipState | null>(null);
  const cities = ["All", ...Array.from(new Set(STORE_LIST.map((s) => s.city)))];
  const [city, setCity] = useState("All");
  const pick = (c: string) => {
    if (c === city) return;
    flip.current = Flip.getState(grid.current!.querySelectorAll(".sr-card"));
    setCity(c);
  };
  // the cards slide to their new places when the city changes; leavers shrink away, newcomers grow in
  useEffect(() => {
    const st = flip.current;
    if (!st) return;
    flip.current = null;
    Flip.from(st, {
      duration: 0.8,
      ease: "expo.inOut",
      absolute: true,
      stagger: 0.025,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: "expo.out", delay: 0.2, stagger: 0.05 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.4, ease: "power2.in" }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }, [city]);
  // each card opens like a shutter as it scrolls in, the photo settling from a zoom, and the photo drifts inside its frame as you scroll
  useEffect(() => {
    const g = grid.current!;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".sr-card");
      gsap.set(cards, { opacity: 0 });
      ScrollTrigger.batch(cards, {
        start: "top 90%",
        once: true,
        onEnter: (els) => {
          const tl = gsap.timeline();
          tl.to(els, { opacity: 1, duration: 0.01 })
            .fromTo(
              els.map((e) => e.querySelector(".sr-frame")),
              { clipPath: "inset(100% 0% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut", stagger: 0.12 },
              0,
            )
            .fromTo(els.map((e) => e.querySelector(".sr-pic")), { scale: 1.4 }, { scale: 1, duration: 1.8, ease: "expo.out", stagger: 0.12 }, 0.2)
            .fromTo(els.map((e) => e.querySelectorAll(".sr-meta > *")), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.04 }, 0.55);
        },
      });
      cards.forEach((c) => {
        const pic = c.querySelector(".sr-pic > *");
        if (pic) gsap.fromTo(pic, { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true } });
      });
    }, g);
    return () => ctx.revert();
  }, []);
  // the photo leans toward the pointer
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    gsap.to(el.querySelector(".sr-pic"), { x: ((e.clientX - r.left) / r.width - 0.5) * 14, y: ((e.clientY - r.top) / r.height - 0.5) * 10, duration: 0.6, ease: "power3.out" });
  };
  const untilt = (e: React.PointerEvent<HTMLElement>) => gsap.to(e.currentTarget.querySelector(".sr-pic"), { x: 0, y: 0, duration: 0.8, ease: "power3.out" });
  return (
    <section id="stores" className="sr" ref={ref}>
      <div className="sr-head">
        <div>
          <p className="eyebrow" data-rise>
            Our stores
          </p>
          <h2 data-rise>
            The custom suit specialists <em>near you.</em>
          </h2>
        </div>
        <p data-rise>
          Experience the finest craftsmanship, where premium fabrics, precision tailoring and personalized designs come together. {STORE_NOTE}
        </p>
      </div>
      <div className="sr-cities" data-rise data-lenis-prevent-horizontal>
        {cities.map((c) => (
          <button key={c} className={city === c ? "on" : ""} onClick={() => pick(c)}>
            {c}
            <sup>{c === "All" ? STORE_LIST.length : STORE_LIST.filter((s) => s.city === c).length}</sup>
          </button>
        ))}
      </div>
      <ul className="sr-grid" ref={grid}>
        {STORE_LIST.map((s, i) => {
          const go = storeLink(s);
          const shown = city === "All" || s.city === city;
          return (
            <li key={s.city + s.area} className={`sr-card${shown ? "" : " gone"}`} data-flip-id={s.city + s.area}>
              <a className="sr-go" href={go.href} target="_blank" rel="noreferrer" data-cursor={go.label.startsWith("Open") ? "Map ↗" : "Visit ↗"} onPointerMove={tilt} onPointerLeave={untilt} aria-label={`${s.area}, ${s.city}: ${go.label}`}>
                <span className="sr-frame">
                  <span className="sr-pic">
                    {s.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`images/stores/${s.photo}.webp`} alt={`Mizaj store front, ${s.area}`} loading="lazy" draggable={false} />
                    ) : (
                      <span className="sr-brand" aria-hidden="true">
                        <Logo className="sr-logo" label="" />
                        <b>{s.area}</b>
                      </span>
                    )}
                  </span>
                  <span className="sr-no">{pad2(i + 1)}</span>
                  <span className="sr-cta">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
                      <circle cx="12" cy="10" r="2.4" />
                    </svg>
                    {go.label} <i>↗</i>
                  </span>
                </span>
                <span className="sr-meta">
                  <span className="sr-city">{s.city}</span>
                  <b className="sr-area">{s.area}</b>
                  <span className="sr-addr">{s.address ?? (s.city === "United Kingdom" ? "Visit our UK site for appointments." : "Tap to find the store on Google Maps.")}</span>
                  {s.hours && <small className="sr-hrs">{s.hours}</small>}
                </span>
              </a>
              {s.phone && (
                <a className="sr-tel" href={`tel:${s.phone.replace(/\s/g, "")}`}>
                  {s.phone}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------------- Reviews ---------------- */
const G_LOGO = (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8Z" />
    <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23Z" />
    <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8l3.7-2.8Z" />
    <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4Z" />
  </svg>
);
const STARS = (
  <span className="rv-stars" aria-label="5 out of 5 stars">
    {"★★★★★"}
  </span>
);

/** Reviews: a pinned deck of Google review cards that deal off one by one as you scroll, beside the Mizaj Short */
export function Reviews() {
  const ref = useReveal<HTMLElement>();
  const [play, setPlay] = useState(false);
  const [at, setAt] = useState(0);
  useEffect(() => {
    const r = ref.current!;
    const mm = gsap.matchMedia();
    // desktop pins the whole stage; phones pin just the heading and the deck (the video follows after)
    mm.add({ wide: "(min-width: 900px) and (prefers-reduced-motion: no-preference)", narrow: "(max-width: 899px) and (prefers-reduced-motion: no-preference)" }, (c) => {
      const wide = !!c.conditions?.wide;
      const cards = gsap.utils.toArray<HTMLElement>(".rv-card", r);
      const n = cards.length;
      // stack them: the first on top, the rest tucked behind, smaller and lower
      cards.forEach((c, i) => gsap.set(c, { zIndex: n - i, y: i * 22, scale: 1 - i * 0.05, opacity: i < 3 ? 1 : 0, rotate: 0 }));
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: r.querySelector(wide ? ".rv-stage" : ".rv-side"),
          start: wide ? "top top" : "top top+=64",
          end: `+=${(n - 1) * 70 + 40}%`,
          pin: true,
          scrub: 0.8,
          onUpdate: (st) => setAt(Math.min(n - 1, Math.floor(st.progress * (n - 1) + 0.25))),
        },
      });
      tl.to({}, { duration: 0.3 });
      for (let i = 0; i < n - 1; i++) {
        const t = tl.duration();
        // the top card is flicked away up and to the side
        tl.to(cards[i], { yPercent: -120, xPercent: i % 2 ? 22 : -22, rotate: i % 2 ? 9 : -9, opacity: 0, duration: 1, ease: "power2.in" }, t);
        // everyone behind moves up one place
        cards.slice(i + 1).forEach((c, k) => tl.to(c, { y: k * 22, scale: 1 - k * 0.05, opacity: k < 3 ? 1 : 0, duration: 0.9, ease: "power3.out" }, t + 0.15));
      }
      tl.to({}, { duration: 0.4 });
      // the video card floats a little against the scroll
      if (wide) gsap.fromTo(".rv-video", { y: 60 }, { y: -40, ease: "none", scrollTrigger: { trigger: r, start: "top bottom", end: "bottom top", scrub: true } });
    });
    return () => mm.revert();
  }, [ref]);
  const n = REVIEWS.length;
  return (
    <section id="reviews" className="rv" ref={ref}>
      <div className="rv-stage">
        <div className="rv-video" data-rise>
          {play ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${REVIEW_SHORT.id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`}
              title={REVIEW_SHORT.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <button className="rv-poster" onClick={() => setPlay(true)} data-cursor="Play" aria-label={`Play video: ${REVIEW_SHORT.title}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://i.ytimg.com/vi/${REVIEW_SHORT.id}/oar2.jpg`} alt="" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = `https://i.ytimg.com/vi/${REVIEW_SHORT.id}/hqdefault.jpg`; }} />
              <span className="rv-play" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="28" height="28">
                  <path d="M8 5.5v13l11-6.5-11-6.5Z" />
                </svg>
              </span>
              <span className="rv-vt">
                <small>Mizaj · Shorts</small>
                {REVIEW_SHORT.title}
              </span>
            </button>
          )}
        </div>
        <div className="rv-side">
          <p className="eyebrow" data-rise>
            Testimonials
          </p>
          <h2 data-rise>
            Happy minds share their <em>happiness.</em>
          </h2>
          <p className="rv-intro" data-rise>
            Hear from our delighted gentlemen who have experienced the perfect blend of elegance, comfort, and craftsmanship with our custom suits.
          </p>
          <div className="rv-deck">
            {REVIEWS.map((rv, i) => (
              <figure key={rv.name} className="rv-card">
                <span className="rv-q" aria-hidden="true">
                  “
                </span>
                <blockquote>{rv.text}</blockquote>
                <figcaption>
                  <span className="rv-av" style={{ ["--h" as string]: 220 + i * 28 } as React.CSSProperties} aria-hidden="true">
                    {rv.name[0].toUpperCase()}
                  </span>
                  <span className="rv-who">
                    <b>{rv.name}</b>
                    {STARS}
                  </span>
                  <span className="rv-g">{G_LOGO}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="rv-foot" aria-hidden="true">
            <span className="rv-count">
              {pad2(at + 1)} <i>/ {pad2(n)}</i>
            </span>
            <span className="rv-bar">
              <b style={{ transform: `scaleX(${(at + 1) / n})` }} />
            </span>
            <span className="rv-src">{G_LOGO} Google reviews</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Blogs ---------------- */
export function Blogs() {
  const ref = useReveal<HTMLElement>();
  const [all, setAll] = useState(false);
  const shown = all ? BLOGS : BLOGS.slice(0, 6);
  return (
    <section id="blogs" className="bl" ref={ref}>
      <div className="bl-head">
        <p className="eyebrow" data-rise>
          Blogs
        </p>
        <h2 data-rise>
          Our latest <em>articles.</em>
        </h2>
        <p data-rise>Expert insights on men’s fashion, suit styling and timeless elegance: the latest trends, fabric guides and styling tips.</p>
      </div>
      <ol className="bl-list">
        {shown.map((b, i) => (
          <li key={b.url} data-rise>
            <a href={b.url} target="_blank" rel="noreferrer" data-cursor="Read">
              <span className="n">{pad2(i + 1)}</span>
              <span className="tag">{b.tag}</span>
              <span className="t">{b.t}</span>
              <span className="arw" aria-hidden="true">
                ↗
              </span>
            </a>
          </li>
        ))}
      </ol>
      {!all && (
        <button className="bl-more" onClick={() => setAll(true)}>
          Show all {BLOGS.length} articles
        </button>
      )}
    </section>
  );
}

/* ---------------- FAQ ---------------- */
export function Faq() {
  const ref = useReveal<HTMLElement>();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="fq" ref={ref}>
      <div className="fq-head">
        <p className="eyebrow" data-rise>
          FAQ
        </p>
        <h2 data-rise>
          Got questions? <em>Get them cleared.</em>
        </h2>
      </div>
      <div className="fq-list">
        {FAQ.map((f, i) => (
          <div key={f.q} className={`fq-item ${open === i ? "on" : ""}`} data-rise>
            <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              <span>{f.q}</span>
              <i aria-hidden="true" />
            </button>
            <div className="fq-a">
              <p>{f.a}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Contact + footer ---------------- */
const SOCIAL_ICONS: Record<string, React.ReactNode> = {
  Facebook: <path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4V10.4H7.8v3h2.6V21h3.1Z" />,
  Instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.1" />
    </>
  ),
  LinkedIn: <path d="M4.5 9h3.2v11H4.5V9Zm1.6-5a1.8 1.8 0 1 1 0 3.7 1.8 1.8 0 0 1 0-3.7ZM9.8 9h3v1.5h.1c.4-.8 1.5-1.7 3.1-1.7 3.3 0 3.9 2.2 3.9 5V20h-3.2v-5.4c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8V20H9.8V9Z" />,
  YouTube: <path d="M21.6 7.6a2.6 2.6 0 0 0-1.8-1.8C18.2 5.4 12 5.4 12 5.4s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.6C2 9.2 2 12 2 12s0 2.8.4 4.4c.2.9.9 1.6 1.8 1.8 1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.4.4-4.4s0-2.8-.4-4.4ZM10 15V9l5.2 3L10 15Z" />,
};

/* ---------------- Contact + footer: a blue finale with a heap of white shapes that scatter from the pointer, then everything from mizaj.com's footer ---------------- */
export function Contact() {
  const ref = useReveal<HTMLElement>();
  const setDrawer = useStore((s) => s.setDrawer);
  useEffect(() => {
    const r = ref.current!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // the headline words rise out of their lines, then the rules draw under them
      gsap.fromTo(
        r.querySelectorAll(".ft-hl .w > i"),
        { yPercent: 110 },
        { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.06, scrollTrigger: { trigger: r.querySelector(".ft-hl"), start: "top 82%", once: true } },
      );
      gsap.fromTo(
        r.querySelectorAll(".ft-hl .ln > b"),
        { scaleX: 0 },
        { scaleX: 1, duration: 1.5, ease: "expo.inOut", stagger: 0.15, delay: 0.35, scrollTrigger: { trigger: r.querySelector(".ft-hl"), start: "top 82%", once: true } },
      );
      // the headline drifts up a touch slower than the page, so the dune seems to pass in front of it
      gsap.to(".ft-hl", { yPercent: -18, ease: "none", scrollTrigger: { trigger: ".ft-hero", start: "top top", end: "bottom top", scrub: true } });
      // the giant wordmark at the very bottom wipes up into view
      gsap.fromTo(".ft-word", { clipPath: "inset(100% 0 0 0)", yPercent: 30 }, { clipPath: "inset(0% 0 0 0)", yPercent: 0, ease: "none", scrollTrigger: { trigger: ".ft-bar", start: "top 95%", end: "max", scrub: 0.6 } });
    });
    return () => mm.revert();
  }, [ref]);
  const lines = [["Want", "to", "be", "the"], ["center", "of"], ["attention?"]];
  return (
    <section id="contact" className="fo" ref={ref}>
      <div className="ft-hero">
        <ParticleDune className="ft-dune" />
        <p className="ft-kicker" data-rise>
          <span>+</span> Weddings · Receptions · Celebrations <span>+</span>
        </p>
        <p className="ft-lead" data-rise>
          Create a custom suit with Mizaj. Simply call, text, or email us, and we’ll get back to you right away.
        </p>
        <h2 className="ft-hl" aria-label="Want to be the center of attention?">
          {lines.map((l, i) => (
            <span key={i} className="ln" aria-hidden="true">
              {l.map((w) => (
                <span key={w} className="w">
                  <i>{w}</i>
                </span>
              ))}
              <b />
            </span>
          ))}
        </h2>
        <div className="ft-pills" data-rise>
          <button className="ft-pill" onClick={() => setDrawer(true)} data-cursor="Book">
            <span aria-hidden="true">↓</span> Book a fitting <span aria-hidden="true">↓</span>
          </button>
          <a className="ft-pill ghost" href={`https://wa.me/${WHATSAPP.number}`} target="_blank" rel="noreferrer">
            WhatsApp us <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <footer className="ft-main">
        <div className="ft-cols">
          <div className="ft-brand" data-rise>
            <Logo className="ft-logo" />
            <p>Customised attire for wedding and other celebrations</p>
            <h3>Customer care</h3>
            <ul>
              <li>
                <a href={`tel:${ENQUIRY.tel}`}>
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                    <path d="M6.6 3.5 9 3.2l1.6 4.2-2 1.4a11.6 11.6 0 0 0 6.6 6.6l1.4-2 4.2 1.6-.3 2.4c-.2 1.2-1.2 2-2.4 2A16.4 16.4 0 0 1 4.6 5.9c0-1.2.8-2.2 2-2.4Z" />
                  </svg>
                  {ENQUIRY.label}
                </a>
              </li>
              <li>
                <a href={`https://wa.me/${WHATSAPP.number}`} target="_blank" rel="noreferrer">
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                    <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Zm4.6 12.6c-.2.6-1.2 1.2-1.7 1.2-.4.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.6-2.6-1.1-4.3-3.8-4.4-4-.1-.2-1-1.4-1-2.6s.6-1.8.9-2.1c.2-.2.5-.3.6-.3h.5c.1 0 .3 0 .5.4l.7 1.7c.1.1.1.3 0 .4l-.3.5-.4.4c-.1.1-.2.3-.1.5.1.2.6 1 1.3 1.6.9.8 1.6 1 1.9 1.1.2.1.4.1.5-.1l.7-.9c.2-.2.3-.2.5-.1l1.6.8c.2.1.4.2.4.3.1.2.1.7-.1 1.3Z" />
                  </svg>
                  {WHATSAPP.label}
                </a>
              </li>
              <li>
                <a href={`mailto:${EMAIL}`}>
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                    <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-11Zm2 .9V17h14V7.4l-7 5.1-7-5.1Zm1.6-.4L12 10.9 17.4 7H6.6Z" />
                  </svg>
                  {EMAIL}
                </a>
              </li>
            </ul>
          </div>
          <nav className="ft-col" aria-label="Quick links" data-rise>
            <h3>Quick links</h3>
            <ul>
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href}>{n.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ft-col ft-stores" data-rise>
            <h3>Our stores</h3>
            <ul>
              {STORE_LIST.map((s) => {
                const go = storeLink(s);
                return (
                  <li key={s.city + s.area}>
                    <a href={go.href} target="_blank" rel="noreferrer">
                      {s.city === "United Kingdom" ? "United Kingdom" : `${s.area}, ${s.city}`}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="ft-col" data-rise>
            <h3>Head office</h3>
            <address>
              <b>{HEAD_OFFICE.name}</b>
              {HEAD_OFFICE.lines.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </address>
            <ul className="ft-social" aria-label="Mizaj on social media">
              {SOCIALS.map((s) => (
                <li key={s.name}>
                  <a href={s.url} target="_blank" rel="noreferrer" aria-label={s.name} data-cursor={s.name}>
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                      {SOCIAL_ICONS[s.name]}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="ft-bar">
          <span>© {new Date().getFullYear()} Mizaj. All rights reserved.</span>
          <a href="#home" className="ft-top">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
        <div className="ft-word" aria-hidden="true">
          <Logo mark={false} label="" />
        </div>
      </footer>
    </section>
  );
}
