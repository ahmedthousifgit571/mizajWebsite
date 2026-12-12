"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LOOKS, MODEL_W, type Look } from "@/lib/looks";
import { useStore } from "@/lib/store";

gsap.registerPlugin(Draggable, InertiaPlugin, ScrollTrigger);

/** Width of the widest garment photo, in source pixels. Everything on the rail shares one scale. */
const REF_W = 820;

function Hanger() {
  return (
    <svg className="rk-hanger" viewBox="0 0 200 92" aria-hidden="true">
      <defs>
        <linearGradient id="chrome" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fdfdfd" />
          <stop offset=".45" stopColor="#a9abaf" />
          <stop offset=".55" stopColor="#7d8085" />
          <stop offset="1" stopColor="#d9dadc" />
        </linearGradient>
        <linearGradient id="wood" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3a2a1f" />
          <stop offset="1" stopColor="#1d140e" />
        </linearGradient>
      </defs>
      {/* hook */}
      <path d="M100 40 V22 c0-6 0-9 -6-12 c-6-3 -6-10 0-12 c6-2 10 2 10 6" fill="none" stroke="url(#chrome)" strokeWidth="3.2" strokeLinecap="round" />
      {/* shoulders */}
      <path d="M100 38 C 70 52, 30 66, 6 80 Q 0 84 6 87 L 194 87 Q 200 84 194 80 C 170 66, 130 52, 100 38 Z" fill="url(#wood)" />
      <path d="M8 84 L 192 84" stroke="rgba(255,255,255,.18)" strokeWidth="1" />
    </svg>
  );
}

function Garment({ look, u, flipped }: { look: Look; u: number; flipped: boolean }) {
  const [x0, y0, x1, y1] = look.g;
  const w = (x1 - x0) * u;
  const h = (y1 - y0) * u;
  return (
    <div className={`rk-card ${flipped ? "flipped" : ""}`} style={{ width: w, height: h }}>
      <div className="rk-face rk-front">
        <img src={`looks/garments/${look.id}.webp`} alt={`${look.name} on a hanger`} draggable={false} />
      </div>
      <div className="rk-face rk-back">
        <img
          src={`looks/${look.id}.webp`}
          alt={`${look.name} worn by a model`}
          draggable={false}
          style={{ width: MODEL_W * u, left: -x0 * u, top: -y0 * u }}
        />
      </div>
    </div>
  );
}

