"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LOOKS, FITS } from "@/lib/looks";
import { useStore } from "@/lib/store";
import { getLenis } from "@/components/Chrome";
import { ATTIRE } from "@/site/content";

gsap.registerPlugin(ScrollTrigger);

const N = LOOKS.length;
const TAU = Math.PI * 2;
const wrap = (v: number) => ((v % N) + N) % N;
/** Shortest signed step from one place on the ring to another */
const ringDelta = (from: number, to: number) => {
  let d = wrap(to - from);
  if (d > N / 2) d -= N;
  return d;
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const FIT_NOTE: Record<(typeof FITS)[number], string> = { Slim: "Close to the body", Tailored: "Shaped, easy", Classic: "Relaxed, roomy" };

export const showOnRail = (i: number, worn = true) => {
  const go = () => dispatchEvent(new CustomEvent("mizaj:rail", { detail: { i, worn } }));
  const l = getLenis();
  if (l) l.scrollTo("#rail", { duration: 1.3, onComplete: go });
  else {
    document.getElementById("rail")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(go, 700);
  }
};

/**
 * The looks, standing on a turning ring. The model in front is full size and sharp;
 * the others step back, shrink and soften as they go round. Drag, swipe or use the arrows to turn it,
 * click a model to bring it to the front, click the front model to open it, and add it to the fitting list.
 */
export default function Lookbook() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const figs = useRef<HTMLButtonElement[]>([]);
  const cache = useRef<{ f: string; z: number; o: string; pe: string }[]>([]);
  // live motion state, read every frame
  const m = useRef({ rot: -4, vel: 0, open: 0, focus: 0, drag: false, moved: false, hover: false, inView: false, last: 0 });
  const tween = useRef<gsap.core.Tween | null>(null);
  const frontRef = useRef(wrap(-4));
  const openRef = useRef<number | null>(null);

  const [front, setFront] = useState(() => wrap(-4));
  const [openI, setOpenI] = useState<number | null>(null);
  const [fit, setFit] = useState<(typeof FITS)[number]>("Tailored");
  const [added, setAdded] = useState(false);
  const [flights, setFlights] = useState<{ key: number; i: number; from: DOMRect }[]>([]);
  const add = useStore((s) => s.add);
  const setDrawer = useStore((s) => s.setDrawer);

  /* ---------- turning ---------- */
  const go = useCallback((target: number, dur?: number) => {
    const s = m.current;
    tween.current?.kill();
    const d = Math.abs(target - s.rot);
    s.last = performance.now();
    tween.current = gsap.to(s, { rot: target, duration: dur ?? Math.min(2, 0.9 + d * 0.16), ease: "power3.inOut" });
  }, []);
  const step = useCallback((dir: number) => go(Math.round(m.current.rot) + dir), [go]);
  const bring = useCallback(
    (i: number) => {
      const base = Math.round(m.current.rot);
      go(base + ringDelta(base, i));
    },
    [go],
  );

  /* ---------- open / close ---------- */
  const openLook = useCallback(
    (i: number) => {
      const s = m.current;
      s.focus = i;
      openRef.current = i;
      setOpenI(i);
      setAdded(false);
      bring(i);
      gsap.to(s, { open: 1, duration: 1.1, ease: "expo.inOut", overwrite: "auto" });
      requestAnimationFrame(() =>
        gsap.fromTo(
          root.current!.querySelectorAll(".lc-panel .in"),
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.05, ease: "power3.out", delay: 0.35 },
        ),
      );
    },
    [bring],
  );
  const closeLook = useCallback(() => {
    openRef.current = null;
    setOpenI(null);
    m.current.last = performance.now();
    gsap.to(m.current, { open: 0, duration: 1, ease: "expo.inOut", overwrite: "auto" });
  }, []);
  const switchLook = useCallback(
    (dir: number) => {
      const i = wrap(Math.round(m.current.rot) + dir);
      m.current.focus = i;
      openRef.current = i;
      setOpenI(i);
      setAdded(false);
      step(dir);
      gsap.fromTo(root.current!.querySelectorAll(".lc-panel .in"), { opacity: 0, x: dir * 16 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.03, ease: "power3.out", delay: 0.2 });
    },
    [step],
  );

  /* ---------- add to the fitting list, with the bag ---------- */
  const addLook = useCallback(
    (i: number) => {
      const img = figs.current[i]?.querySelector("img");
      if (!img) return;
      setFlights((f) => [...f, { key: Date.now(), i, from: img.getBoundingClientRect() }]);
      setAdded(true);
      setTimeout(() => setAdded(false), 2600);
    },
    [],
  );
  const landed = useCallback(
    (key: number, i: number) => {
      add({ productId: LOOKS[i].id, fit, shade: "" });
      setFlights((f) => f.filter((x) => x.key !== key));
      const c = document.querySelector<HTMLElement>(".hd-list span");
      if (c) gsap.fromTo(c, { scale: 1.9 }, { scale: 1, duration: 0.9, ease: "elastic.out(1, 0.35)" });
    },
    [add, fit],
  );

  /* ---------- the frame loop: place every model on the ring ---------- */
  useEffect(() => {
    const s = m.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let prev = s.rot;
    let placed = false;
    const tick = (_t: number, dtMs: number) => {
      const el = stage.current;
      if (!el) return;
      const dt = Math.max(dtMs, 1) / 1000;
      s.vel = lerp(s.vel, (s.rot - prev) / dt, 0.3); // looks per second
      prev = s.rot;

      // which look is in front
      const f = wrap(Math.round(s.rot));
      if (f !== frontRef.current) {
        frontRef.current = f;
        setFront(f);
      }

      // turn on by itself while idle and in view
      const now = performance.now();
      if (!reduce && s.inView && !s.drag && !s.hover && openRef.current === null && !tween.current?.isActive() && now - s.last > 4200) step(1);

      if (placed && !s.inView && s.open === 0 && Math.abs(s.vel) < 0.001) return;
      placed = true;

      const W = el.clientWidth;
      const H = el.clientHeight;
      const mobile = W < 900;
      const o = s.open;
      const Rx = Math.min(W * (mobile ? 0.44 : 0.33), 640) * lerp(1, 1.18, o);
      const lift = H * 0.15;
      const shift = mobile ? 0 : -W * 0.16 * o;
      const motion = Math.min(6, Math.abs(s.vel) * 2.2);

      for (let i = 0; i < N; i++) {
        const node = figs.current[i];
        if (!node) continue;
        const a = ((i - s.rot) / N) * TAU;
        const sn = Math.sin(a);
        const t = (Math.cos(a) + 1) / 2; // 1 in front, 0 at the back
        const x = sn * Rx + shift;
        const y = -(1 - t) * lift - (mobile ? o * H * 0.6 : 0);
        let sc = 0.34 + 0.66 * Math.pow(t, 1.8);
        if (mobile) sc *= lerp(1, 0.46, o);
        let op = 0.3 + 0.7 * Math.pow(t, 1.3);
        op *= lerp(1, Math.pow(t, 10), o);
        const blur = (1 - t) * 2.4 + motion * Math.pow(t, 6) + o * (1 - Math.pow(t, 20)) * 2;
        const sat = 0.35 + 0.65 * t;
        node.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), ${y.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
        const c = (cache.current[i] ??= { f: "", z: -1, o: "", pe: "" });
        const fs = `blur(${blur.toFixed(1)}px) saturate(${sat.toFixed(2)})`;
        if (fs !== c.f) node.style.filter = c.f = fs;
        const os = op.toFixed(3);
        if (os !== c.o) node.style.opacity = c.o = os;
        const z = Math.round(t * 100);
        if (z !== c.z) node.style.zIndex = String((c.z = z));
        const pe = op < 0.2 ? "none" : "auto";
        if (pe !== c.pe) node.style.pointerEvents = c.pe = pe;
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [step]);

  /* ---------- in view, and the first turn ---------- */
  useEffect(() => {
    const s = m.current;
    const io = new IntersectionObserver(([e]) => (s.inView = e.isIntersecting), { threshold: 0.25 });
    io.observe(root.current!);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 65%",
        once: true,
        onEnter: () => go(0, 2.4),
      });
      gsap.from(".lc-head > *", { y: 34, opacity: 0, stagger: 0.08, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.from(".lc-fig", { opacity: 0, duration: 1.4, stagger: 0.05, scrollTrigger: { trigger: root.current, start: "top 70%" } });
    }, root);
    return () => {
      io.disconnect();
      ctx.revert();
    };
  }, [go]);

  /* ---------- background and the big word follow the front look ---------- */
  useEffect(() => {
    const r = root.current!;
    gsap.to(r, { backgroundColor: LOOKS[front].wash, duration: 1.1, ease: "power2.out", overwrite: "auto" });
    gsap.fromTo(r.querySelectorAll(".lc-word .ch"), { yPercent: 100 }, { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.025 });
  }, [front]);

  /* ---------- drag / swipe / sideways wheel / keys ---------- */
  useEffect(() => {
    const el = stage.current!;
    const s = m.current;
    let x0 = 0;
    let r0 = 0;
    let lastX = 0;
    let lastT = 0;
    let v = 0;
    let id: number | null = null;
    const spacing = () => (TAU * Math.min(el.clientWidth * (el.clientWidth < 900 ? 0.44 : 0.33), 640)) / N;
    const down = (e: PointerEvent) => {
      if (openRef.current !== null || e.button !== 0) return;
      id = e.pointerId;
      tween.current?.kill();
      s.drag = true;
      s.moved = false;
      x0 = lastX = e.clientX;
      lastT = performance.now();
      r0 = s.rot;
      v = 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x0;
      if (Math.abs(dx) > 6) s.moved = true;
      const now = performance.now();
      v = lerp(v, (e.clientX - lastX) / Math.max(1, now - lastT), 0.5);
      lastX = e.clientX;
      lastT = now;
      s.rot = r0 - dx / spacing();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null;
      s.drag = false;
      s.last = performance.now();
      if (s.moved) go(Math.round(s.rot - (v * 1000 * 0.35) / spacing()));
    };
    let snap: ReturnType<typeof setTimeout>;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || openRef.current !== null) return;
      e.preventDefault();
      tween.current?.kill();
      s.rot += e.deltaX / spacing();
      s.last = performance.now();
      clearTimeout(snap);
      snap = setTimeout(() => go(Math.round(s.rot), 0.8), 140);
    };
    const key = (e: KeyboardEvent) => {
      const r = root.current!.getBoundingClientRect();
      if (r.bottom < innerHeight * 0.4 || r.top > innerHeight * 0.6) return;
      if ((e.target as HTMLElement).closest("input, select, textarea")) return;
      if (openRef.current !== null) {
        if (e.key === "Escape") closeLook();
        if (e.key === "ArrowRight") switchLook(1);
        if (e.key === "ArrowLeft") switchLook(-1);
        return;
      }
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    el.addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    addEventListener("keydown", key);
    return () => {
      el.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
      removeEventListener("keydown", key);
      clearTimeout(snap);
    };
  }, [go, step, closeLook, switchLook]);

  const onFig = (i: number) => {
    if (m.current.moved) return;
    if (openRef.current !== null) {
      if (i !== openRef.current) switchLook(ringDelta(openRef.current, i) > 0 ? 1 : -1);
      return;
    }
    if (Math.abs(ringDelta(m.current.rot, i)) < 0.5) openLook(i);
    else bring(i);
  };

  const look = LOOKS[front];
  const sel = openI !== null ? LOOKS[openI] : null;

  return (
    <section id="looks" ref={root} className={`lc ${openI !== null ? "is-open" : ""}`} aria-label="The looks">
      <div className="lc-head">
        <div>
          <p className="eyebrow">Men&apos;s attire</p>
          <h2>
            Ten looks. <em>Made for you.</em>
          </h2>
        </div>
        <p className="lede">Be your best on the best day of your life. We deliver custom wedding attire on time, every time, with a flawless fit. Turn the ring and click a look to open it.</p>
      </div>

      <div className="lc-word" aria-hidden="true" key={look.word}>
        {[...look.word].map((c, i) => (
          <span className="ch" key={i}>
            {c}
          </span>
        ))}
      </div>

      <div className="lc-stage" ref={stage}>
        <div className="lc-floor" aria-hidden="true" />
        {LOOKS.map((l, i) => (
          <button
            key={l.id}
            className={`lc-fig ${i === front ? "front" : ""}`}
            ref={(el) => {
              if (el) figs.current[i] = el;
            }}
            onClick={() => onFig(i)}
            onPointerEnter={(e) => e.pointerType === "mouse" && (m.current.hover = true)}
            onPointerLeave={() => (m.current.hover = false)}
            data-cursor={openI !== null ? (i === openI ? undefined : "Next") : i === front ? "Open" : "Turn"}
            aria-label={i === front ? `${l.name}: open` : `Bring ${l.name} to the front`}
            tabIndex={i === front ? 0 : -1}
          >
            <img src={`looks/${l.id}.webp`} alt={`${l.name} worn by a model`} draggable={false} />
          </button>
        ))}
      </div>

      <div className="lc-bar" aria-hidden={openI !== null}>
        <div className="lc-now" key={look.id}>
          <b>
            {look.no} / {String(N).padStart(2, "0")}
          </b>
          <div>
            <span>{look.name}</span>
            <small>{look.occasion}</small>
          </div>
        </div>
        <p className="lc-hint">Drag to turn · Click to open</p>
        <div className="lc-ctl">
          <button className="rnd" onClick={() => step(-1)} aria-label="Previous look" data-cursor="Prev">
            ←
          </button>
          <button className="rnd" onClick={() => step(1)} aria-label="Next look" data-cursor="Next">
            →
          </button>
          <button className="btn blue" onClick={() => addLook(front)} data-cursor="Add">
            {added && openI === null ? "Added ✓" : "Add to fitting list"}
          </button>
        </div>
      </div>

      <aside className="lc-panel" aria-hidden={!sel} inert={!sel} data-lenis-prevent>
        {sel && openI !== null && (
          <div className="lp">
            <div className="in lp-top">
              <span className="lp-no">
                <em>N°</em>
                {sel.no}
                <small>of {String(N).padStart(2, "0")}</small>
              </span>
              <button className="lp-close" onClick={closeLook} data-cursor="Back">
                All looks <i aria-hidden="true">✕</i>
              </button>
            </div>
            <p className="in lp-occ">{sel.occasion.replace(" · ", " — ")}</p>
            <h3 className="in lp-name">{sel.name}</h3>
            <p className="in lp-line">{ATTIRE[sel.id] ?? sel.line}</p>
            <dl className="in lp-spec">
              <div>
                <dt>Fabric</dt>
                <dd>{sel.fabrics.join(", ")}</dd>
              </div>
              <div>
                <dt>Made</dt>
                <dd>To your measurements</dd>
              </div>
              <div>
                <dt>Price</dt>
                <dd>On consultation</dd>
              </div>
              <div>
                <dt>Fitting</dt>
                <dd>In store or on a video call</dd>
              </div>
            </dl>
            <div className="in lp-fit">
              <span className="lbl">Fit</span>
              <div className="lp-fits" role="radiogroup" aria-label="Fit">
                {FITS.map((f) => (
                  <button key={f} role="radio" aria-checked={fit === f} className={fit === f ? "on" : ""} onClick={() => setFit(f)}>
                    {f}
                  </button>
                ))}
                <i className="bar" aria-hidden="true" style={{ transform: `translateX(${FITS.indexOf(fit) * 100}%)` }} />
              </div>
              <em className="lp-note" key={fit}>
                {FIT_NOTE[fit]}
              </em>
            </div>
            <button className={`in lp-add ${added ? "done" : ""}`} onClick={() => addLook(openI)} data-cursor="Add">
              <span>{added ? "Added to your list" : "Add to fitting list"}</span>
              <span className="p" aria-hidden="true">
                {added ? "✓" : "+"}
              </span>
            </button>
            <button className="in lp-book" onClick={() => setDrawer(true)} data-cursor="Book">
              Book a fitting <i aria-hidden="true">→</i>
            </button>
            <nav className="in lp-pn" aria-label="Other looks">
              <button onClick={() => switchLook(-1)}>← {LOOKS[wrap(openI - 1)].name}</button>
              <button onClick={() => showOnRail(openI)} data-cursor="View" className="mid">
                On the rail
              </button>
              <button onClick={() => switchLook(1)}>{LOOKS[wrap(openI + 1)].name} →</button>
            </nav>
          </div>
        )}
      </aside>

      {flights.map((f) => (
        <BagFlight key={f.key} i={f.i} from={f.from} onLand={() => landed(f.key, f.i)} />
      ))}
    </section>
  );
}

