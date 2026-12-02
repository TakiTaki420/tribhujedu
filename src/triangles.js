/* ==========================================================================
   Triangle motion helpers. Everything memorable on the site is a triangle.
   ========================================================================== */

/* Points of an equilateral triangle (circumradius r) centred on cx, cy. */
export function triPoints(cx, cy, r, rotDeg = 0) {
  const pts = [];
  for (let i = 0; i < 3; i++) {
    const a = ((rotDeg - 90 + i * 120) * Math.PI) / 180;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

const px = (p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`;

/* A solid triangle, as a clip-path. */
export function triClip(cx, cy, r, rot = 0) {
  return `polygon(${triPoints(cx, cy, r, rot).map(px).join(", ")})`;
}

/* A full-screen rectangle with a triangular hole punched through it. */
export function irisClip(w, h, cx, cy, r, rot = 0) {
  const [a, b, c] = triPoints(cx, cy, r, rot);
  return `polygon(evenodd, 0px 0px, ${w}px 0px, ${w}px ${h}px, 0px ${h}px, 0px 0px, ${px(a)}, ${px(b)}, ${px(c)}, ${px(a)})`;
}

/* Radius a triangle needs to fully cover a w x h box from (cx, cy). */
export function coverRadius(w, h, cx, cy) {
  const far = Math.max(
    Math.hypot(cx, cy),
    Math.hypot(w - cx, cy),
    Math.hypot(cx, h - cy),
    Math.hypot(w - cx, h - cy)
  );
  return far * 2.05; // inscribed circle of a triangle is half its circumradius
}

/* --------------------------------------------------------------------------
   Hero field: a grid of small triangles that turn to face the pointer.
   -------------------------------------------------------------------------- */
export function createTriangleField(canvas, { reduced = false, tone = "light" } = {}) {
  const ctx = canvas.getContext("2d");
  const deep = tone === "deep";
  /* resting colour and the colour triangles light up to near the pointer */
  const INK = deep ? [226, 240, 232] : [18, 44, 35];
  const REST = deep ? 0.09 : 0.13;
  const EMERALD = deep ? [132, 226, 178] : [11, 107, 75];
  let w = 0, h = 0, dpr = 1, cells = [], raf = 0, visible = true, t0 = performance.now();
  const ptr = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false, last: 0 };

  function layout() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width;
    h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const gap = w < 600 ? 34 : 44;
    cells = [];
    for (let y = gap / 2; y < h + gap; y += gap * 0.866) {
      const row = Math.round(y / (gap * 0.866));
      for (let x = (row % 2 ? gap / 2 : 0) + gap / 2; x < w + gap; x += gap) {
        cells.push({ x, y, a: -Math.PI / 2, s: 1, k: 0 });
      }
    }
    if (reduced) draw(0);
  }

  function draw(time) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    /* With no pointer (phones, idle), a slow invisible "visitor" drifts around. */
    /* follow the real mouse only while it is over this field */
    const inside = ptr.tx > -40 && ptr.ty > -40 && ptr.tx < w + 40 && ptr.ty < h + 40;
    const idle = !ptr.active || !inside || time - ptr.last > 2600;
    if (idle) {
      const s = (time - t0) / 1000;
      ptr.tx = w * (0.62 + 0.3 * Math.sin(s * 0.33));
      ptr.ty = h * (0.45 + 0.32 * Math.sin(s * 0.47 + 1.3));
    }
    ptr.x += (ptr.tx - ptr.x) * (idle ? 0.04 : 0.18);
    ptr.y += (ptr.ty - ptr.y) * (idle ? 0.04 : 0.18);
    const reach = Math.min(Math.max(w, h) * 0.22, 260);

    for (const c of cells) {
      const dx = ptr.x - c.x, dy = ptr.y - c.y;
      const d = Math.hypot(dx, dy);
      const k = Math.max(0, 1 - d / reach);
      const target = Math.atan2(dy, dx);
      let diff = target - c.a;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      c.a += diff * 0.12;
      c.k += (k - c.k) * 0.15;
      const size = 3.2 + c.k * 6.5;
      const col = c.k > 0.02
        ? `rgba(${EMERALD[0]},${EMERALD[1]},${EMERALD[2]},${0.18 + c.k * 0.75})`
        : `rgba(${INK[0]},${INK[1]},${INK[2]},${REST})`;
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = c.a + (i * 2 * Math.PI) / 3;
        const r = i === 0 ? size * 1.25 : size;
        const x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
      if (c.k > 0.35) {
        ctx.fillStyle = col;
        ctx.fill();
      } else {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  function loop(time) {
    draw(time);
    raf = visible ? requestAnimationFrame(loop) : 0;
  }

  const onMove = (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.tx = e.clientX - r.left;
    ptr.ty = e.clientY - r.top;
    if (!ptr.active) {
      ptr.x = ptr.tx;
      ptr.y = ptr.ty;
    }
    ptr.active = e.pointerType === "mouse";
    ptr.last = performance.now();
  };

  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting && !document.hidden;
    if (visible && !raf && !reduced) raf = requestAnimationFrame(loop);
  });

  const ro = new ResizeObserver(layout);
  ro.observe(canvas);
  layout();
  if (!reduced) {
    io.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
  }

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener("pointermove", onMove);
  };
}

/* --------------------------------------------------------------------------
   Click / tap burst: three small triangles fly out, one per side.
   -------------------------------------------------------------------------- */
export function triangleBurst(gsap, layer, x, y, color) {
  const base = Math.random() * 120;
  for (let i = 0; i < 3; i++) {
    const el = document.createElement("i");
    el.className = "burst";
    if (color) el.style.background = color;
    layer.appendChild(el);
    const a = ((base + i * 120 - 90) * Math.PI) / 180;
    const dist = 40 + Math.random() * 22;
    gsap.fromTo(
      el,
      { x, y, xPercent: -50, yPercent: -50, scale: 1, rotation: base + i * 120, autoAlpha: 1 },
      {
        x: x + Math.cos(a) * dist,
        y: y + Math.sin(a) * dist,
        rotation: `+=${150 + Math.random() * 90}`,
        scale: 0.35,
        duration: 0.9,
        ease: "expo.out",
      }
    );
    gsap.to(el, { autoAlpha: 0, duration: 0.9, ease: "power3.in", onComplete: () => el.remove() });
  }
}
