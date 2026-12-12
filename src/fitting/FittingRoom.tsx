"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { LOOKS, FITS, type Look } from "@/lib/looks";
import { useStore } from "@/lib/store";
import { Stage } from "./stage";

const ASPECT = 0.664; // width / height of the cut-out photos
const src = (l: Look) => `looks/${l.id}.webp`;
const thumb = (l: Look) => `looks/thumbs/${l.id}.webp`;

function Letters({ text }: { text: string }) {
  return (
    <>
      {[...text].map((c, i) => (
        <span className="ch" key={i}>
          {c}
        </span>
      ))}
    </>
  );
}

export default function FittingRoom() {
  const root = useRef<HTMLElement>(null);
  const bg = useRef<HTMLCanvasElement>(null);
  const fg = useRef<HTMLCanvasElement>(null);
  const loupe = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const busy = useRef(false);
  const queued = useRef<number | null>(null);
  const current = useRef(0);
  const [shown, setShown] = useState(0);
  const [fit, setFit] = useState<(typeof FITS)[number]>("Tailored");
  const [added, setAdded] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const loaded = useStore((s) => s.loaded);
  const add = useStore((s) => s.add);
  const setDrawer = useStore((s) => s.setDrawer);
  const look = LOOKS[shown];

  /* ---------- WebGL stage ---------- */
  useEffect(() => {
    let s: Stage;
    try {
      s = new Stage({ bg: bg.current!, fg: fg.current!, aspect: ASPECT });
    } catch {
      setWebgl(false);
      return;
    }
    stage.current = s;
    if (process.env.NODE_ENV !== "production") (window as unknown as { __stage: Stage }).__stage = s;
    const fromHash = LOOKS.findIndex((l) => `#${l.id}` === location.hash);
    const first = fromHash >= 0 ? fromHash : 0;
    current.current = first;
    setShown(first);
    s.setTint(LOOKS[first].tint);
    s.load(src(LOOKS[first])).then((t) => s.set(t));
    // warm the cache for the rest
    LOOKS.forEach((l, i) => i !== first && setTimeout(() => s.load(src(l)).catch(() => {}), 400 + i * 120));
    const ro = new ResizeObserver(() => {
      const r = root.current!.getBoundingClientRect();
      s.resize(r.width, r.height);
    });
    ro.observe(root.current!);
    s.start();
    return () => {
      ro.disconnect();
      s.dispose();
      stage.current = null;
    };
  }, []);

  /* ---------- intro, once the loader lifts ---------- */
  useEffect(() => {
    if (!loaded) return;
    const r = root.current!;
    const tl = gsap.timeline({ delay: 0.1 });
    if (stage.current) tl.to(stage.current.uniforms.uIntro, { value: 1, duration: 2.4, ease: "power2.inOut" }, 0);
    tl.fromTo(r.querySelectorAll(".fr-word .ch"), { yPercent: 110 }, { yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.045 }, 0.5)
      .fromTo(r.querySelectorAll(".fr-index li"), { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.9, ease: "power3.out", stagger: 0.05 }, 0.9)
      .fromTo(r.querySelectorAll(".fr-info .in"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.07 }, 1.1)
      .fromTo(r.querySelectorAll(".fr-hint, .fr-count"), { opacity: 0 }, { opacity: 1, duration: 1 }, 1.6);
    return () => {
      tl.kill();
    };
  }, [loaded]);

  /* ---------- changing the look ---------- */
  const go = useCallback((i: number) => {
    const n = (i + LOOKS.length) % LOOKS.length;
    if (n === current.current) return;
    if (busy.current) {
      queued.current = n;
      return;
    }
    busy.current = true;
    current.current = n;
    const r = root.current!;
    const s = stage.current;
    const next = LOOKS[n];
    history.replaceState(null, "", `#${next.id}`);
    setAdded(false);
    const out = gsap.timeline();
    out.to(r.querySelectorAll(".fr-word .ch"), { yPercent: -110, duration: 0.55, ease: "power3.in", stagger: 0.025 }, 0);
    out.to(r.querySelectorAll(".fr-info .in"), { opacity: 0, y: -14, duration: 0.4, ease: "power2.in", stagger: 0.03 }, 0);
    const dress = (s ? s.load(src(next)) : Promise.resolve(null)).then((tex) => {
      if (!s || !tex) return;
      s.prepare(tex);
      s.setTint(next.tint);
      return new Promise<void>((res) =>
        gsap.fromTo(s.uniforms.uP, { value: 0 }, { value: 1, duration: 1.5, ease: "power2.inOut", onComplete: () => (s.commit(), res()) }),
      );
    });
    out.add(() => setShown(n));
    Promise.all([dress, out.then()]).then(() => {
      busy.current = false;
      if (queued.current !== null) {
        const q = queued.current;
        queued.current = null;
        go(q);
      }
    });
  }, []);

  // after React swaps the text, bring the new words in
  useLayoutEffect(() => {
    const r = root.current;
    if (!r || !busy.current) return;
    gsap.fromTo(r.querySelectorAll(".fr-word .ch"), { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.04, delay: 0.15 });
    gsap.fromTo(r.querySelectorAll(".fr-info .in"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.06, delay: 0.35 });
  }, [shown]);

  // let other sections ask for a look (the rail below, deep links)
  useEffect(() => {
    const onTry = (e: Event) => go((e as CustomEvent<number>).detail);
    addEventListener("mizaj:try", onTry);
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      const r = root.current!.getBoundingClientRect();
      if (r.bottom < innerHeight * 0.4) return;
      if (e.key === "ArrowRight") go(current.current + 1);
      if (e.key === "ArrowLeft") go(current.current - 1);
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("mizaj:try", onTry);
      removeEventListener("keydown", onKey);
    };
  }, [go]);

  /* ---------- pointer: light, lean, drag, swipe, inspect ---------- */
  useEffect(() => {
    const el = root.current!;
    const lp = loupe.current!;
    let down: { x: number; y: number; t: number; id: number } | null = null;
    let holdTimer = 0;
    let inspecting = false;
    let frameBase = 0;

    const toLocal = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height, r };
    };
    const showLoupe = (e: PointerEvent) => {
      const s = stage.current;
      if (!s) return;
      const box = s.screenRect();
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const u = (x - box.x) / box.w;
      const v = (y - box.y) / box.h;
      const Z = 2.4;
      gsap.set(lp, { x, y });
      lp.style.backgroundImage = `url(${src(LOOKS[current.current])})`;
      lp.style.backgroundSize = `${box.w * Z}px ${box.h * Z}px`;
      lp.style.backgroundPosition = `${-(u * box.w * Z) + 110}px ${-(v * box.h * Z) + 110}px`;
    };
    const move = (e: PointerEvent) => {
      const s = stage.current;
      const p = toLocal(e);
      if (s && !inspecting) s.target.set(p.x, p.y);
      if (inspecting) showLoupe(e);
      if (down && !inspecting && e.pointerId === down.id) {
        const dx = e.clientX - down.x;
        if (Math.abs(dx) > 8) clearTimeout(holdTimer);
        const l = LOOKS[current.current];
        if (s && l.frames?.length) {
          const k = Math.round(frameBase + dx / 14);
          const f = ((k % l.frames.length) + l.frames.length) % l.frames.length;
          s.load(l.frames[f]).then((t) => s.set(t));
        } else if (s) {
          s.drag = gsap.utils.clamp(-0.55, 0.55, dx * 0.0035);
        }
      }
    };
    const start = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button, a, input, .fr-info, .fr-index")) return;
      down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      frameBase = 0;
      holdTimer = window.setTimeout(() => {
        inspecting = true;
        el.classList.add("inspecting");
        stage.current?.target.set(0.5, 0.5);
        showLoupe(e);
        gsap.fromTo(lp, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" });
      }, 220);
    };
    const end = (e: PointerEvent) => {
      clearTimeout(holdTimer);
      const s = stage.current;
      if (inspecting) {
        inspecting = false;
        el.classList.remove("inspecting");
        gsap.to(lp, { scale: 0.4, opacity: 0, duration: 0.25 });
      } else if (down) {
        const dx = e.clientX - down.x;
        const dt = performance.now() - down.t;
        const l = LOOKS[current.current];
        if (!l.frames?.length && Math.abs(dx) > 70 && dt < 600) go(current.current + (dx < 0 ? 1 : -1));
      }
      if (s) gsap.to(s, { drag: 0, duration: 1.2, ease: "elastic.out(1, 0.5)" });
      down = null;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", start);
    addEventListener("pointerup", end);
    addEventListener("pointercancel", end);
    const leave = () => stage.current?.target.set(0.5, 0.5);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", start);
      removeEventListener("pointerup", end);
      removeEventListener("pointercancel", end);
      el.removeEventListener("pointerleave", leave);
    };
  }, [go]);

  const onAdd = () => {
    add({ productId: look.id, fit, shade: "" });
    setAdded(true);
  };

  return (
    <section id="fitting" className={`fr ${webgl ? "" : "no-webgl"}`} ref={root} aria-label="The Fitting Room">
      <canvas ref={bg} className="fr-bg" aria-hidden="true" />
      <div className="fr-word" aria-hidden="true">
        <span className="line" style={{ ["--len" as string]: look.word.length }}>
          <Letters text={look.word} />
        </span>
      </div>
      {!webgl && <img className="fr-fallback" src={src(look)} alt="" />}
      <canvas ref={fg} className="fr-fg" data-cursor={look.frames?.length ? "Drag" : "Hold"} aria-hidden="true" />
      <div className="fr-loupe" ref={loupe} aria-hidden="true" />

      <nav className="fr-index" aria-label="Choose a look">
        <p className="eyebrow">The Fitting Room</p>
        <ol>
          {LOOKS.map((l, i) => (
            <li key={l.id}>
              <button className={i === shown ? "on" : ""} onClick={() => go(i)} aria-current={i === shown} data-cursor="Try on">
                <span className="no">{l.no}</span>
                <span className="nm">{l.name}</span>
                <img src={thumb(l)} alt="" loading="lazy" />
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="fr-count" aria-hidden="true">
        <b>{look.no}</b> / {String(LOOKS.length).padStart(2, "0")}
      </div>

      <div className="fr-info" aria-live="polite">
        <p className="in eyebrow">{look.occasion}</p>
        <h1 className="in">{look.name}</h1>
        <p className="in line">{look.line}</p>
        <ul className="in chips">
          {look.fabrics.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <div className="in fits" role="radiogroup" aria-label="Fit">
          {FITS.map((f) => (
            <button key={f} role="radio" aria-checked={fit === f} className={fit === f ? "on" : ""} onClick={() => setFit(f)}>
              {f}
            </button>
          ))}
        </div>
        <div className="in ctas">
          <button className="btn ghost" onClick={onAdd} data-cursor="Add">
            {added ? "Added to fitting list" : "Add to fitting list"}
          </button>
          <button className="btn solid" onClick={() => (onAdd(), setDrawer(true))} data-cursor="Book">
            Book a fitting
          </button>
        </div>
        <p className="in small">Made to measure in your choice of fabric and colour. Every piece is stitched for you.</p>
      </div>

      <div className="fr-arrows">
        <button onClick={() => go(current.current - 1)} aria-label="Previous look" data-cursor="Prev">
          ←
        </button>
        <button onClick={() => go(current.current + 1)} aria-label="Next look" data-cursor="Next">
          →
        </button>
      </div>
      <p className="fr-hint">{look.frames?.length ? "Drag to turn" : "Move to light the fabric"} · Hold to see the detail · ← → to change</p>
    </section>
  );
}
