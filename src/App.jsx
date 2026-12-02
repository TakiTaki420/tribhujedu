import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import {
  SITE,
  LINKS,
  HERO,
  ABOUT,
  NUMBERS,
  MILESTONES,
  GALLERY,
  FOUNDERS,
  STUDENTS,
  ROLL_CALL,
  CHANNELS,
  NEXT,
} from "./content.js";
import { triClip, irisClip, coverRadius, createTriangleField, triangleBurst } from "./triangles.js";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis = null;
let closeMenu = () => {};
let busy = false;

/* Section-to-section transition: a triangle bursts out from where you
   clicked, the section's name rises, then the triangle opens like a window
   onto the new section. */
const scrollToId = (id, e, label) => {
  const el = id === "top" ? document.body : document.getElementById(id);
  if (!el || busy) return;
  const jump = () => {
    closeMenu();
    if (lenis) {
      lenis.start();
      lenis.scrollTo(id === "top" ? 0 : el, { immediate: true, force: true });
    } else {
      window.scrollTo(0, id === "top" ? 0 : el.getBoundingClientRect().top + window.scrollY);
    }
    ScrollTrigger.update();
  };
  const pt = document.querySelector("[data-pt]");
  if (REDUCED || !pt) return jump();

  busy = true;
  const W = innerWidth, H = innerHeight;
  const ox = e?.clientX ?? W / 2, oy = e?.clientY ?? H / 2;
  const cx = W / 2, cy = H / 2;
  const word = pt.querySelector("[data-pt-word]");
  word.textContent = label || "";
  const chars = new SplitText(word, { type: "chars" }).chars;
  const st = { p: 0 };
  gsap.set(pt, { display: "grid", clipPath: triClip(ox, oy, 0.01) });

  gsap
    .timeline({
      onComplete: () => {
        gsap.set(pt, { display: "none", clipPath: "none" });
        busy = false;
      },
    })
    /* 1. cover: a triangle grows from the click point */
    .to(st, {
      p: 1,
      duration: 0.75,
      ease: "expo.in",
      onUpdate: () => (pt.style.clipPath = triClip(ox, oy, 1 + st.p * coverRadius(W, H, ox, oy), -60 + st.p * 60)),
    })
    .from(chars, { yPercent: 110, duration: 0.6, stagger: 0.025, ease: "expo.out" }, 0.45)
    .from(pt.querySelector(".pt__mark"), { scale: 0.6, autoAlpha: 0, rotation: -120, duration: 0.7, ease: "expo.out" }, 0.4)
    /* 2. jump while covered */
    .add(jump, 0.8)
    /* 3. name leaves, triangle window opens */
    .to(chars, { yPercent: -110, duration: 0.45, stagger: 0.015, ease: "expo.in" }, 1.25)
    .to(pt.querySelector(".pt__mark"), { scale: 1.6, autoAlpha: 0, duration: 0.45, ease: "expo.in" }, 1.25)
    .set(pt, { clipPath: irisClip(W, H, cx, cy, 0.01) }, 1.7)
    .to(
      st,
      {
        p: 0,
        duration: 1.1,
        ease: "expo.inOut",
        onUpdate: () => (pt.style.clipPath = irisClip(W, H, cx, cy, (1 - st.p) * coverRadius(W, H, cx, cy), (1 - st.p) * -120)),
      },
      1.7
    );
};