export default function Rail() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const items = useRef<HTMLDivElement[]>([]);
  const drag = useRef<Draggable | null>(null);
  const [slot, setSlot] = useState(240);
  // the rail is for looking only: hovering a garment shows it worn; opening and adding happen in the looks ring below
  const [hover, setHover] = useState<number | null>(null);
  const tap = useRef<{ x: number; y: number } | null>(null);
  const [spot, setSpot] = useState<number | null>(null);
  const loaded = useStore((s) => s.loaded);

  const u = (slot / 0.92) / REF_W;
  const pad = () => (typeof window === "undefined" ? 80 : Math.max(24, innerWidth * 0.06));

  /* ---------- size ---------- */
  useEffect(() => {
    const onResize = () => {
      // garments are sized from the screen height (the longest one fills about half of it)
      const mobile = innerWidth < 700;
      const u = (innerHeight * (mobile ? 0.5 : 0.46)) / 1140;
      setSlot(Math.round(Math.min(REF_W * u * 0.92, innerWidth * (mobile ? 0.62 : 0.3))));
    };
    onResize();
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
  }, []);

  /* ---------- drag with momentum, sway with speed ---------- */
  useEffect(() => {
    const t = track.current!;
    const bounds = () => ({ minX: Math.min(0, innerWidth - t.scrollWidth), maxX: 0 });
    const [d] = Draggable.create(t, {
      type: "x",
      inertia: true,
      bounds: bounds(),
      edgeResistance: 0.8,
      dragClickables: true,
      allowContextMenu: true,
      zIndexBoost: false,
      onPress() {
        gsap.killTweensOf(t);
      },
    });
    drag.current = d;
    const sway = items.current.map((el) => gsap.quickTo(el, "rotation", { duration: 1.1, ease: "elastic.out(1, 0.35)" }));
    let last = 0;
    let px = 0;
    let vs = 0;
    const tick = () => {
      const x = gsap.getProperty(t, "x") as number;
      const dt = gsap.ticker.deltaRatio(60);
      vs += ((x - px) * 60 / dt - vs) * 0.25; // smoothed px per second
      px = x;
      const v = vs;
      if (Math.abs(v - last) < 4) return;
      last = v;
      const r = gsap.utils.clamp(-9, 9, -v / 260);
      sway.forEach((s, i) => s(r * (0.85 + ((i * 37) % 10) / 30)));
    };
    gsap.ticker.add(tick);
    const onResize = () => d.applyBounds(bounds());
    addEventListener("resize", onResize);
    return () => {
      gsap.ticker.remove(tick);
      removeEventListener("resize", onResize);
      d.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = track.current!;
    drag.current?.applyBounds({ minX: Math.min(0, innerWidth - t.scrollWidth), maxX: 0 });
  }, [slot]);

  const moveBy = useCallback((dx: number) => {
    const t = track.current!;
    const d = drag.current;
    if (!d) return;
    const x = gsap.utils.clamp(Math.min(0, innerWidth - t.scrollWidth), 0, (gsap.getProperty(t, "x") as number) + dx);
    gsap.to(t, { x, duration: 0.9, ease: "power3.out", onUpdate: () => d.update() });
    items.current.forEach((el, i) => gsap.fromTo(el, { rotation: gsap.utils.clamp(-6, 6, -dx / 60) * (0.8 + (i % 3) * 0.1) }, { rotation: 0, duration: 1.6, ease: "elastic.out(1, 0.3)" }));
  }, []);

  /* ---------- wheel (sideways) and keys ---------- */
  useEffect(() => {
    const el = root.current!;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const t = track.current!;
      const x = gsap.utils.clamp(Math.min(0, innerWidth - t.scrollWidth), 0, (gsap.getProperty(t, "x") as number) - e.deltaX);
      gsap.set(t, { x });
      drag.current?.update();
    };
    const onKey = (e: KeyboardEvent) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < innerHeight * 0.4 || r.top > innerHeight * 0.6) return;
      if ((e.target as HTMLElement).closest("input, select, textarea")) return;
      if (e.key === "ArrowRight") moveBy(-slot);
      if (e.key === "ArrowLeft") moveBy(slot);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("wheel", onWheel);
      removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slot, moveBy]);

  /* ---------- intro: rail, then hangers, then garments settle ---------- */
  useEffect(() => {
    if (!loaded) return;
    const r = root.current!;
    // the rail now sits under the landing screen, so it assembles itself when it scrolls into view
    const tl = gsap.timeline({ scrollTrigger: { trigger: r, start: "top 65%", once: true } });
    tl.fromTo(r.querySelector(".rk-rail"), { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: "expo.inOut" })
      .fromTo(r.querySelectorAll(".rk-type .ch"), { yPercent: 105 }, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.05 }, 0.3)
      .fromTo(items.current, { y: -70, opacity: 0, rotation: () => gsap.utils.random(-14, 14) }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.07 }, 0.7)
      .to(items.current, { rotation: 0, duration: 2.2, ease: "elastic.out(1, 0.28)", stagger: 0.07 }, 1.0)
      .fromTo(r.querySelectorAll(".rk-ui"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, clearProps: "opacity,transform" }, 1.4);
    return () => {
      tl.kill();
    };
  }, [loaded]);

  /* ---------- "On the rail" from the looks ring: slide that garment to the middle and show it worn for a moment ---------- */
  useEffect(() => {
    let timer = 0;
    const onSpot = (e: Event) => {
      const { i } = (e as CustomEvent<{ i: number }>).detail;
      const t = track.current!;
      const d = drag.current;
      const x = gsap.utils.clamp(Math.min(0, innerWidth - t.scrollWidth), 0, innerWidth / 2 - (pad() + i * slot + slot / 2));
      gsap.to(t, { x, duration: 1.1, ease: "expo.inOut", onUpdate: () => d?.update() });
      clearTimeout(timer);
      setSpot(i);
      timer = window.setTimeout(() => setSpot(null), 3200);
    };
    addEventListener("mizaj:rail", onSpot);
    return () => {
      clearTimeout(timer);
      removeEventListener("mizaj:rail", onSpot);
    };
  }, [slot]);

  const word = "Mizaj";

  return (
    <section id="rail" ref={root} className="rk" aria-label="The rail">
      <div className="rk-type" aria-hidden="true">
        <span className="line" key={word} style={{ ["--n" as string]: word.length }}>
          {[...word].map((c, i) => (
            <span className="ch" key={i}>
              {c}
            </span>
          ))}
        </span>
      </div>

      <div className="rk-rail" aria-hidden="true">
        <i className="cap l" />
        <i className="cap r" />
      </div>

      <div className="rk-track" ref={track}>
        {LOOKS.map((l, i) => (
          <div
            key={l.id}
            className="rk-item"
            data-i={i}
            ref={(el) => {
              if (el) items.current[i] = el;
            }}
            style={{ width: slot, ["--sh" as string]: `${slot * 0.62 * 0.46 * 0.42}px` }}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setHover((h) => (h === i ? null : h))}
            // on touch screens a tap (not a swipe) shows the garment worn, and a second tap hangs it back
            onPointerDown={(e) => {
              if (e.pointerType !== "mouse") tap.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={(e) => {
              const t = tap.current;
              tap.current = null;
              if (e.pointerType === "mouse" || !t || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 8) return;
              setHover((h) => (h === i ? null : i));
            }}
            data-cursor="Drag"
          >
            <Hanger />
            <Garment look={l} u={u} flipped={hover === i || spot === i} />
            <span className="rk-tag">
              <b>{l.no}</b> {l.name}
            </span>
          </div>
        ))}
      </div>

      <div className="rk-ui rk-hint">
        <span className="on-mouse">Drag to explore — hover to see it worn</span>
        <span className="on-touch">Swipe to explore — tap to see it worn</span>
      </div>
      <div className="rk-ui rk-title">
        <p className="eyebrow">Customised attire · Weddings and celebrations</p>
        <h1>
          The <em>Rail</em>
        </h1>
      </div>
      <div className="rk-ui rk-nav">
        <button onClick={() => moveBy(slot * 2)} aria-label="Scroll the rail left" data-cursor="Prev">
          ←
        </button>
        <button onClick={() => moveBy(-slot * 2)} aria-label="Scroll the rail right" data-cursor="Next">
          →
        </button>
      </div>

      {/* screen readers get the list of garments on the rail */}
      <ul className="sr-only">
        {LOOKS.map((l) => (
          <li key={l.id}>{l.name}</li>
        ))}
      </ul>
    </section>
  );
}
