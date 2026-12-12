"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PRODUCTS, STORES } from "@/lib/products";
import { useStore } from "@/lib/store";
import type { Weave } from "@/three/fabric";

const ClothScene = dynamic(() => import("@/three/ClothScene"), { ssr: false });

const MANIFESTO =
  "For fifteen years Mizaj has dressed grooms across South India. Nothing is made off the peg. Every suit, sherwani and bandhgala is cut for one person, in our own atelier.";

export function Manifesto() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const words = root.current!.querySelectorAll(".w");
    const tw = gsap.to(words, {
      opacity: 1,
      stagger: 0.05,
      ease: "none",
      scrollTrigger: { trigger: root.current!.querySelector("p"), start: "top 80%", end: "bottom 45%", scrub: true },
    });
    const nums = root.current!.querySelectorAll<HTMLElement>("[data-n]");
    const sts = Array.from(nums).map((el) => {
      const o = { v: 0 };
      const to = Number(el.dataset.n);
      return gsap.to(o, {
        v: to,
        duration: 1.8,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%" },
        onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString("en-IN") + (el.dataset.suf ?? "")),
      });
    });
    return () => {
      tw.scrollTrigger?.kill();
      tw.kill();
      sts.forEach((s) => s.kill());
    };
  }, []);
  return (
    <section className="paper sec manifesto" ref={root}>
      <div className="eyebrow">The house</div>
      <p>
        {MANIFESTO.split(" ").map((w, i) => (
          <span key={i} className="w">
            {w}{" "}
          </span>
        ))}
      </p>
      <div className="stats">
        <div>
          <b data-n="15">0</b>
          <span>years of tailoring</span>
        </div>
        <div>
          <b data-n="80" data-suf="+">0</b>
          <span>tailors in-house</span>
        </div>
        <div>
          <b data-n="18000">0</b>
          <span>sq. ft. atelier</span>
        </div>
        <div>
          <b>5–14</b>
          <span>days from fitting to finish</span>
        </div>
        <div className="src">Figures from the current mizaj.com.</div>
      </div>
    </section>
  );
}

const FABRICS: { name: string; note: string; weave: Weave; colors: string[] }[] = [
  { name: "Wool twill", note: "Suits and three-pieces. Holds a sharp line.", weave: "twill", colors: ["#1d2a4f", "#3a3c43", "#16171b", "#6b6a63"] },
  { name: "Velvet", note: "Dinner jackets for winter evenings.", weave: "velvet", colors: ["#5d1a2b", "#14233f", "#1e3d31", "#111114"] },
  { name: "Jacquard", note: "Sherwanis and bandhgalas with woven pattern.", weave: "jacquard", colors: ["#ece2cb", "#c8b28a", "#7c1b25", "#1f37b5"] },
  { name: "Linen blend", note: "Light blazers for day functions.", weave: "plain", colors: ["#d8cdb8", "#9aa79a", "#b9c3d6", "#efece6"] },
];

export function Fabrics() {
  const [fi, setFi] = useState(0);
  const [ci, setCi] = useState(0);
  const f = FABRICS[fi];
  return (
    <section className="fabrics" id="fabrics">
      <div className="txt">
        <div className="eyebrow" style={{ color: "#a99c8f" }}>
          The cloth
        </div>
        <h2>
          Feel it <em className="s">before</em> you choose it.
        </h2>
        <p className="lede">Move your cursor through the fabric. In store you choose from hundreds of colours; these four families cover most occasions.</p>
        <div className="flist">
          {FABRICS.map((x, i) => (
            <button
              key={x.name}
              aria-pressed={i === fi}
              onClick={() => {
                setFi(i);
                setCi(0);
              }}
              data-cursor="Select"
            >
              <span>
                <b>{x.name}</b>
                <small>{x.note}</small>
              </span>
              <span className="chips" aria-hidden="true">
                {x.colors.map((c) => (
                  <i key={c} style={{ background: c }} />
                ))}
              </span>
            </button>
          ))}
        </div>
        <div className="colours" role="group" aria-label="Colour">
          {f.colors.map((c, i) => (
            <button key={c} className="sw" aria-pressed={i === ci} aria-label={`Colour ${i + 1}`} onClick={() => setCi(i)}>
              <i style={{ background: c }} />
            </button>
          ))}
        </div>
      </div>
      <div className="stage" data-cursor="Touch">
        <ClothScene color={f.colors[ci]} weave={f.weave} />
        <div className="hint">Move through the fabric</div>
      </div>
    </section>
  );
}

const STEPS = [
  { k: "Step one", t: "Consult", d: "Visit a store or shop over a video call. Talk through the occasion, the cut and the cloth." },
  { k: "Step two", t: "Measure", d: "A tailor takes your full set of measurements and notes how you like a jacket to sit." },
  { k: "Step three", t: "Craft", d: "Your pattern is cut and stitched in our 18,000 sq. ft. facility by a team of more than 80 tailors." },
  { k: "Step four", t: "Fit", d: "Ready in 5 to 14 days, with an express service when the date is close. Alterations are free for 3 months." },
];

