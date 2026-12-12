"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useStore } from "@/lib/store";
import { getLenis } from "@/components/Chrome";
import { Logo } from "@/site/Logo";

gsap.registerPlugin(ScrollTrigger);

/** The slides follow the hero carousel on mizaj.com, one message each, set in the house type. */
const SLIDES = [
  { words: ["MIZAJ", "BESPOKE"], kicker: "Customised attire for weddings and celebrations, made to your measurements.", img: "tuxedo" },
  { words: ["MAHARAJA"], kicker: "Introducing the Maharaja Collection. Become the king of every celebration.", img: "bandhgala" },
  { words: ["HOTTEST", "GROOM"], kicker: "Be the hottest groom. Custom wedding attire, on time, every time.", img: "wedding-suit" },
  { words: ["COIMBATORE"], kicker: "A bigger branch in Coimbatore. Grand opening on Jan 1st.", img: "waistcoat" },
  { words: ["TIRUNELVELI"], kicker: "Mizaj opens its branch in Tirunelveli.", img: "sherwani" },
  { words: ["PICTURE", "PERFECT"], kicker: "Suits that suit you perfect. Picture-perfect looks assured, professional stitching guaranteed.", img: "blazer" },
];
const HOLD = 6.5;

/** One slide's wordmark. It is drawn twice per slide: dark on the backdrop, and white masked to the model's silhouette. */
function Words({ words, first }: { words: string[]; first: boolean }) {
  return (
    <div className="lx-words">
      {words.map((w, k) => {
        const Tag = first && k === 0 ? "h1" : "p";
        return (
          <div className="lx-w" key={w}>
            <div className="lx-roll">
              <Tag className="f">{w}</Tag>
              <span className="b" aria-hidden="true">
                {w}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** First screen: a monochrome portrait slideshow with the wordmark set edge to edge along the bottom. */
export default function Landing() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const loaded = useStore((s) => s.loaded);
  const [cur, setCur] = useState(0);
  const curRef = useRef(0);
  const busy = useRef(false);
  const bar = useRef<gsap.core.Tween | null>(null);

  /* ---------- fetch every slide's photo up front so a change never waits on the network ---------- */
  useEffect(() => {
    SLIDES.forEach((s) => {
      const i = new Image();
      i.src = `looks/${s.img}.webp`;
    });
  }, []);

  /* ---------- every slide's words run exactly edge to edge; the white copy takes the same size ---------- */
  const fit = useCallback(() => {
    const r = root.current!;
    r.style.setProperty("--lxh", `${r.offsetHeight}px`);
    const stack = innerWidth < 700;
    const pics = [...r.querySelectorAll<HTMLElement>(".lx-pic")];
    const avail = pics[0].querySelector<HTMLElement>(".lx-type")!.clientWidth - 2 * parseFloat(getComputedStyle(pics[0].querySelector(".lx-type")!).paddingLeft);
    let active = 0;
    pics.forEach((pic, i) => {
      const [lo, hi] = [...pic.querySelectorAll<HTMLElement>(".lx-words")];
      const words = [...lo.querySelectorAll<HTMLElement>(".lx-w")];
      const solo = words.length === 1;
      [lo, hi].forEach((row) => row.classList.toggle("stack", stack && !solo));
      words.forEach((w) => (w.style.fontSize = "100px"));
      const sizes = stack && !solo
        ? words.map((w) => (100 * avail) / w.querySelector<HTMLElement>(".f")!.offsetWidth)
        : (() => {
            const total = words.reduce((n, w) => n + w.querySelector<HTMLElement>(".f")!.offsetWidth, 0);
            const size = (100 * avail) / (total * (solo ? 1.005 : 1.045));
            return words.map(() => size);
          })();
      [lo, hi].forEach((row) => row.querySelectorAll<HTMLElement>(".lx-w").forEach((w, k) => (w.style.fontSize = `${sizes[k]}px`)));
      if (i === curRef.current) active = lo.offsetHeight;
    });
    gsap.set(stage.current, { height: active });
  }, []);

  useEffect(() => {
    fit();
    document.fonts?.ready.then(fit);
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [fit]);

  const rollAll = useCallback((pic: Element | null) => {
    if (!pic) return;
    const lo = [...pic.querySelectorAll<HTMLElement>(".lx-type:not(.lx-hi) .lx-roll")];
    const hi = [...pic.querySelectorAll<HTMLElement>(".lx-hi .lx-roll")];
    lo.forEach((el, k) => {
      if (gsap.isTweening(el)) return;
      // both copies of a word turn together so the white part never slips off the model
      const pair = [el, hi[k]];
      gsap.fromTo(pair, { rotationX: 0 }, { rotationX: 90, duration: 0.9, delay: k * 0.15, ease: "expo.inOut", onComplete: () => void gsap.set(pair, { rotationX: 0 }) });
    });
  }, []);

  /* ---------- change slide: the photo and its words wipe up, the old words lift out, the new ones rise in ---------- */
  const go = useCallback(
    (to: number) => {
      const from = curRef.current;
      to = (to + SLIDES.length) % SLIDES.length;
      if (to === from || busy.current) return;
      busy.current = true;
      curRef.current = to;
      setCur(to);
      const r = root.current!;
      const pics = r.querySelectorAll<HTMLElement>(".lx-pic");
      const kick = r.querySelectorAll<HTMLElement>(".lx-kick > span");
      const inWords = pics[to].querySelectorAll(".lx-roll");
      const outWords = pics[from].querySelectorAll(".lx-roll");
      const toH = pics[to].querySelector<HTMLElement>(".lx-words")!.offsetHeight;
      const tl = gsap.timeline({ onComplete: () => void (busy.current = false) });
      gsap.set(pics, { zIndex: 0 });
      gsap.set(pics[from], { zIndex: 1 });
      gsap.set(pics[to], { zIndex: 2, autoAlpha: 1 });
      gsap.set(inWords, { yPercent: 110 });
      tl.to(outWords, { yPercent: -110, duration: 0.6, ease: "expo.in", stagger: 0.04 }, 0)
        .fromTo(pics[to], { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut" }, 0.15)
        .fromTo(pics[to].querySelector("img"), { yPercent: 5 }, { yPercent: 0, duration: 1.8, ease: "expo.out" }, 0.15)
        .fromTo(pics[from], { filter: "brightness(1)" }, { filter: "brightness(0.7)", duration: 1.3, ease: "expo.inOut" }, 0.15)
        .to(stage.current, { height: toH, duration: 0.9, ease: "expo.inOut" }, 0.4)
        .to(inWords, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.05 }, 0.85)
        .set(pics[from], { autoAlpha: 0, filter: "none" })
        .set(outWords, { yPercent: 0 })
        .to(kick[from], { yPercent: -100, autoAlpha: 0, duration: 0.5, ease: "power3.in" }, 0)
        .fromTo(kick[to], { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: "expo.out" }, 0.75);
      bar.current?.restart();
    },
    [],
  );

  /* ---------- intro once the curtains open, then the slides advance on their own ---------- */
  useEffect(() => {
    if (!loaded) return;
    const r = root.current!;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(".lx-img", { scale: 1.12 }, { scale: 1, duration: 2.2, ease: "expo.out" }, 0)
        .fromTo(".lx-pic.on img", { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power2.out" }, 0)
        .fromTo(".lx-lock > *", { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.08 }, 0.3)
        .fromTo(".lx-meta > *", { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "expo.out", stagger: 0.08 }, 0.5)
        .fromTo(".lx-pic.on .lx-roll", { yPercent: 110 }, { yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.07 }, 0.45)
        .add(() => rollAll(r.querySelector(".lx-pic.on")), 1.9);

      // leaving the screen: the portrait and its words sink slower than the page, the captions lift away
      gsap.to(".lx-img", { yPercent: 18, ease: "none", scrollTrigger: { trigger: r, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".lx-content, .lx-lock", { yPercent: -30, opacity: 0, ease: "none", scrollTrigger: { trigger: r, start: "30% top", end: "bottom top", scrub: true } });
      // the giant words clear away early, so they never sit under the header when the rail comes up
      gsap.to(".lx-type", { opacity: 0, ease: "none", scrollTrigger: { trigger: r, start: "12% top", end: "55% top", scrub: true } });
    }, r);
    // one tween times the next slide; it waits while the hero is off screen
    bar.current = gsap.fromTo({ p: 0 }, { p: 0 }, {
      p: 1,
      duration: HOLD,
      ease: "none",
      delay: 1.6,
      onComplete: () => go(curRef.current + 1),
    });
    const vis = ScrollTrigger.create({
      trigger: r,
      start: "top top",
      end: "60% top",
      onLeave: () => bar.current?.pause(),
      onEnterBack: () => bar.current?.resume(),
    });
    return () => {
      bar.current?.kill();
      vis.kill();
      ctx.revert();
    };
  }, [loaded, go, rollAll]);

  /* ---------- swipe on touch screens ---------- */
  useEffect(() => {
    const r = root.current!;
    let x0 = 0;
    let y0 = 0;
    const down = (e: TouchEvent) => {
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
    };
    const up = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - x0;
      const dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(curRef.current + (dx < 0 ? 1 : -1));
    };
    r.addEventListener("touchstart", down, { passive: true });
    r.addEventListener("touchend", up, { passive: true });
    return () => {
      r.removeEventListener("touchstart", down);
      r.removeEventListener("touchend", up);
    };
  }, [go]);

  const down = (e: React.MouseEvent) => {
    e.preventDefault();
    const l = getLenis();
    if (l) l.scrollTo("#rail", { duration: 1.4 });
    else document.getElementById("rail")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="home" ref={root} className="lx" aria-roledescription="carousel" aria-label="Mizaj">
      <div className="lx-img">
        {SLIDES.map((s, i) => (
          <div
            key={s.img}
            className={`lx-pic ${i === cur ? "on" : ""}`}
            style={i === 0 ? undefined : { visibility: "hidden" }}
            aria-hidden={i !== cur}
            onMouseEnter={(e) => rollAll(e.currentTarget)}
          >
            <img src={`looks/${s.img}.webp`} alt="" draggable={false} />
            <div className="lx-type">
              <Words words={s.words} first={i === 0} />
            </div>
            <div className="lx-type lx-hi" aria-hidden="true" style={{ maskImage: `url(looks/${s.img}.webp)`, WebkitMaskImage: `url(looks/${s.img}.webp)` }}>
              <Words words={s.words} first={false} />
            </div>
          </div>
        ))}
      </div>

      <div className="lx-lock">
        <Logo className="lx-logo" />
        <p className="lx-tag">
          <span>Customised attire for</span>
          <span>wedding and other celebrations</span>
        </p>
      </div>

      <div className="lx-content">
        <div className="lx-meta">
          <p className="lx-kick" aria-live="polite">
            {SLIDES.map((s, i) => (
              <span key={i} className={i === cur ? "on" : ""} aria-hidden={i !== cur}>
                {s.kicker}
              </span>
            ))}
          </p>
          <a href="#rail" onClick={down} data-cursor="Scroll" className="lx-down">
            Scroll down
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6 L18 18 M18 8 V18 H8" fill="none" stroke="currentColor" strokeWidth="2.4" />
            </svg>
          </a>
        </div>
        {/* holds the space of the current slide's words, which are drawn inside each photo */}
        <div className="lx-stage" ref={stage} aria-hidden="true" />
      </div>
    </section>
  );
}
