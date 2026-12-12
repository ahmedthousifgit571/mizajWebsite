"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { FITS, PRODUCTS } from "@/lib/products";
import { useStore } from "@/lib/store";
import { getLenis } from "./Chrome";
import type { RailControl } from "@/three/RailScene";

const RailScene = dynamic(() => import("@/three/RailScene"), { ssr: false });
const SHADES: [string, number][] = [["As shown", 0], ["Lighter", 0.18], ["Deeper", -0.3]];
const shadeOf = (hex: string, k: number) => {
  const c = new THREE.Color(hex);
  return "#" + (k >= 0 ? c.lerp(new THREE.Color("#ffffff"), k) : c.multiplyScalar(1 + k)).getHexString();
};

export default function Rail() {
  const root = useRef<HTMLElement>(null);
  const ctl = useRef<RailControl>({ progress: 0, velocity: 0, focus: -1, spin: 0, turned: false, hovered: -1, moved: false });
  const st = useRef<ScrollTrigger | null>(null);
  const [focus, setFocusIdx] = useState(-1);
  const [now, setNow] = useState(0);
  const [turned, setTurned] = useState(false);
  const [colors, setColors] = useState<Record<number, string>>({});
  const [fit, setFit] = useState<string | null>(null);
  const [shade, setShade] = useState("As shown");
  const [err, setErr] = useState("");
  const [added, setAdded] = useState(false);
  const add = useStore((s) => s.add);
  const setDrawer = useStore((s) => s.setDrawer);
  const n = PRODUCTS.length;

  // page scroll drives the rail
  useEffect(() => {
    st.current = ScrollTrigger.create({
      trigger: root.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (s) => {
        ctl.current.progress = s.progress;
        const i = Math.round(s.progress * (n - 1));
        setNow((p) => (p === i ? p : i));
        gsap.set(root.current!.querySelector(".prog b"), { width: `${s.progress * 100}%` });
      },
    });
    return () => st.current?.kill();
  }, [n]);

  const scrollToIndex = useCallback(
    (i: number) => {
      const s = st.current;
      if (!s) return;
      const y = s.start + ((s.end - s.start) * Math.max(0, Math.min(n - 1, i))) / (n - 1);
      const l = getLenis();
      if (l) l.scrollTo(y, { duration: 1.2 });
      else scrollTo({ top: y, behavior: "smooth" });
    },
    [n],
  );

  const openFocus = useCallback((i: number) => {
    ctl.current.focus = i;
    ctl.current.spin = 0;
    setFocusIdx(i);
    setFit(null);
    setShade("As shown");
    setErr("");
    getLenis()?.stop();
    history.replaceState(null, "", `#${PRODUCTS[i].id}`);
  }, []);
  const closeFocus = useCallback(() => {
    const i = ctl.current.focus;
    ctl.current.focus = -1;
    setFocusIdx(-1);
    getLenis()?.start();
    history.replaceState(null, "", "#rail");
    if (i > -1) scrollToIndex(i);
  }, [scrollToIndex]);

  // deep link: /#midnight-navy opens that garment
  useEffect(() => {
    const id = location.hash.slice(1);
    const i = PRODUCTS.findIndex((p) => p.id === id);
    if (i > -1) {
      const t = setTimeout(() => {
        root.current?.scrollIntoView();
        openFocus(i);
      }, 3400);
      return () => clearTimeout(t);
    }
  }, [openFocus]);

  // drag: horizontal movement scrolls the page (so the rail and scroll stay in sync); in focus it spins the garment
  useEffect(() => {
    const el = root.current!.querySelector<HTMLElement>(".stick")!;
    let down = false, sx = 0, sy = 0, lx = 0, v = 0, lt = 0, axis: "x" | "y" | null = null;
    const pxPerProgress = () => {
      const s = st.current!;
      return s.end - s.start;
    };
    const worldPx = () => innerHeight / (2 * 3.7 * Math.tan((15 * Math.PI) / 180));
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button, a, input, label")) return;
      down = true; axis = null; sx = lx = e.clientX; sy = e.clientY; v = 0; lt = performance.now();
      ctl.current.moved = false;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - lx;
      if (!axis) {
        if (Math.abs(e.clientX - sx) > 6) axis = "x";
        else if (Math.abs(e.clientY - sy) > 6) axis = "y";
      }
      if (axis !== "x") return;
      ctl.current.moved = true;
      const now = performance.now();
      v = dx / Math.max(1, now - lt);
      lt = now; lx = e.clientX;
      if (ctl.current.focus > -1) {
        ctl.current.spin += dx * 0.012;
        return;
      }
      const s = st.current!;
      const len = (n - 1) * 0.86;
      const dProg = -dx / worldPx() / len;
      const l = getLenis();
      const y = Math.max(s.start, Math.min(s.end, (l ? l.scroll : scrollY) + dProg * pxPerProgress()));
      if (l) l.scrollTo(y, { immediate: true });
      else scrollTo(0, y);
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      if (axis === "x" && ctl.current.focus < 0 && Math.abs(v) > 0.05) {
        const s = st.current!;
        const len = (n - 1) * 0.86;
        const l = getLenis();
        const glide = (-v * 420) / worldPx() / len * pxPerProgress();
        const y = Math.max(s.start, Math.min(s.end, (l ? l.scroll : scrollY) + glide));
        if (l) l.scrollTo(y, { duration: 1.1 });
      }
      setTimeout(() => (ctl.current.moved = false), 30);
    };
    el.addEventListener("pointerdown", onDown);
    addEventListener("pointermove", onMove);
    addEventListener("pointerup", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onUp);
    };
  }, [n]);

  // keyboard: arrows move along the rail / between garments in focus, Escape closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, select, textarea")) return;
      const r = root.current!.getBoundingClientRect();
      const inView = r.top <= 1 && r.bottom >= innerHeight - 1;
      const f = ctl.current.focus;
      if (f > -1) {
        if (e.key === "Escape") closeFocus();
        if (e.key === "ArrowRight") openFocus((f + 1) % n);
        if (e.key === "ArrowLeft") openFocus((f - 1 + n) % n);
        return;
      }
      if (!inView) return;
      const i = Math.round(ctl.current.progress * (n - 1));
      if (e.key === "ArrowRight") { e.preventDefault(); scrollToIndex(i + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); scrollToIndex(i - 1); }
      if (e.key === "Enter") openFocus(i);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [closeFocus, openFocus, scrollToIndex, n]);

  useEffect(() => {
    ctl.current.turned = turned;
  }, [turned]);

  // panel entrance
  useEffect(() => {
    if (focus < 0) return;
    const p = root.current!.querySelector(".panel");
    if (p) gsap.fromTo(p.children, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.05, delay: 0.25 });
    const w = root.current!.querySelector(".bigword");
    if (w) gsap.fromTo(w, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 0.08, duration: 1.4, ease: "expo.out" });
  }, [focus]);

  const pickShade = (name: string, k: number) => {
    setShade(name);
    if (focus > -1) setColors((c) => ({ ...c, [focus]: shadeOf(PRODUCTS[focus].spec.color, k) }));
  };
  const addItem = (book: boolean) => {
    if (focus < 0) return;
    if (!fit) {
      setErr("Choose a fit first.");
      return;
    }
    add({ productId: PRODUCTS[focus].id, fit, shade });
    setErr("");
    if (book) {
      closeFocus();
      setDrawer(true);
    } else {
      setAdded(true);
      setTimeout(() => setAdded(false), 1600);
    }
  };

  const p = focus > -1 ? PRODUCTS[focus] : null;
  const cur = PRODUCTS[now];
  return (
    <section className={`rail ${p ? "focused" : ""}`} id="rail" ref={root} style={{ height: `${100 + (n - 1) * 42}vh` }} aria-label="The Rail">
      <div className="stick" data-cursor={p ? undefined : "Drag"}>
        <RailScene ctl={ctl} onPick={openFocus} colors={colors} />
        <div className="title">
          <h2>The Rail</h2>
          <p>Drag to explore — hover to turn — click to discover</p>
        </div>
        <div className="foot">
          <div className="now" aria-live="polite">
            <small>
              {String(now + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} · {cur.category}
            </small>
            {cur.name}
          </div>
          <div className="prog" aria-hidden="true">
            <b />
          </div>
          <button className="rb hide-sm" aria-pressed={turned} onClick={() => setTurned((t) => !t)}>
            {turned ? "Show fronts" : "Show backs"}
          </button>
          <button className="rb" aria-label="Previous garment" onClick={() => scrollToIndex(now - 1)}>
            ←
          </button>
          <button className="rb" aria-label="Next garment" onClick={() => scrollToIndex(now + 1)}>
            →
          </button>
          <button className="rb" onClick={() => openFocus(now)}>
            Open
          </button>
        </div>
        {p && (
          <div style={{ color: p.ink, ["--panel-bg" as string]: p.bg }}>
            <div className="bigword" aria-hidden="true">
              {p.word}
            </div>
            <div className="pnav">
              <button className="rb" onClick={closeFocus}>
                ← Back to the rail
              </button>
              <span style={{ display: "flex", gap: 8 }}>
                <button className="rb" aria-label="Previous garment" onClick={() => openFocus((focus - 1 + n) % n)}>
                  ←
                </button>
                <button className="rb" aria-label="Next garment" onClick={() => openFocus((focus + 1) % n)}>
                  →
                </button>
              </span>
            </div>
            <div className="panel" role="dialog" aria-label={p.name}>
              <div className="cat">
                {p.category} · made to measure
              </div>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <div className="meta">
                <span>{p.occasion}</span>
                <span>Price on consultation</span>
              </div>
              <fieldset>
                <legend>Fit</legend>
                <div className="opts">
                  {FITS.map((f) => (
                    <label key={f}>
                      <input type="radio" name="fit" checked={fit === f} onChange={() => setFit(f)} />
                      <span>
                        <em>{f}</em>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>Shade</legend>
                <div className="opts">
                  {SHADES.map(([name, k]) => (
                    <label key={name}>
                      <input type="radio" name="shade" checked={shade === name} onChange={() => pickShade(name, k)} />
                      <span>
                        <i className="dot" style={{ background: shadeOf(p.spec.color, k) }} />
                        <em>{name}</em>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="err" aria-live="polite">
                {err}
              </div>
              <div className="cta">
                <button className="btn solid" onClick={() => addItem(false)} data-cursor="Add">
                  <em>{added ? "Added ✓" : "Add to fitting list"}</em>
                </button>
                <button className="btn" onClick={() => addItem(true)} data-cursor="Book">
                  Book a fitting
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