export function Process() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const track = root.current!.querySelector<HTMLElement>(".track")!;
    const tw = gsap.to(track, {
      x: () => -(track.scrollWidth - innerWidth),
      ease: "none",
      scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
    });
    return () => {
      tw.scrollTrigger?.kill();
      tw.kill();
    };
  }, []);
  return (
    <section className="paper process" ref={root} id="made-to-measure">
      <div className="stick">
        <div className="head">
          <div>
            <div className="eyebrow">Made to measure</div>
            <h2>
              How a suit <em className="s">becomes</em> yours
            </h2>
          </div>
        </div>
        <div className="track">
          {STEPS.map((s) => (
            <article className="step" key={s.t}>
              <span className="k">{s.k}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </article>
          ))}
        </div>
        <div className="src">Timings and figures from the current mizaj.com.</div>
      </div>
    </section>
  );
}

export function Stores() {
  return (
    <section className="stores sec" id="stores">
      <div className="eyebrow">Stores</div>
      <h2>
        Come in for a <em className="s">fitting.</em>
      </h2>
      <div className="slist">
        {STORES.map((s) => (
          <div className="srow" key={s.city}>
            <b>{s.city}</b>
            <span>{s.areas.join(" · ")}</span>
          </div>
        ))}
      </div>
      <div className="contact">
        <a className="pill" href="tel:+918144110110" data-cursor="Call">
          Call +91 81441 10110
        </a>
        <a className="pill ghost" href="https://wa.me/918925852234" data-cursor="Chat">
          WhatsApp +91 89258 52234
        </a>
        <a className="pill ghost" href="mailto:customercare@mizaj.com" data-cursor="Write">
          customercare@mizaj.com
        </a>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="ftr">
      <div className="cols">
        <div>
          <b>Mizaj International Pvt. Ltd.</b>
          Nawab Habibullah Avenue, Nungambakkam
          <br />
          Chennai 600 006
        </div>
        <div>
          <b>Shop</b>
          <a href="#rail">The Rail</a>
          <br />
          <a href="#fabrics">Fabrics</a>
          <br />
          <a href="#made-to-measure">Made to measure</a>
        </div>
        <div>
          <b>Also</b>
          Video call shopping
          <br />
          Dubai · United Kingdom
        </div>
      </div>
      <div className="mega" aria-hidden="true">
        MIZAJ
      </div>
      <div className="legal">
        <span>© 2026 Mizaj. Design prototype.</span>
        <span>Garments are modelled in 3D as placeholders for real product scans.</span>
      </div>
    </footer>
  );
}

const STORE_OPTIONS = STORES.slice(0, 6).flatMap((s) => s.areas.map((a) => `${s.city} — ${a}`)).concat("Video call shopping");

export function Drawer() {
  const { items, drawer, setDrawer, remove, clear } = useStore();
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (!drawer) setSent(false);
  }, [drawer]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [setDrawer]);
  return (
    <>
      <div className={`scrim ${drawer ? "on" : ""}`} onClick={() => setDrawer(false)} />
      <aside className={`drawer ${drawer ? "on" : ""}`} aria-label="Fitting list" aria-hidden={!drawer} inert={!drawer}>
        <div className="dh">
          <h3>Fitting list</h3>
          <button className="rb" onClick={() => setDrawer(false)} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="db">
          {items.length === 0 && !sent && <p className="empty">Nothing here yet. Open a garment on the rail, choose a fit and add it.</p>}
          {items.map((it) => {
            const p = PRODUCTS.find((x) => x.id === it.productId);
            if (!p) return null;
            return (
              <div className="item" key={it.key}>
                <i style={{ background: p.spec.color }} />
                <div>
                  <b>{p.name}</b>
                  <small>
                    {it.fit} fit · {it.shade}
                  </small>
                </div>
                <button onClick={() => remove(it.key)} aria-label={`Remove ${p.name}`}>
                  Remove
                </button>
              </div>
            );
          })}
          {sent ? (
            <div className="ok" role="status">
              <b>Request noted.</b>
              <br />
              This is a prototype, so nothing was sent. On the live site the chosen store will call to confirm your slot.
            </div>
          ) : (
            <form
              className="book"
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
                clear();
              }}
            >
              <b>Book a fitting</b>
              <label>
                Name
                <input required autoComplete="name" />
              </label>
              <label>
                Phone
                <input required type="tel" autoComplete="tel" />
              </label>
              <label>
                Store
                <select>
                  {STORE_OPTIONS.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
              <label>
                Preferred date
                <input type="date" />
              </label>
              <button className="go">Request fitting (demo)</button>
            </form>
          )}
        </div>
      </aside>
    </>
  );
}