const isPlaceholder = (v) => !v || String(v).trim().startsWith("[");

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */
function Tri({ className, filled = false }) {
  return (
    <svg className={className} viewBox="0 0 100 90" aria-hidden="true">
      <path
        d="M50 4 L96 86 H4 Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={filled ? 0 : 6}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Arrow({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 19 19 5M8 5h11v11" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

/* Image, or a labelled placeholder while `src` is empty. */
function Media({ image, className = "", reveal = true, axis = "y", alt }) {
  const has = !!image?.src;
  return (
    <div
      className={`media ${className}`}
      data-reveal={reveal ? "" : undefined}
      role={has ? undefined : "img"}
      aria-label={has ? undefined : `Placeholder: ${image?.label || "photo"}`}
    >
      <div className="media__inner" style={axis === "x" ? { inset: "0 -10%" } : undefined}>
        {has ? (
          <img src={image.src} alt={alt || image.label || ""} loading="lazy" decoding="async" />
        ) : (
          <div className="ph" />
        )}
      </div>
      {!has && (
        <>
          <Tri className="ph__mark" />
          <div className="ph__label">
            <span className="mono">Photo · {image?.label}</span>
            {image?.hint && <span className="ph__hint">{image.hint}</span>}
          </div>
        </>
      )}
    </div>
  );
}

function Head({ title, aside, id }) {
  return (
    <div className="head">
      <h2 className="head__title" data-split id={id}>
        {title}
      </h2>
      {aside && (
        <p className="head__aside" data-fade>
          {aside}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chrome: loader, nav, menu, cursor                                   */
/* ------------------------------------------------------------------ */
function Loader() {
  return (
    <div className="loader" aria-hidden="true">
      <div className="loader__inner">
        <svg className="loader__tri" viewBox="0 0 100 90">
          <path d="M50 4 L96 86 H4 Z" pathLength="1" />
        </svg>
        <span className="bn" style={{ fontSize: "1.5rem" }}>
          {SITE.bangla}
        </span>
      </div>
      <span className="loader__word mono">{SITE.name} · {SITE.city}</span>
      <span className="loader__count">0</span>
    </div>
  );
}

const MENU = [
  { id: "about", label: "About" },
  { id: "year", label: "This year" },
  { id: "founders", label: "Founders" },
  { id: "students", label: "Students" },
  { id: "follow", label: "Follow" },
  { id: "contact", label: "Contact" },
];

function Nav({ open, setOpen }) {
  return (
    <>
      <header className="nav" data-nav>
        <a
          href="#top"
          className="nav__brand"
          onClick={(e) => {
            e.preventDefault();
            scrollToId("top", e, SITE.name);
          }}
        >
          <svg viewBox="0 0 100 90" aria-hidden="true" className="nav__logo">
            <defs>
              <clipPath id="nav-fill">
                <rect x="0" y="0" width="100" height="90" data-nav-fill />
              </clipPath>
            </defs>
            <path d="M50 4 L96 86 H4 Z" fill="none" stroke="currentColor" strokeWidth="8" strokeLinejoin="round" />
            <path d="M50 4 L96 86 H4 Z" fill="currentColor" clipPath="url(#nav-fill)" />
          </svg>
          {SITE.name}
        </a>
        <div className="nav__right">
          <span className="nav__meta mono">IBA admission prep · {SITE.city}</span>
          <button
            className="menu-btn mono"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen(!open)}
          >
            {open ? "Close" : "Menu"}
            <span className="menu-btn__lines" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>
      <nav className="menu" id="menu" aria-label="Main" data-menu>
        <ul className="menu__list">
          {MENU.map((m) => (
            <li key={m.id}>
              <a
                className="menu__link"
                href={`#${m.id}`}
                tabIndex={open ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(m.id, e, m.label);
                }}
              >
                {m.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="menu__foot mono">
          <a href={LINKS.whatsapp} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>
            WhatsApp {LINKS.whatsappLabel}
          </a>
          <a href={`mailto:${LINKS.email}`} tabIndex={open ? 0 : -1}>
            {LINKS.email}
          </a>
        </div>
      </nav>
    </>
  );
}

function Cursor() {
  return (
    <>
      <div className="cursor is-hidden" data-cursor-el aria-hidden="true">
        <svg className="cursor__tri" viewBox="0 0 100 90" data-cursor-tri>
          <path d="M50 4 L96 86 H4 Z" />
        </svg>
        <span />
      </div>
      <div className="burst-layer" data-burst aria-hidden="true" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */
function Hero() {
  return (
    <section className="hero wrap" id="top">
      <canvas className="hero__field" aria-hidden="true" data-hero-tri data-hero-field />
      <div className="hero__grid">
        <h1 className="hero__title" data-hero-title>
          <span className="line-mask">
            <span data-hero-line>{HERO.lineA}</span>
          </span>
          <span className="line-mask">
            <span data-hero-line className="muted">
              {HERO.lineB}
            </span>
          </span>
        </h1>
        <Media image={HERO.image} className="hero__image" reveal={false} />
      </div>
      <div className="hero__foot" data-hero-foot>
        <p className="hero__sub">{HERO.sub}</p>
        <button className="hero__scroll mono" onClick={(e) => scrollToId("about", e, "About")}>
          <i aria-hidden="true" />
          Scroll to see the year
        </button>
      </div>
    </section>
  );
}

function Manifesto() {
  const [m, e, an] = ABOUT.sides;
  return (
    <section className="manifesto tone-deep" id="about" data-tone="deep" data-about>
      <div className="manifesto__pin wrap">
        <h2 className="manifesto__title" data-about-title>
          {ABOUT.title}
        </h2>
        <svg className="manifesto__tri" viewBox="-90 -10 580 400" role="img" aria-label={`A triangle with three sides: ${ABOUT.sides.join(", ")}`}>
          <path className="tri-fill" d="M200 20 L380 330 L20 330 Z" data-tri-fill />
          <path className="tri-side" d="M20 330 L200 20" pathLength="1" data-side />
          <path className="tri-side" d="M200 20 L380 330" pathLength="1" data-side />
          <path className="tri-side" d="M380 330 L20 330" pathLength="1" data-side />
          <text x="96" y="168" textAnchor="end" data-side-label>{m}</text>
          <text x="304" y="168" textAnchor="start" data-side-label>{e}</text>
          <text x="200" y="378" textAnchor="middle" data-side-label>{an}</text>
        </svg>
        <div className="manifesto__foot" data-about-foot>
          <p className="manifesto__line">{ABOUT.line}</p>
          <span className="bn manifesto__bn" lang="bn">{SITE.bangla}</span>
        </div>
      </div>
    </section>
  );
}

function Numbers() {
  return (
    <section className="numbers wrap" aria-label="Tribhuj in numbers">
      <div className="numbers__grid">
        {NUMBERS.map((n) => (
          <div className="number" key={n.label} data-fade>
            <span className="number__value" data-count={n.value} data-display={n.display}>
              {n.display}
            </span>
            <span className="number__label">{n.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Year() {
  return (
    <section className="year tone-deep" id="year" data-tone="deep" data-year>
      <div className="year__pin">
        <div className="wrap mono" style={{ display: "flex", justifyContent: "space-between", width: "100%", color: "var(--on-deep-soft)" }}>
          <span>The year so far</span>
          <span>{MILESTONES.length} things</span>
        </div>
        <div className="year__track" data-year-track>
          <div className="year__intro">
            <h2 data-split>Twenty twenty six, so far.</h2>
            <p data-fade>
              A quiz, two free live sessions, two masterclasses, two batches, free mocks and a
              lot of video. Keep scrolling.
            </p>
          </div>
          {MILESTONES.map((m, i) => (
            <article className="ms" key={i}>
              <Media image={m.image} className="ms__media" axis="x" reveal={false} />
              <div>
                <div className="ms__top mono">
                  <span>{m.kind}</span>
                  <span>{m.date}</span>
                </div>
                <h3 className="ms__title">{m.title}</h3>
                <p className="ms__body">{m.body}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="year__bar" aria-hidden="true">
          <span data-year-bar />
        </div>
      </div>
    </section>
  );
}

function Gallery() {
  const cols = [[], [], []];
  GALLERY.forEach((g, i) => cols[i % 3].push(g));
  return (
    <section className="gallery" id="moments" aria-label="Moments">
      <h2 className="gallery__statement" data-drift aria-label="Moments">
        Moments, kept.
      </h2>
      <div className="wrap">
        <div className="gallery__cols">
          {cols.map((col, ci) => (
            <div className="gallery__col" key={ci} data-speed={[0.06, -0.08, 0.12][ci]}>
              {col.map((g, gi) => (
                <Media key={gi} image={g} className={`g-${g.size}`} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Founders() {
  const [lead, ...co] = FOUNDERS;
  return (
    <section className="founders wrap" id="founders">
      <Head
        title="Three people. One triangle."
        aside="Tribhuj was started by one person and held up by two more. Every side matters."
      />
      <div className="lead">
        <Media image={lead.image} className="lead__media" />
        <div>
          <span className="lead__role mono" data-fade>
            {lead.role}
          </span>
          <h3 className="lead__name" data-split>
            {lead.name}
          </h3>
          <p className="lead__line" data-fade>
            {lead.line}
          </p>
          <div className="lead__ranks" data-fade>
            <div>
              <b>8th</b>
              <span className="mono">DU IBA</span>
            </div>
            <div>
              <b>35th</b>
              <span className="mono">DU C Unit</span>
            </div>
          </div>
        </div>
      </div>
      <div className="co">
        {co.map((f, i) => (
          <article className="co__item" key={i}>
            <Media image={f.image} className="co__media" />
            <div data-fade>
              <span className="mono" style={{ color: "var(--emerald)" }}>
                {f.role}
              </span>
              <h3 className="co__name">{f.name}</h3>
              <p className="co__line">{f.line}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Students() {
  const names = [...ROLL_CALL, ...ROLL_CALL];
  return (
    <section className="students tone-deep" id="students" data-tone="deep">
      <div className="wrap">
        <Head
          title="The first ones."
          aside="Every new thing needs a few people willing to trust it early. These are ours."
        />
        <div className="quotes">
          {STUDENTS.map((s, i) => (
            <figure className="quote" key={i} data-fade style={{ margin: 0 }}>
              <blockquote className="quote__text" style={{ margin: 0 }}>
                {s.quote}
              </blockquote>
              <figcaption className="quote__who">
                <Media image={s.image} className="quote__avatar" reveal={false} />
                <span>
                  {s.name}
                  <small className="mono">{s.detail}</small>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="roll" aria-label="Students who have studied at Tribhuj">
        <div className="roll__track" data-roll>
          {names.map((n, i) => (
            <span key={i} aria-hidden={i >= ROLL_CALL.length ? "true" : undefined}>
              {n}
              <Tri filled />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Channels() {
  return (
    <section className="channels wrap" id="follow" data-channels>
      <Head
        title="Follow along."
        aside="Free lessons, live sessions and announcements go out here first."
      />
      <div className="channels__list">
        {CHANNELS.map((c, i) => {
          const dead = isPlaceholder(c.href);
          return (
            <a
              key={c.name}
              className="channel"
              href={dead ? undefined : c.href}
              target={dead ? undefined : "_blank"}
              rel="noreferrer"
              aria-disabled={dead ? "true" : undefined}
              data-channel={i}
              data-cursor={dead ? undefined : "Open"}
            >
              <span className="channel__name">
                {c.name}
                <Arrow className="channel__arrow" />
              </span>
              <span className="channel__meta mono">{dead ? "Link coming" : c.meta}</span>
            </a>
          );
        })}
      </div>
      <div className="float-img" data-float aria-hidden="true">
        {CHANNELS.map((c, i) => (
          <div key={i} data-float-item={i}>
            <Media image={c.image} reveal={false} className="" />
          </div>
        ))}
      </div>
    </section>
  );
}

function Next() {
  return (
    <section className="next wrap" id="next">
      <Head
        title="What comes next."
        aside="This site is the start. These are being built now and will live here when they're ready."
      />
      <div className="next__list">
        {NEXT.map((n) => (
          <div className="next__item" key={n.title} data-fade>
            <h3 className="next__title">{n.title}</h3>
            <p className="next__body">{n.body}</p>
            {n.href ? (
              <a className="status mono" href={n.href}>
                {n.status}
              </a>
            ) : (
              <span className="status mono">{n.status}</span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="foot tone-deep" id="contact" data-tone="deep" data-foot>
      <div className="wrap">
        <div className="foot__cta">
          <h2 data-split>Preparing for IBA? Talk to us.</h2>
          <div className="foot__btns" data-fade>
            <a className="btn" href={LINKS.whatsapp} target="_blank" rel="noreferrer">
              Message us on WhatsApp
              <Arrow />
            </a>
            <a className="btn btn--ghost" href={`mailto:${LINKS.email}`}>
              Email Tribhuj
            </a>
          </div>
        </div>
        <div className="foot__cols">
          <div>
            <h3>Visit</h3>
            <p>
              Farmgate, Dhaka
              <br />
              Beside Ananda Cinema Hall
            </p>
            <a href={LINKS.maps} target="_blank" rel="noreferrer" style={{ color: "var(--emerald-glow)" }}>
              Open in Google Maps
            </a>
          </div>
          <div>
            <h3>Social</h3>
            <ul>
              <li><a href={LINKS.facebook} target="_blank" rel="noreferrer">Facebook</a></li>
              <li><a href={LINKS.instagram} target="_blank" rel="noreferrer">Instagram</a></li>
              {!isPlaceholder(LINKS.youtube) && (
                <li><a href={LINKS.youtube} target="_blank" rel="noreferrer">YouTube</a></li>
              )}
            </ul>
          </div>
          <div>
            <h3>Contact</h3>
            <ul>
              <li><a href={LINKS.whatsapp} target="_blank" rel="noreferrer">{LINKS.whatsappLabel}</a></li>
              <li><a href={`mailto:${LINKS.email}`}>{LINKS.email}</a></li>
            </ul>
          </div>
          <div>
            <h3>Site</h3>
            <ul>
              {MENU.slice(0, 4).map((m) => (
                <li key={m.id}>
                  <a href={`#${m.id}`} onClick={(e) => { e.preventDefault(); scrollToId(m.id, e, m.label); }}>
                    {m.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="foot__word" aria-hidden="true" data-foot-word>
        {SITE.name.split("").map((c, i) => (
          <span key={i}>{c}</span>
        ))}
      </div>
      <div className="wrap foot__base mono">
        <span>© {SITE.year} {SITE.name}</span>
        <span className="bn" lang="bn">{SITE.bangla}</span>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* App + motion orchestration                                          */
/* ------------------------------------------------------------------ */
export default function App() {
  const root = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuTl = useRef(null);

  closeMenu = () => setMenuOpen(false);

  /* Smooth scroll */
  useEffect(() => {
    if (REDUCED) return;
    lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4) });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenis = null;
    };
  }, []);

  /* Menu open / close */
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", menuOpen);
    if (!menuTl.current) return;
    if (menuOpen) {
      lenis?.stop();
      menuTl.current.timeScale(1).play();
    } else {
      lenis?.start();
      menuTl.current.timeScale(1.4).reverse();
    }
  }, [menuOpen]);

  /* Hero triangle field */
  useEffect(() => {
    const c = root.current?.querySelector("[data-hero-field]");
    if (!c) return;
    return createTriangleField(c, { reduced: REDUCED });
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useGSAP(
    (ctx, contextSafe) => {
      const q = gsap.utils.selector(root);

      /* --- menu timeline: opens as a triangle growing out of the button --- */
      const menuIris = { p: 0 };
      menuTl.current = gsap
        .timeline({ paused: true })
        .set(q("[data-menu]"), { visibility: "visible" })
        .fromTo(
          menuIris,
          { p: 0 },
          {
            p: 1,
            duration: 0.9,
            ease: "expo.inOut",
            onUpdate: () => {
              const m = q("[data-menu]")[0];
              const b = q(".menu-btn__lines")[0].getBoundingClientRect();
              const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
              const R = coverRadius(innerWidth, innerHeight, cx, cy);
              m.style.clipPath = triClip(cx, cy, Math.max(menuIris.p * R, 0.01), 180 - menuIris.p * 180);
            },
          }
        )
        .fromTo(
          q(".menu__link"),
          { yPercent: 110, y: 0 },
          { yPercent: 0, y: 0, duration: 0.8, stagger: 0.05, ease: "expo.out" },
          "-=0.3"
        )
        .fromTo(q(".menu__foot"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, "-=0.5");

      /* --- nav: hide on scroll down, switch colour on deep sections --- */
      const nav = q("[data-nav]")[0];
      ScrollTrigger.create({
        start: 120,
        end: "max",
        onUpdate: (self) => nav.classList.toggle("is-hidden", self.direction === 1 && !document.documentElement.classList.contains("menu-open")),
      });
      q("[data-tone='deep']").forEach((sec) =>
        ScrollTrigger.create({
          trigger: sec,
          start: "top 36px",
          end: "bottom 36px",
          toggleClass: { targets: nav, className: "is-on-deep" },
          refreshPriority: -10,
        })
      );

      if (REDUCED) {
        q("[data-fade], [data-split], [data-reveal]").forEach((el) =>
          gsap.from(el, {
            autoAlpha: 0,
            duration: 0.6,
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          })
        );
        document.body.classList.remove("is-loading");
        gsap.set(q(".loader"), { display: "none" });
        return;
      }

      /* Everything that measures text waits for the webfonts. */
      const build = contextSafe(() => {
        /* --- loader + hero intro --- */
        let seen = false;
        try {
          seen = sessionStorage.getItem("tribhuj-intro") === "1";
          sessionStorage.setItem("tribhuj-intro", "1");
        } catch (e) {
          /* storage blocked: just play the intro */
        }

        const heroChars = new SplitText(q("[data-hero-line]"), { type: "words,chars" }).chars;
        gsap.set(q("[data-hero-title], .hero__image, [data-hero-foot], [data-hero-tri]"), { visibility: "visible" });
        const intro = gsap.timeline({
          onStart: () => lenis?.stop(),
          onComplete: () => {
            lenis?.start();
            document.body.classList.remove("is-loading");
            ScrollTrigger.refresh();
          },
        });

        if (!seen) {
          const iris = { p: 0 };
          const counter = { v: 0 };
          const countEl = q(".loader__count")[0];
          intro
            .fromTo(
              q(".loader__tri path"),
              { strokeDasharray: 1, strokeDashoffset: 1 },
              { strokeDashoffset: 0, duration: 1.3, ease: "power2.inOut" },
              0
            )
            .to(
              counter,
              {
                v: 100,
                duration: 1.4,
                ease: "power3.inOut",
                onUpdate: () => (countEl.textContent = Math.round(counter.v)),
              },
              0
            )
            .to(q(".loader__word, .loader__count, .loader__inner .bn"), { autoAlpha: 0, y: -24, duration: 0.4, ease: "power2.in" }, 1.45)
            /* the drawn triangle becomes a window: the site appears through it */
            .to(q(".loader__tri"), { autoAlpha: 0, scale: 1.4, duration: 0.5, ease: "power2.in" }, 1.55)
            .fromTo(
              iris,
              { p: 0 },
              {
                p: 1,
                duration: 1.5,
                ease: "expo.inOut",
                onUpdate: () => {
                  const L = q(".loader")[0];
                  const r = L.querySelector(".loader__tri").getBoundingClientRect();
                  const cx = innerWidth / 2, cy = r.top + r.height * 0.6;
                  const R = coverRadius(innerWidth, innerHeight, cx, cy);
                  L.style.clipPath = irisClip(innerWidth, innerHeight, cx, cy, 30 + iris.p * R, iris.p * -120);
                },
              },
              1.55
            )
            .set(q(".loader"), { display: "none" });
        } else {
          intro.set(q(".loader"), { display: "none" });
        }

        intro
          .from(
            heroChars,
            { yPercent: 115, duration: 1.2, stagger: 0.022, ease: "expo.out" },
            seen ? 0.1 : 2.2
          )
          .fromTo(
            q(".hero__image"),
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" },
            "<0.1"
          )
          .from(q(".hero__image .media__inner"), { scale: 1.35, duration: 1.8, ease: "expo.out" }, "<")
          .from(q("[data-hero-foot] > *"), { autoAlpha: 0, y: 24, duration: 0.9, stagger: 0.08, ease: "expo.out" }, "<0.5")
          .from(q("[data-hero-tri]"), { autoAlpha: 0, duration: 1.6, ease: "power2.out" }, "<-0.6")
          .from(nav, { autoAlpha: 0, y: -12, duration: 0.8, ease: "expo.out" }, "<0.2");

        /* hero leaves */
        gsap.to(q("[data-hero-title]"), {
          yPercent: -35,
          ease: "none",
          scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(q(".hero__image .media__inner"), {
          yPercent: 12,
          ease: "none",
          scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(q("[data-hero-tri]"), {
          yPercent: 20,
          autoAlpha: 0.3,
          ease: "none",
          scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
        });

        /* --- split headings --- */
        q("[data-split]").forEach((el) => {
          const s = new SplitText(el, { type: "lines", mask: "lines" });
          gsap.from(s.lines, {
            yPercent: 105,
            duration: 1.2,
            stagger: 0.08,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });

        /* --- about: the triangle draws one side at a time --- */
        const sides = q("[data-side]");
        const labels = q("[data-side-label]");
        gsap.set(sides, { strokeDasharray: 1, strokeDashoffset: 1 });
        const about = gsap.timeline({
          scrollTrigger: {
            trigger: "[data-about]",
            pin: ".manifesto__pin",
            start: "top top",
            end: "+=160%",
            scrub: 1,
            refreshPriority: 1,
          },
        });
        about.from(q("[data-about-title]"), { autoAlpha: 0, y: 40, duration: 0.6 });
        sides.forEach((side, i) =>
          about
            .to(side, { strokeDashoffset: 0, duration: 1, ease: "power2.inOut" })
            .from(labels[i], { autoAlpha: 0, y: 12, duration: 0.4 }, "-=0.35")
        );
        about
          .from(q("[data-tri-fill]"), { autoAlpha: 0, duration: 0.6 })
          .from(q("[data-about-foot]"), { autoAlpha: 0, y: 24, duration: 0.6 }, "<");

        ScrollTrigger.refresh();
      });

      /* --- logo fills with scroll progress --- */
      gsap.fromTo(
        q("[data-nav-fill]"),
        { attr: { y: 90 } },
        { attr: { y: 0 }, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.4 } }
      );

      /* --- dark sections arrive with a triangular roof that flattens --- */
      q("[data-tone='deep']").forEach((sec) => {
        const roof = { h: 1 };
        const paint = () => {
          const peak = Math.min(innerWidth * 0.22, 320) * roof.h;
          sec.style.clipPath = roof.h <= 0.001
            ? "none"
            : `polygon(0px ${peak}px, 50% 0px, 100% ${peak}px, 100% 100%, 0px 100%)`;
        };
        paint();
        gsap.to(roof, {
          h: 0,
          ease: "power2.out",
          onUpdate: paint,
          scrollTrigger: { trigger: sec, start: "top bottom", end: "top 25%", scrub: true, refreshPriority: 2 },
        });
      });

      /* --- tap / click anywhere: three triangles fly out --- */
      const burstLayer = q("[data-burst]")[0];
      const onDown = (e) => {
        if (e.button > 0) return;
        const deep = nav.classList.contains("is-on-deep");
        triangleBurst(gsap, burstLayer, e.clientX, e.clientY, deep ? "var(--emerald-glow)" : "var(--emerald)");
      };
      window.addEventListener("pointerdown", onDown);

      /* --- fades --- */
      q("[data-fade]").forEach((el) =>
        gsap.from(el, {
          autoAlpha: 0,
          y: 28,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        })
      );

      /* --- image reveals + parallax --- */
      q(".media[data-reveal]").forEach((el) => {
        const inner = el.querySelector(".media__inner");
        gsap.fromTo(
          el,
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.3,
            ease: "expo.inOut",
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
          }
        );
        gsap.fromTo(
          inner,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          }
        );
      });

      /* --- number counters --- */
      q("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        const display = el.dataset.display;
        const suffix = display.replace(/^[\d.]+K?/, "");
        const fmt = (v) => (target >= 1000 ? `${(v / 1000).toFixed(1)}K` : `${Math.round(v)}${suffix}`);
        const o = { v: 0 };
        el.textContent = fmt(0);
        gsap.to(o, {
          v: target,
          duration: 2,
          ease: "expo.out",
          onUpdate: () => (el.textContent = fmt(o.v)),
          onComplete: () => (el.textContent = display),
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      /* --- the year: horizontal pin on wider screens --- */
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const track = q("[data-year-track]")[0];
        const distance = () => track.scrollWidth - window.innerWidth;
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: "[data-year]",
            pin: ".year__pin",
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        gsap.to(q("[data-year-bar]"), {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: "[data-year]", start: "top top", end: () => `+=${distance()}`, scrub: true },
        });
        q(".ms").forEach((card) => {
          gsap.fromTo(
            card.querySelector(".media__inner"),
            { xPercent: 7 },
            {
              xPercent: -7,
              ease: "none",
              scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
            }
          );
          gsap.from(card, {
            autoAlpha: 0.2,
            scale: 0.96,
            ease: "none",
            scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 100%", end: "left 60%", scrub: true },
          });
        });
      });
      mm.add("(max-width: 767px)", () => {
        q(".ms").forEach((card) =>
          gsap.from(card, {
            autoAlpha: 0,
            y: 40,
            duration: 1,
            ease: "expo.out",
            scrollTrigger: { trigger: card, start: "top 88%", once: true },
          })
        );
      });

      /* --- gallery: columns drift at different speeds --- */
      q("[data-speed]").forEach((col) =>
        gsap.fromTo(
          col,
          { yPercent: Number(col.dataset.speed) * 100 },
          {
            yPercent: Number(col.dataset.speed) * -100,
            ease: "none",
            scrollTrigger: { trigger: ".gallery", start: "top bottom", end: "bottom top", scrub: true },
          }
        )
      );
      gsap.fromTo(
        q("[data-drift]"),
        { xPercent: 8 },
        {
          xPercent: -28,
          ease: "none",
          scrollTrigger: { trigger: "[data-drift]", start: "top bottom", end: "bottom top", scrub: true },
        }
      );

      /* --- roll call marquee, reacts to scroll velocity --- */
      const roll = gsap.to(q("[data-roll]"), { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
      let lastDir = 1;
      ScrollTrigger.create({
        trigger: ".students",
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = self.getVelocity();
          lastDir = self.direction;
          gsap.to(roll, { timeScale: lastDir * Math.min(1 + Math.abs(v) / 250, 6), duration: 0.2, overwrite: true });
          gsap.to(roll, { timeScale: lastDir, duration: 1.2, delay: 0.2, ease: "power2.out" });
        },
      });

      /* --- footer wordmark rises letter by letter --- */
      gsap.from(q("[data-foot-word] span"), {
        yPercent: 100,
        stagger: 0.04,
        ease: "none",
        scrollTrigger: { trigger: "[data-foot-word]", start: "top bottom", end: "bottom bottom", scrub: true },
      });

      /* --- pointer niceties (fine pointers only) --- */
      mm.add("(hover: hover) and (pointer: fine)", () => {
        const cur = q("[data-cursor-el]")[0];
        const label = cur.querySelector("span");
        const tri = q("[data-cursor-tri]")[0];
        let lx = 0, ly = 0, ang = 90;
        gsap.set(tri, { transformOrigin: "50% 64%", rotation: ang });
        const cx = gsap.quickTo(cur, "x", { duration: 0.35, ease: "power3.out" });
        const cy = gsap.quickTo(cur, "y", { duration: 0.35, ease: "power3.out" });

        const float = q("[data-float]")[0];
        const fx = gsap.quickTo(float, "x", { duration: 0.7, ease: "power3.out" });
        const fy = gsap.quickTo(float, "y", { duration: 0.7, ease: "power3.out" });

        const move = (e) => {
          cx(e.clientX);
          cy(e.clientY);
          const dx = e.clientX - lx, dy = e.clientY - ly;
          lx = e.clientX;
          ly = e.clientY;
          if (dx * dx + dy * dy > 9) {
            const target = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
            ang += ((((target - ang) % 360) + 540) % 360) - 180;
            gsap.to(tri, { rotation: ang, duration: 0.35, ease: "power3.out", overwrite: true });
          }
          cur.classList.toggle("is-deep", nav.classList.contains("is-on-deep"));
          fx(e.clientX + 32);
          fy(e.clientY - 160);
          const t = e.target.closest?.("[data-cursor]");
          cur.classList.toggle("is-label", !!t);
          if (t) label.textContent = t.dataset.cursor;
          const overLink = e.target.closest?.("a, button");
          cur.classList.toggle("is-hidden", !!overLink && !t);
        };
        window.addEventListener("pointermove", move);

        /* floating preview over channel rows */
        const rows = q("[data-channel]");
        const items = q("[data-float-item]");
        const enter = (i) => {
          items.forEach((it, j) => it.classList.toggle("is-active", j === i));
          gsap.to(float, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "expo.out" });
        };
        const leave = () => gsap.to(float, { autoAlpha: 0, scale: 0.9, duration: 0.25, ease: "power2.out" });
        const handlers = rows.map((r) => {
          const h = () => enter(Number(r.dataset.channel));
          r.addEventListener("pointerenter", h);
          r.addEventListener("pointerleave", leave);
          return [r, h];
        });

        return () => {
          window.removeEventListener("pointermove", move);
          handlers.forEach(([r, h]) => {
            r.removeEventListener("pointerenter", h);
            r.removeEventListener("pointerleave", leave);
          });
        };
      });

      document.fonts.ready.then(build);
      window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
      return () => window.removeEventListener("pointerdown", onDown);
    },
    { scope: root }
  );

  return (
    <div ref={root}>
      <Loader />
      <Cursor />
      <div className="pt" data-pt aria-hidden="true">
        <svg className="pt__mark" viewBox="0 0 100 90">
          <path d="M50 4 L96 86 H4 Z" />
        </svg>
        <span className="pt__word" data-pt-word />
      </div>
      <Nav open={menuOpen} setOpen={setMenuOpen} />
      <main>
        <Hero />
        <Manifesto />
        <Numbers />
        <Year />
        <Gallery />
        <Founders />
        <Students />
        <Channels />
        <Next />
      </main>
      <Footer />
    </div>
  );
}
