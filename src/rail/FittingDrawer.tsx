"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { LOOKS, STORES, WHATSAPP_NUMBER, CONTACT_URL } from "@/lib/looks";
import { useStore } from "@/lib/store";
import { getLenis } from "@/components/Chrome";

const GROUPS = STORES.map((s) => ({ city: s.city, areas: s.areas.filter((a) => !a.includes(".")) }))
  .filter((g) => g.areas.length)
  .concat({ city: "Online", areas: ["Video call"] });
const label = (city: string, area: string) => (city === "Online" ? area : `${city}, ${area}`);
const TIMES = ["Morning", "Afternoon", "Evening"] as const;

interface Day {
  key: string;
  wd: string;
  d: number;
  m: string;
  text: string;
}

function nextDays(): Day[] {
  const out: Day[] = [];
  const t = new Date();
  for (let i = 1; i <= 14; i++) {
    const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i);
    out.push({
      key: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`,
      wd: d.toLocaleDateString("en-GB", { weekday: "short" }),
      d: d.getDate(),
      m: d.toLocaleDateString("en-GB", { month: "short" }),
      text: d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }),
    });
  }
  return out;
}

/** A styled store picker, grouped by city */
function StorePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("pointerdown", away);
    addEventListener("keydown", key);
    return () => {
      removeEventListener("pointerdown", away);
      removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <div className={`fd-sel ${open ? "open" : ""}`} ref={ref}>
      <button type="button" className="fd-sel-btn" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="fd-fl">Store</span>
        <span className="v">{value}</span>
        <i aria-hidden="true" />
      </button>
      <div className="fd-sel-list" role="listbox" aria-label="Store" data-lenis-prevent>
        {GROUPS.map((g) => (
          <div key={g.city} className="grp">
            <p>{g.city}</p>
            {g.areas.map((a) => {
              const v = label(g.city, a);
              return (
                <button
                  type="button"
                  role="option"
                  aria-selected={v === value}
                  key={a}
                  className={v === value ? "on" : ""}
                  onClick={() => {
                    onChange(v);
                    setOpen(false);
                  }}
                >
                  {a}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/** The fitting list: the looks you've picked, then a short booking request */
export function Drawer() {
  const { items, drawer, setDrawer, remove } = useStore();
  const [msg, setMsg] = useState<string | null>(null);
  const [store, setStore] = useState(label(GROUPS[0].city, GROUPS[0].areas[0]));
  // the next two weeks, worked out when the drawer opens so the dates are always current
  const days = useMemo(() => (drawer ? nextDays() : []), [drawer]);
  const [day, setDay] = useState("flex");
  const [time, setTime] = useState<(typeof TIMES)[number] | "">("");
  const [copied, setCopied] = useState(false);
  const body = useRef<HTMLDivElement>(null);

  // a finished request is cleared once the drawer closes
  useEffect(
    () =>
      useStore.subscribe((s, p) => {
        if (p.drawer && !s.drawer) {
          setMsg(null);
          setCopied(false);
        }
      }),
    [],
  );

  useEffect(() => {
    // freeze the page behind the drawer so the wheel scrolls the list, not the site
    const l = getLenis();
    if (drawer) l?.stop();
    else l?.start();
    document.documentElement.classList.toggle("drawer-open", drawer);
    if (drawer && body.current) {
      gsap.fromTo(body.current.querySelectorAll(".fd-rise"), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.05, ease: "power3.out", delay: 0.2, clearProps: "transform,opacity" });
    }
  }, [drawer]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && !document.querySelector(".fd-sel.open") && setDrawer(false);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [setDrawer]);

  const when = day === "flex" ? "Flexible" : days.find((d) => d.key === day)?.text ?? "Flexible";

  return (
    <>
      <div className={`scrim ${drawer ? "on" : ""}`} onClick={() => setDrawer(false)} />
      <aside className={`drawer fd ${drawer ? "on" : ""}`} aria-label="Fitting list" aria-hidden={!drawer} inert={!drawer}>
        <header className="fd-head">
          <div>
            <p className="fd-kick">Mizaj · Made to measure</p>
            <h3>
              Your fitting list<sup>{String(items.length).padStart(2, "0")}</sup>
            </h3>
          </div>
          <button className="fd-close" onClick={() => setDrawer(false)} aria-label="Close the fitting list">
            <i aria-hidden="true">✕</i>
          </button>
        </header>

        <div className="db fd-body" ref={body} data-lenis-prevent>
          <section className="fd-list">
            {items.length === 0 ? (
              <div className="fd-empty fd-rise">
                <p>Nothing on your list yet.</p>
                <a
                  href="#looks"
                  onClick={() => setDrawer(false)}
                >
                  Browse the ten looks <span aria-hidden="true">→</span>
                </a>
              </div>
            ) : (
              items.map((it, n) => {
                const l = LOOKS.find((x) => x.id === it.productId);
                if (!l) return null;
                return (
                  <article className="fd-item fd-rise" key={it.key}>
                    <span className="no">{String(n + 1).padStart(2, "0")}</span>
                    <img src={`looks/thumbs/${l.id}.webp`} alt="" />
                    <div>
                      <b>{l.name}</b>
                      <small>
                        {it.fit} fit <span>·</span> {l.occasion.split(" · ")[0]}
                      </small>
                    </div>
                    <button onClick={() => remove(it.key)} aria-label={`Remove ${l.name}`}>
                      Remove
                    </button>
                  </article>
                );
              })
            )}
          </section>

          {msg ? (
            <section className="fd-ok fd-rise" role="status">
              <p className="fd-step">Ready</p>
              <h4>Your request is written.</h4>
              <p className="fd-note">Copy it and send it to us, or open the contact page.</p>
              <pre>{msg}</pre>
              <div className="fd-ok-row">
                <button
                  type="button"
                  className="fd-go"
                  onClick={() => {
                    navigator.clipboard?.writeText(msg).then(() => setCopied(true));
                  }}
                >
                  <span>{copied ? "Copied" : "Copy request"}</span>
                  <span aria-hidden="true">{copied ? "✓" : "⧉"}</span>
                </button>
                <a className="fd-link" href={CONTACT_URL} target="_blank" rel="noreferrer">
                  Open the contact page <span aria-hidden="true">↗</span>
                </a>
              </div>
            </section>
          ) : (
            <form
              className="fd-book"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                const looks = items.map((it) => `${LOOKS.find((l) => l.id === it.productId)?.name} (${it.fit})`).join(", ") || "Not sure yet";
                const text = `Hi Mizaj, I'd like to book a fitting.\nName: ${f.get("name")}\nPhone: ${f.get("phone")}\nWhere: ${store}\nDate: ${when}${time ? `, ${time.toLowerCase()}` : ""}\nLooks: ${looks}`;
                if (WHATSAPP_NUMBER) window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
                else setMsg(text);
              }}
            >
              <div className="fd-rise">
                <p className="fd-step">Book a fitting</p>
                <h4>Come in and be measured.</h4>
                <p className="fd-note">Tell us who you are, where and when. We&apos;ll prepare the request for you to send.</p>
              </div>

              <label className="fd-field fd-rise">
                <input name="name" required autoComplete="name" placeholder=" " />
                <span className="fd-fl">Your name</span>
              </label>
              <label className="fd-field fd-rise">
                <input name="phone" required type="tel" autoComplete="tel" placeholder=" " />
                <span className="fd-fl">Phone or WhatsApp</span>
              </label>

              <div className="fd-rise">
                <StorePicker value={store} onChange={setStore} />
              </div>

              <div className="fd-rise fd-when">
                <span className="fd-lbl">When</span>
                <div className="fd-days" data-lenis-prevent role="radiogroup" aria-label="Day">
                  <button type="button" role="radio" aria-checked={day === "flex"} className={`flex ${day === "flex" ? "on" : ""}`} onClick={() => setDay("flex")}>
                    <small>Any</small>
                    <b>—</b>
                    <small>day</small>
                  </button>
                  {days.map((d) => (
                    <button type="button" role="radio" aria-checked={day === d.key} key={d.key} className={day === d.key ? "on" : ""} onClick={() => setDay(d.key)} aria-label={d.text}>
                      <small>{d.wd}</small>
                      <b>{d.d}</b>
                      <small>{d.m}</small>
                    </button>
                  ))}
                </div>
                <div className="fd-times" role="radiogroup" aria-label="Time of day">
                  {TIMES.map((t) => (
                    <button type="button" role="radio" aria-checked={time === t} key={t} className={time === t ? "on" : ""} onClick={() => setTime((x) => (x === t ? "" : t))}>
                      {t}
                    </button>
                  ))}
                </div>
                <p className="fd-sum">
                  {when}
                  {time ? `, ${time.toLowerCase()}` : ""}
                </p>
              </div>

              <button className="fd-go fd-rise">
                <span>{WHATSAPP_NUMBER ? "Send on WhatsApp" : "Prepare my request"}</span>
                <span aria-hidden="true">→</span>
              </button>
            </form>
          )}
        </div>
      </aside>
    </>
  );
}
