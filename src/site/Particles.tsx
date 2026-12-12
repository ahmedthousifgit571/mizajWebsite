"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type P = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; s: number; k: number; r: number; t: number; w: number };

/**
 * A field of small white shapes (dots, squares, triangles, crosses) heaped into a rolling dune along the bottom of
 * its parent. The heap rises in as the parent scrolls into view, the shapes scatter away from the pointer and spring
 * back, and the whole dune breathes slowly. Drawn on a 2D canvas; it only runs while on screen.
 */
export function ParticleDune({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const host = cv.parentElement!;
    const ctx = cv.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let ps: P[] = [];
    const mouse = { x: -9999, y: -9999, on: false };
    const reveal = { p: still ? 1 : 0 };
    let raf = 0;
    let live = false;
    let t0 = performance.now();

    // the dune's crest, as a share of the height measured from the bottom
    const crest = (x: number) => {
      const u = x / W;
      return 0.36 + 0.09 * Math.sin(u * 5.2 + 0.6) + 0.05 * Math.sin(u * 11.3 + 2.1) + 0.12 * Math.exp(-((u - 0.5) ** 2) / 0.05);
    };

    const build = () => {
      const r = host.getBoundingClientRect();
      W = r.width;
      H = r.height;
      dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      const gap = W < 700 ? 13 : 15.5; // spacing of the loose grid the shapes sit on
      const size = W < 700 ? 3.2 : 4.4;
      ps = [];
      for (let x = gap / 2; x < W; x += gap) {
        const top = H * (1 - crest(x));
        for (let y = H - gap / 2; y > top - gap * 2; y -= gap) {
          // thin out towards the crest so the edge frays instead of ending in a hard line
          const edge = (y - top) / (H - top);
          if (edge < 0 && Math.random() > 0.25) continue;
          if (edge >= 0 && edge < 0.12 && Math.random() > 0.55 + edge * 3) continue;
          const hx = x + (Math.random() - 0.5) * gap * 0.7;
          const hy = y + (Math.random() - 0.5) * gap * 0.7;
          ps.push({ hx, hy, x: hx, y: hy + H * 0.6, vx: 0, vy: 0, s: size * (0.75 + Math.random() * 0.5), k: (Math.random() * 4) | 0, r: Math.random() * Math.PI, t: Math.random(), w: Math.random() * Math.PI * 2 });
        }
      }
    };

    const shape = (p: P) => {
      const { x, y, s, k, r } = p;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(r);
      ctx.beginPath();
      if (k === 0) {
        ctx.arc(0, 0, s * 0.62, 0, Math.PI * 2);
        ctx.fill();
      } else if (k === 1) {
        ctx.fillRect(-s * 0.55, -s * 0.55, s * 1.1, s * 1.1);
      } else if (k === 2) {
        ctx.moveTo(0, -s * 0.75);
        ctx.lineTo(s * 0.7, s * 0.5);
        ctx.lineTo(-s * 0.7, s * 0.5);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.moveTo(-s * 0.7, 0);
        ctx.lineTo(s * 0.7, 0);
        ctx.moveTo(0, -s * 0.7);
        ctx.lineTo(0, s * 0.7);
        ctx.stroke();
      }
      ctx.restore();
    };

    const frame = (now: number) => {
      const time = (now - t0) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.6;
      const R = W < 700 ? 90 : 150;
      const pr = reveal.p;
      for (const p of ps) {
        // each shape arrives at its own moment as the section scrolls in
        const a = gsap.utils.clamp(0, 1, (pr - p.t * 0.55) / 0.45);
        if (a <= 0) continue;
        const lift = (1 - a) ** 2 * H * 0.5;
        const breathe = still ? 0 : Math.sin(time * 0.9 + p.hx * 0.006 + p.w) * 3;
        const tx = p.hx;
        const ty = p.hy + lift + breathe;
        // springs home, and is pushed away by the pointer
        let fx = (tx - p.x) * 0.06;
        let fy = (ty - p.y) * 0.06;
        if (mouse.on) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R * R) {
            const d = Math.sqrt(d2) || 1;
            const f = (1 - d / R) ** 2 * 9;
            fx += (dx / d) * f;
            fy += (dy / d) * f;
          }
        }
        p.vx = (p.vx + fx) * 0.82;
        p.vy = (p.vy + fy) * 0.82;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vx * 0.04;
        ctx.globalAlpha = Math.min(1, a * 1.4);
        shape(p);
      }
      ctx.globalAlpha = 1;
      if (live) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (live) return;
      live = true;
      t0 = performance.now() - 1000;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      live = false;
      cancelAnimationFrame(raf);
    };

    build();
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "100px" });
    io.observe(host);
    const ro = new ResizeObserver(() => {
      const r = host.getBoundingClientRect();
      if (Math.abs(r.width - W) > 2 || Math.abs(r.height - H) > 40) build();
    });
    ro.observe(host);
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.on = true;
    };
    const leave = () => (mouse.on = false);
    // touch: a finger scatters the shapes where it lands and as it slides (the page still scrolls normally)
    let lift = 0;
    const touch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      const r = cv.getBoundingClientRect();
      mouse.x = t.clientX - r.left;
      mouse.y = t.clientY - r.top;
      mouse.on = true;
      clearTimeout(lift);
    };
    const untouch = () => {
      clearTimeout(lift);
      lift = window.setTimeout(() => (mouse.on = false), 350);
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("touchstart", touch, { passive: true });
    host.addEventListener("touchmove", touch, { passive: true });
    host.addEventListener("touchend", untouch);
    host.addEventListener("touchcancel", untouch);
    const st = still
      ? null
      : gsap.to(reveal, { p: 1, ease: "none", scrollTrigger: { trigger: host, start: "top 85%", end: "top 5%", scrub: 0.6 } });
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("touchstart", touch);
      host.removeEventListener("touchmove", touch);
      host.removeEventListener("touchend", untouch);
      host.removeEventListener("touchcancel", untouch);
      clearTimeout(lift);
      st?.scrollTrigger?.kill();
      st?.kill();
    };
  }, []);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