/**
 * The add-to-list moment: a Mizaj bag rises at the model's feet, a copy of the look shrinks and slips into it,
 * the bag settles with a bounce, then flies in an arc to the fitting list counter in the header.
 */
function BagFlight({ i, from, onLand }: { i: number; from: DOMRect; onLand: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const land = useRef(onLand);
  useEffect(() => {
    land.current = onLand;
  });

  const bw = Math.max(170, Math.min(300, from.width * 0.72, innerWidth * 0.42));
  const bh = bw * 1.18;
  const cx = Math.min(innerWidth - bw / 2 - 16, from.left + from.width * 0.62);
  const bottom = Math.min(from.bottom + bh * 0.04, innerHeight - 16);
  const bx = cx - bw / 2;
  const by = bottom - bh;

  useEffect(() => {
    const q = gsap.utils.selector(box.current);
    const parts = q(".bf-part");
    const look = q(".bf-look");
    const target = document.querySelector(".hd-list span")?.getBoundingClientRect();
    const tx = target ? target.left + target.width / 2 : innerWidth - 60;
    const ty = target ? target.top + target.height / 2 : 30;
    // the copy of the look ends up small, standing in the mouth of the bag
    const s = (bw * 0.56) / from.width;
    const lh = from.height * s;
    const dx = bx + bw / 2 - (from.left + from.width / 2);
    const dy = by + bh * 0.3 - lh / 2 - (from.top + from.height / 2);
    const tl = gsap.timeline({ onComplete: () => land.current() });
    tl.fromTo(parts, { y: bh * 0.6, scale: 0.4, opacity: 0, rotation: -6 }, { y: 0, scale: 1, opacity: 1, rotation: 0, duration: 0.7, ease: "back.out(1.7)", transformOrigin: "50% 100%" })
      .fromTo(look, { opacity: 0.9 }, { x: dx, y: dy, scale: s, duration: 0.85, ease: "power3.inOut" }, 0.05)
      .to(look, { y: dy + bh * 0.62, duration: 0.42, ease: "power2.in" })
      .to(look, { opacity: 0, duration: 0.12 }, ">-0.08")
      .to(parts, { scaleY: 0.86, scaleX: 1.08, duration: 0.14, ease: "power2.out" }, "<-0.04")
      .to(parts, { scaleY: 1, scaleX: 1, duration: 0.7, ease: "elastic.out(1, 0.35)" })
      .addLabel("fly", "-=0.4")
      .to(parts, { x: tx - (bx + bw / 2), duration: 0.95, ease: "power2.in" }, "fly")
      .to(parts, { y: ty - (by + bh / 2), duration: 0.95, ease: "power3.inOut" }, "fly")
      .to(parts, { scale: 0.1, rotation: 14, transformOrigin: "50% 50%", duration: 0.95, ease: "power2.in" }, "fly")
      .to(parts, { opacity: 0, duration: 0.18 }, "fly+=0.8");
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pos = { left: bx, top: by, width: bw, height: bh };
  return createPortal(
    <div className="bagfly" ref={box} aria-hidden="true">
      {/* back of the bag: handle and the opening */}
      <svg className="bf-part" style={pos} viewBox="0 0 120 142">
        <path d="M40 36 C40 6, 80 6, 80 36" fill="none" stroke="#b39466" strokeWidth="3" strokeLinecap="round" />
        <path d="M14 32 H106 L104 40 H16 Z" fill="#c9bfae" />
      </svg>
      <img className="bf-look" src={`looks/${LOOKS[i].id}.webp`} alt="" style={{ left: from.left, top: from.top, width: from.width, height: from.height }} />
      {/* front of the bag */}
      <svg className="bf-part" style={pos} viewBox="0 0 120 142">
        <defs>
          <linearGradient id="bfg" x1="0" x2="1">
            <stop offset="0" stopColor="#f7f2e9" />
            <stop offset="1" stopColor="#e2d9c9" />
          </linearGradient>
        </defs>
        <path d="M12 36 H108 L114 138 Q60 144 6 138 Z" fill="url(#bfg)" stroke="rgba(20,20,20,.1)" />
        <path d="M44 36 C44 12, 76 12, 76 36" fill="none" stroke="#c7a873" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="44" cy="40" r="2.4" fill="#8f7550" />
        <circle cx="76" cy="40" r="2.4" fill="#8f7550" />
        <text x="60" y="94" textAnchor="middle" fill="#1428a0" fontSize="15" letterSpacing="5" fontFamily="Georgia, serif">
          MIZAJ
        </text>
        <text x="60" y="110" textAnchor="middle" fill="#8f8a82" fontSize="5.5" letterSpacing="2.4" fontFamily="Arial, sans-serif">
          MADE TO MEASURE
        </text>
      </svg>
    </div>,
    document.body,
  );
}
