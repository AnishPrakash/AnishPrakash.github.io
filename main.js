/* ==========================================================================
   Anish Prakash — portfolio
   Manhwa panels × Roman engraving. Vanilla JS, no dependencies.
   ========================================================================== */
(() => {
  "use strict";

  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

  root.classList.add("js");
  if (finePointer && !reduce) root.classList.add("has-cursor");

  /* ── Placeholder links are removed; tablets renumber in Roman numerals ── */
  const roman = (n) => [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, "");
  document.querySelectorAll('a[href*="YOUR-"]').forEach((a) => a.closest("li")?.remove());
  document.querySelectorAll(".tablets__n").forEach((n, i) => (n.textContent = roman(i + 1)));
  document.querySelectorAll("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));

  /* ── Contact: a pre-written letter, opened in the visitor's own mail ── */
  const CONTACT = {
    to: ["anish1.prakash", "gmail.com"].join("@"),
    subject: "Hello Anish — reaching out from your portfolio",
    body: [
      "Hi Anish,",
      "",
      "I came across your portfolio and would like to connect about [an internship / a project / research].",
      "",
      "A bit about me: [your name, role, organisation].",
      "",
      "Would you be open to a short call this week?",
      "",
      "Best regards,",
      "[Your name]",
    ].join("\n"),
  };
  const enc = encodeURIComponent;
  const mailLinks = {
    gmail: () => `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(CONTACT.to)}&su=${enc(CONTACT.subject)}&body=${enc(CONTACT.body)}`,
    outlook: () => `https://outlook.office.com/mail/deeplink/compose?to=${enc(CONTACT.to)}&subject=${enc(CONTACT.subject)}&body=${enc(CONTACT.body)}`,
    default: () => `mailto:${CONTACT.to}?subject=${enc(CONTACT.subject)}&body=${enc(CONTACT.body)}`,
  };
  const letter = document.getElementById("letter");
  if (letter) {
    letter.querySelector("[data-letter-to]").textContent = CONTACT.to;
    letter.querySelector("[data-letter-subject]").textContent = CONTACT.subject;
    letter.querySelector("[data-letter-body]").textContent = CONTACT.body;
    letter.querySelectorAll("[data-mail]").forEach((a) => (a.href = mailLinks[a.dataset.mail]()));
    letter.querySelectorAll("[data-mail]").forEach((a) => a.addEventListener("click", () => setTimeout(() => letter.close(), 150)));
    const copy = letter.querySelector("[data-copy]");
    copy?.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(CONTACT.to); copy.textContent = "Copied ✓"; }
      catch (e) { copy.textContent = CONTACT.to; }
      setTimeout(() => (copy.textContent = "Copy address"), 2200);
    });
    letter.addEventListener("click", (e) => { if (e.target === letter) letter.close(); });   // click on the backdrop
  }
  document.querySelectorAll("[data-contact]").forEach((a) => {
    a.href = mailLinks.default();                     // works even if the dialog can't open
    a.addEventListener("click", (e) => {
      if (!letter?.showModal) return;
      e.preventDefault();
      letter.showModal();
    });
  });
  // the visible address text on the page
  document.querySelectorAll(".footer__mail, [data-contact] .tablets__v").forEach((el) => (el.textContent = CONTACT.to));

  /* ── Mobile index ── */
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav__toggle");
  toggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
  });
  document.querySelectorAll(".nav__links a").forEach((a) => a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    toggle?.setAttribute("aria-expanded", "false");
  }));

  /* ── Reveal (panels wipe in, everything else rises) ── */
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add("in");
      io.unobserve(en.target);
    }
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.06 });
  // Panels are clipped to nothing until revealed, so watch their page instead and wipe them in one by one.
  document.querySelectorAll(".reveal:not(.pn)").forEach((el) => io.observe(el));
  const pageIO = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      [...en.target.querySelectorAll(".pn.reveal")].forEach((pn, i) => {
        pn.style.transitionDelay = `${i * 0.14}s`;
        pn.classList.add("in");
      });
      pageIO.unobserve(en.target);
    }
  }, { rootMargin: "0px 0px -15% 0px", threshold: 0.05 });
  document.querySelectorAll(".page").forEach((el) => pageIO.observe(el));

  /* ── Cursor: the "hold" circle ── */
  const cursor = document.querySelector(".cursor");
  const label = cursor?.querySelector(".cursor__label");
  if (cursor && root.classList.contains("has-cursor")) {
    let mx = -100, my = -100, x = -100, y = -100;
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    addEventListener("pointerdown", () => cursor.classList.add("is-down"));
    addEventListener("pointerup", () => cursor.classList.remove("is-down"));
    document.addEventListener("mouseover", (e) => {
      const el = e.target.closest("[data-cursor], a, button");
      const text = el ? el.dataset.cursor || (el.tagName === "BUTTON" ? "Press" : "Open") : "";
      cursor.classList.toggle("is-label", !!el);
      if (text) label.textContent = text;
    });
    document.addEventListener("mouseleave", () => { mx = my = -200; });
    const loop = () => {
      x = lerp(x, mx, 0.22); y = lerp(y, my, 0.22);
      cursor.style.setProperty("--x", x + "px");
      cursor.style.setProperty("--y", y + "px");
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ── Scroll: progress, nav, hero progress ── */
  const bar = document.querySelector(".progress span");
  const hero = document.querySelector(".hero");
  const stage = document.querySelector(".hero__stage");
  const split = document.querySelector(".hero__split");
  const HERO = { fly: 0.7, split: 0.8 };   // 0 → fly: walk to the plaque · fly → split: hold · split → 1: doors open
  let lastY = scrollY, ticking = false, heroP = 0;

  /* ── Creatio: the fresco halves come together in 3D, the fingers touch, VENI · VIDI · VICI ── */
  const creatio = document.querySelector(".creatio");
  const cStage = creatio?.querySelector(".creatio__stage");
  const vvv = creatio?.querySelector(".vvv");
  let creatioQ = 0, tiltX = 0, tiltY = 0, tiltTX = 0, tiltTY = 0;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function creatioTarget() {
    if (!creatio) return 0;
    const r = creatio.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
  }
  function creatioApply(q) {
    if (!creatio) return;
    creatioQ = q;
    const come = smooth(0.04, 0.58, q);         // the two hands travel together
    const z2 = smooth(0.66, 0.96, q);           // then the camera pushes into the fingertips
    const set = (k, v) => cStage.style.setProperty(k, v);
    set("--q", q.toFixed(4));
    set("--q2", z2.toFixed(4));
    set("--fo", smooth(0, 0.1, q).toFixed(3));
    set("--lx", `${((1 - come) * -40).toFixed(3)}vw`); set("--gx", `${((1 - come) * 40).toFixed(3)}vw`);
    set("--lz", `${((1 - come) * -260).toFixed(1)}px`); set("--gz", `${((1 - come) * -260).toFixed(1)}px`);
    set("--lr", `${((1 - come) * 34).toFixed(2)}deg`); set("--gr", `${((1 - come) * -34).toFixed(2)}deg`);
    set("--zoom", (0.86 + come * 0.14 + z2 * (innerWidth < 560 ? 0.9 : 1.1)).toFixed(4));
    set("--spark", (smooth(0.56, 0.68, q) * (1 - smooth(0.94, 1, q) * 0.3)).toFixed(3));
    if (vvv) {
      vvv.classList.toggle("v1", q > 0.68);
      vvv.classList.toggle("v2", q > 0.76);
      vvv.classList.toggle("v3", q > 0.84);
    }
  }
  if (creatio && finePointer && !reduce) {
    addEventListener("pointermove", (e) => {
      tiltTY = (e.clientX / innerWidth - 0.5) * 10;
      tiltTX = -(e.clientY / innerHeight - 0.5) * 7;
    }, { passive: true });
    const tiltLoop = () => {
      tiltX = lerp(tiltX, tiltTX, 0.06); tiltY = lerp(tiltY, tiltTY, 0.06);
      cStage.style.setProperty("--rx", tiltX.toFixed(2) + "deg");
      cStage.style.setProperty("--ry", tiltY.toFixed(2) + "deg");
      requestAnimationFrame(tiltLoop);
    };
    tiltLoop();
  }

  function onScroll() {
    ticking = false;
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar?.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
    if (!nav.classList.contains("is-open")) nav.classList.toggle("is-hidden", y > lastY && y > 200);
    lastY = y;
    if (hero) {
      const r = hero.getBoundingClientRect();
      heroT = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
    }
    creatioT = creatioTarget();
    kick();
  }
  function heroApply(p) {
    heroP = p;
    stage.style.setProperty("--p", p.toFixed(4));
    // the split: the plaque halves swing apart and the whole scene fades back to parchment
    const q = clamp((p - HERO.split) / (1 - HERO.split), 0, 1);
    const e = q * q * (3 - 2 * q);
    split?.style.setProperty("--q", e.toFixed(4));
    stage.style.setProperty("--fade", (1 - e).toFixed(4));
    split?.classList.toggle("is-on", p >= HERO.fly);
  }
  /* Scroll-linked scenes never jump with the wheel: each frame the shown progress eases
     toward the real scroll position (exponential smoothing, frame-rate independent). */
  let heroT = 0, creatioT = 0, heroS = -1, creatioS = -1, easing = false, easePrev = 0;
  const TAU_MS = reduce ? 1 : 140;
  function easeFrame(now) {
    const dt = Math.min(64, now - easePrev || 16); easePrev = now;
    const k = 1 - Math.exp(-dt / TAU_MS);
    heroS = heroS < 0 ? heroT : heroS + (heroT - heroS) * k;
    creatioS = creatioS < 0 ? creatioT : creatioS + (creatioT - creatioS) * k;
    if (Math.abs(heroT - heroS) < 0.0004) heroS = heroT;
    if (Math.abs(creatioT - creatioS) < 0.0004) creatioS = creatioT;
    if (hero) heroApply(heroS);
    creatioApply(creatioS);
    if (heroS !== heroT || creatioS !== creatioT) requestAnimationFrame(easeFrame);
    else easing = false;
  }
  function kick() { if (!easing) { easing = true; easePrev = performance.now(); requestAnimationFrame(easeFrame); } }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ── Creatio dust: floating motes, and a burst of sparks when the fingers meet ── */
  const dustC = document.querySelector(".creatio__dust");
  if (dustC && !reduce) {
    const dctx = dustC.getContext("2d");
    let W = 0, Hh = 0, on = false, burst = false;
    const motes = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random(), v: rand(0.2, 1) }));
    let sparks = [];
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2), r = dustC.getBoundingClientRect();
      W = r.width; Hh = r.height; dustC.width = W * dpr; dustC.height = Hh * dpr; dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    new ResizeObserver(resize).observe(dustC);
    new IntersectionObserver(([en]) => (on = en.isIntersecting)).observe(dustC);
    let prev = performance.now();
    const loop = (now) => {
      const dt = Math.min(50, now - prev); prev = now;
      if (on && W) {
        dctx.clearRect(0, 0, W, Hh);
        const q = creatioQ;
        if (q > 0.62 && !burst) {
          burst = true;
          for (let i = 0; i < 140; i++) { const a = rand(0, TAU), sp = rand(0.05, 0.55); sparks.push({ x: W / 2, y: Hh / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(900, 2200), age: 0, pink: Math.random() < 0.35 }); }
        }
        if (q < 0.5) burst = false;
        for (const m of motes) {
          m.y -= 0.00002 * dt * m.v; m.x += Math.sin(now * 0.0004 + m.z * 9) * 0.00003 * dt;
          if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
          const r = 0.6 + m.z * 1.8;
          dctx.globalAlpha = 0.25 + m.z * 0.45;
          dctx.fillStyle = m.z > 0.7 ? C.terra : C.pink2;
          dctx.beginPath(); dctx.arc(m.x * W + (tiltY * m.z * 3), m.y * Hh + (tiltX * m.z * 3), r, 0, TAU); dctx.fill();
        }
        sparks = sparks.filter((p) => (p.age += dt) < p.life);
        for (const p of sparks) {
          p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.00012 * dt;
          dctx.globalAlpha = 1 - p.age / p.life;
          dctx.fillStyle = p.pink ? C.pink : C.ochre;
          dctx.beginPath(); dctx.arc(p.x, p.y, 1.6 + (1 - p.age / p.life) * 1.8, 0, TAU); dctx.fill();
        }
        dctx.globalAlpha = 1;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  const navLinks = [...document.querySelectorAll(".nav__links a")];
  const secIO = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting)
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["about", "work", "patent", "research", "stack", "archive"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) secIO.observe(el);
  });

  /* ======================================================================
     Engraving toolkit
     ====================================================================== */
  const C = {
    bg: "#faf3e6", ink: "#241b16", ink2: "rgba(36,27,22,.6)", soft: "rgba(36,27,22,.3)", faint: "rgba(36,27,22,.13)",
    terra: "#e2672d", terra2: "#b84e1c", ochre: "#f0975c", stone: "#eadcc3", pink: "#f6d3ca", pink2: "#eab0a4", fresco: "#f6d3ca", sky: "#eab0a4",
  };
  const DISPLAY = '"Cinzel", "Times New Roman", serif';
  const MONO = '"IBM Plex Mono", ui-monospace, monospace';

  // Perlin noise
  const perm = new Uint8Array(512);
  {
    const p = Array.from({ length: 256 }, (_, i) => i);
    let s = 20261128;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  }
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const grad = (h, x, y) => ((h & 1) ? -x : x) + ((h & 2) ? -y : y);
  function noise(x, y) {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255;
    x -= Math.floor(x); y -= Math.floor(y);
    const u = fade(x), v = fade(y), a = perm[X] + Y, b = perm[X + 1] + Y;
    return lerp(lerp(grad(perm[a], x, y), grad(perm[b], x - 1, y), u), lerp(grad(perm[a + 1], x, y - 1), grad(perm[b + 1], x - 1, y - 1), u), v);
  }

  /** Parallel lines filling a box at an angle (call inside a clip). */
  function lines(ctx, x, y, w, h, gap, ang = Math.PI / 4) {
    const c = Math.cos(ang), s = Math.sin(ang), cx = x + w / 2, cy = y + h / 2, R = Math.hypot(w, h) / 2 + 2;
    ctx.beginPath();
    for (let d = -R; d <= R; d += gap) {
      const px = cx - s * d, py = cy + c * d;
      ctx.moveTo(px - c * R, py - s * R); ctx.lineTo(px + c * R, py + s * R);
    }
    ctx.stroke();
  }
  function hatch(ctx, x, y, w, h, gap = 4, ang = Math.PI / 4, lw = 0.8, col = C.ink) {
    if (w <= 0 || h <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.strokeStyle = col; ctx.lineWidth = lw; lines(ctx, x, y, w, h, gap, ang);
    ctx.restore();
  }
  function inPath(ctx, path, fn) { ctx.save(); ctx.beginPath(); path(); ctx.clip(); fn(); ctx.restore(); }
  function box(ctx, text, x, y, { fs = 11, bg = C.bg, fg = C.ink, border = C.ink, font = MONO, pad = 6, shadow = true, align = "left" } = {}) {
    ctx.font = `600 ${fs}px ${font}`;
    const tw = ctx.measureText(text).width + pad * 2, th = fs + pad * 1.6;
    const bx = align === "center" ? x - tw / 2 : x;
    if (shadow) { ctx.fillStyle = border; ctx.fillRect(bx + 2.5, y + 2.5, tw, th); }
    ctx.fillStyle = bg; ctx.fillRect(bx, y, tw, th);
    ctx.strokeStyle = border; ctx.lineWidth = 1.2; ctx.strokeRect(bx, y, tw, th);
    ctx.fillStyle = fg; ctx.textBaseline = "middle"; ctx.textAlign = "left";
    ctx.fillText(text, bx + pad, y + th / 2 + 0.5);
    return tw;
  }

  /** Round-arched opening; (x, y) = left edge at the crown, w wide, h tall to the ground line. */
  function archPath(ctx, x, y, w, h) {
    const r = w / 2;
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath();
  }
  function arch(ctx, x, y, w, h, { fill = "dark", gap = 3, vous = true, lw = 1.2 } = {}) {
    if (!(w > 1 && h > 1)) return;
    const r = w / 2;
    inPath(ctx, () => archPath(ctx, x, y, w, h), () => {
      if (fill === "dark") {
        ctx.fillStyle = C.bg; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 0.8; lines(ctx, x, y, w, h, gap, 1.15);
        ctx.lineWidth = 0.6; lines(ctx, x, y, w, h * 0.55, gap * 1.6, -0.5);
      } else if (fill === "terra") {
        ctx.fillStyle = C.terra; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = C.terra2; ctx.lineWidth = 0.8; lines(ctx, x, y, w, h, gap * 1.4, 1.15);
      } else if (fill === "sky") {
        ctx.fillStyle = C.bg; ctx.fillRect(x, y, w, h);
      } else if (fill === "orange") {
        ctx.fillStyle = C.terra; ctx.fillRect(x, y, w, h);
      }
    });
    ctx.strokeStyle = C.ink; ctx.lineWidth = lw;
    ctx.beginPath(); archPath(ctx, x, y, w, h); ctx.stroke();
    if (vous && w > 14) {
      const cx = x + r, cy = y + r, t = Math.max(4, r * 0.22), n = Math.max(5, Math.round(r / 5)) | 1;
      ctx.lineWidth = lw * 0.75;
      ctx.beginPath(); ctx.arc(cx, cy, r + t, Math.PI, 0); ctx.stroke();
      ctx.beginPath();
      for (let k = 1; k < n; k++) {
        const a = Math.PI + (Math.PI * k) / n;
        ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.lineTo(cx + Math.cos(a) * (r + t), cy + Math.sin(a) * (r + t));
      }
      ctx.stroke();
      // keystone
      const kw = t * 0.7;
      ctx.fillStyle = C.bg;
      ctx.beginPath(); ctx.moveTo(cx - kw * 0.5, cy - r + 1); ctx.lineTo(cx + kw * 0.5, cy - r + 1); ctx.lineTo(cx + kw * 0.75, cy - r - t - 2); ctx.lineTo(cx - kw * 0.75, cy - r - t - 2); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  }

  function spiral(ctx, cx, cy, R, dir) {
    ctx.beginPath();
    for (let t = 0; t <= 3.2 * Math.PI; t += 0.15) {
      const r = R * (1 - t / (3.6 * Math.PI));
      const x = cx + dir * Math.cos(t + Math.PI / 2) * r, y = cy + Math.sin(t + Math.PI / 2) * r;
      t ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }

  /** Ionic column standing on (cx, by), H tall, W shaft width. */
  function column(ctx, cx, by, H, W, { flutes = 14, lw = 1.2, shade = true } = {}) {
    if (H < 4 || W < 1) return;
    const baseH = H * 0.07, capH = Math.min(H * 0.1, W * 1.1), shaftH = H - baseH - capH;
    const y0 = by - baseH, y1 = y0 - shaftH, wb = W, wt = W * 0.86;
    ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.fillStyle = C.bg;
    // Attic base, seen from the front: square plinth → lower torus → scotia (the hollow) → upper torus
    {
      const shadeR = (x, y, w, h, path) => {
        if (W < 8 || h < 3) return;
        inPath(ctx, path, () => { ctx.lineWidth = Math.max(0.45, lw * 0.5); lines(ctx, x + w * 0.62, y, w * 0.38, h, Math.max(2.2, W / 16), 1.2); });
      };
      const pill = (x, y, w, h) => () => { if (ctx.roundRect) ctx.roundRect(x, y, w, h, h / 2); else ctx.rect(x, y, w, h); };
      const part = (x, y, w, h, round) => {
        const path = round ? pill(x, y, w, h) : () => ctx.rect(x, y, w, h);
        ctx.fillStyle = C.bg; ctx.beginPath(); path(); ctx.fill();
        shadeR(x, y, w, h, path);
        ctx.strokeStyle = C.ink; ctx.lineWidth = lw; ctx.beginPath(); path(); ctx.stroke();
      };
      const pH = baseH * 0.34, t1 = baseH * 0.27, sc = baseH * 0.15, t2 = baseH * 0.24;
      let yy = by - pH;
      part(cx - W * 0.74, yy, W * 1.48, pH, false);           // plinth
      yy -= t1; part(cx - W * 0.66, yy, W * 1.32, t1, true);   // lower torus
      yy -= sc;                                                // scotia: a dark recessed groove
      ctx.fillStyle = C.bg; ctx.fillRect(cx - W * 0.55, yy, W * 1.1, sc);
      if (W > 6 && sc > 1.5) hatch(ctx, cx - W * 0.55, yy, W * 1.1, sc, Math.max(1.8, W / 22), 0, Math.max(0.5, lw * 0.6));
      ctx.strokeStyle = C.ink; ctx.lineWidth = lw; ctx.strokeRect(cx - W * 0.55, yy, W * 1.1, sc);
      yy -= t2; part(cx - W * 0.6, yy, W * 1.2, t2, true);     // upper torus
      ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.fillStyle = C.bg;
    }
    // shaft
    const shaft = () => { ctx.moveTo(cx - wb / 2, y0); ctx.lineTo(cx - wt / 2, y1); ctx.lineTo(cx + wt / 2, y1); ctx.lineTo(cx + wb / 2, y0); ctx.closePath(); };
    ctx.beginPath(); shaft(); ctx.fill();
    if (W > 6) {
      ctx.beginPath();
      for (let i = 0; i < flutes; i++) {
        const s = Math.sin(-Math.PI / 2 + (Math.PI * (i + 0.5)) / flutes);
        ctx.moveTo(cx + (s * wb) / 2, y0); ctx.lineTo(cx + (s * wt) / 2, y1);
      }
      ctx.lineWidth = Math.max(0.5, lw * 0.6); ctx.stroke();
      if (shade) inPath(ctx, () => { ctx.moveTo(cx + wb * 0.18, y0); ctx.lineTo(cx + wt * 0.18, y1); ctx.lineTo(cx + wt / 2, y1); ctx.lineTo(cx + wb / 2, y0); ctx.closePath(); },
        () => { ctx.lineWidth = Math.max(0.45, lw * 0.5); lines(ctx, cx, y1, wb / 2, shaftH, Math.max(2.2, W / 14), 1.25); });
    }
    ctx.lineWidth = lw; ctx.beginPath(); shaft(); ctx.stroke();
    // capital: echinus, volutes, abacus
    ctx.fillStyle = C.bg;
    ctx.fillRect(cx - W * 0.6, y1 - capH * 0.5, W * 1.2, capH * 0.5); ctx.strokeRect(cx - W * 0.6, y1 - capH * 0.5, W * 1.2, capH * 0.5);
    if (W > 5) {
      const R = capH * 0.36;
      for (const d of [-1, 1]) {
        ctx.beginPath(); ctx.arc(cx + d * W * 0.62, y1 - capH * 0.42, R, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.lineWidth = Math.max(0.5, lw * 0.6); spiral(ctx, cx + d * W * 0.62, y1 - capH * 0.42, R * 0.85, d); ctx.lineWidth = lw;
      }
    }
    ctx.fillRect(cx - W * 0.74, y1 - capH, W * 1.48, capH * 0.32); ctx.strokeRect(cx - W * 0.74, y1 - capH, W * 1.48, capH * 0.32);
  }

  /** Engraved cumulus: outlined bumps, lightly hatched underside. */
  function cloud(ctx, x, y, s, seed) {
    const bumps = [];
    for (let i = 0; i < 7; i++) {
      const u = i / 6;
      bumps.push({ x: x + (u - 0.5) * s * 2.2, y: y - Math.sin(u * Math.PI) * s * 0.45 + noise(seed, i) * s * 0.15, r: s * (0.32 + Math.sin(u * Math.PI) * 0.3) });
    }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2;
    for (const b of bumps) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = C.bg;
    for (const b of bumps) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill(); }
    inPath(ctx, () => { for (const b of bumps) { ctx.moveTo(b.x + b.r, b.y); ctx.arc(b.x, b.y, b.r, 0, TAU); } },
      () => { ctx.strokeStyle = C.soft; ctx.lineWidth = 0.7; lines(ctx, x - s * 1.6, y - s * 0.05, s * 3.2, s * 0.6, 3.2, 0.05); });
  }

  function skyLines(ctx, w, top, bottom, t, gap = 7, col = C.faint) {
    ctx.strokeStyle = col; ctx.lineWidth = 0.7;
    for (let y = top; y < bottom; y += gap) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 14) {
        const yy = y + noise(x * 0.004 + t * 0.00003, y * 0.02) * 4;
        x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
      }
      ctx.stroke();
    }
  }

  /* ======================================================================
     Figures
     ====================================================================== */

  /* Hero — walk down a colonnade into the sun-disc (scroll driven). */
  const colonnade = {
    init(a) {
      a.s.clouds = [{ x: 0.16, y: 0.22, s: 0.07 }, { x: 0.82, y: 0.16, s: 0.09 }, { x: 0.58, y: 0.3, s: 0.05 }];
      a.s.img = new Image(); a.s.img.decoding = "async"; a.s.img.src = "assets/name.webp";
    },
    draw(a, t) {
      const { ctx, w, h, s } = a;
      const p = heroP;
      if (s.lastP === p && s.lastW === w && s.lastH === h && s.img.complete) return;   // nothing moved: keep the last frame
      s.lastP = p; s.lastW = w; s.lastH = h;
      const f = Math.max(w * 0.62, h * 0.95);
      // world: the name plaque (on a pedestal) → the temple → the orange sun
      const ZN = 57, ZT = 74, ZD = 82, WN = 6, HN = WN * 0.3694;
      const dist = Math.max((WN * f) / (0.86 * w), (HN * f) / (0.56 * h));   // where the plaque fills the view
      const fly = clamp(p / HERO.fly, 0, 1);
      const e = fly < 0.5 ? 4 * fly * fly * fly : 1 - Math.pow(-2 * fly + 2, 3) / 2;
      const cz = (ZN - dist) * e;
      const hy = lerp(h * 0.68, h * 0.5, e);
      const P = (x, y, z) => [w / 2 + (x * f) / z, hy + (y * f) / z];
      const zp = ZN - cz, zt = ZT - cz, zd = ZD - cz;

      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      // sky + clouds are drawn once per size into an offscreen layer, then just blitted (slides up as you walk in)
      if (!s.sky || s.skyW !== w || s.skyH !== h) {
        const dpr = Math.min(devicePixelRatio || 1, 1.5);
        s.sky = document.createElement("canvas"); s.sky.width = Math.round(w * dpr); s.sky.height = Math.round(h * dpr);
        const sc = s.sky.getContext("2d"); sc.setTransform(dpr, 0, 0, dpr, 0, 0);
        skyLines(sc, w, 0, h, 0, 8);
        s.clouds.forEach((c, i) => cloud(sc, c.x * w, c.y * h, c.s * Math.min(w, h * 1.5), i * 3.1));
        s.skyW = w; s.skyH = h;
      }
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, hy); ctx.clip();
      ctx.drawImage(s.sky, 0, -e * h * 0.35, w, h);
      ctx.restore();

      // the sun-disc
      const rd = (15 * f) / zd;
      const [dx, dy] = P(0, -4.6, zd);
      ctx.fillStyle = C.terra; ctx.beginPath(); ctx.arc(dx, dy, rd, 0, TAU); ctx.fill();
      inPath(ctx, () => ctx.arc(dx, dy, rd, 0, TAU), () => {
        ctx.strokeStyle = C.terra2; ctx.lineWidth = 0.9;
        for (let r = rd * 0.12; r < Math.min(rd, Math.hypot(w, h)); r += Math.max(3, rd / 20)) { ctx.beginPath(); ctx.arc(dx, dy, r, 0, TAU); ctx.stroke(); }
      });
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(dx, dy, rd, 0, TAU); ctx.stroke();

      // the temple, engraved in deep orange
      {
        const tw = 9, base = 3, unit = f / zt;
        const [lx, ly] = P(-tw, base, zt), [rx] = P(tw, base, zt);
        ctx.fillStyle = C.terra2; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
        const fr = (x, y, ww, hh) => { ctx.fillRect(x, y, ww, hh); ctx.strokeRect(x, y, ww, hh); };
        fr(lx - unit * 0.6, ly - unit * 0.6, rx - lx + unit * 1.2, unit * 0.6);
        for (let i = 0; i < 6; i++) { const cxp = lerp(lx + unit * 0.6, rx - unit * 0.6, i / 5); fr(cxp - unit * 0.32, ly - unit * 6.4, unit * 0.64, unit * 5.8); }
        fr(lx - unit * 0.3, ly - unit * 7.4, rx - lx + unit * 0.6, unit * 1);
        ctx.beginPath(); ctx.moveTo(lx - unit * 0.5, ly - unit * 7.4); ctx.lineTo((lx + rx) / 2, ly - unit * 10); ctx.lineTo(rx + unit * 0.5, ly - unit * 7.4); ctx.closePath(); ctx.fill(); ctx.stroke();
      }

      // floor
      ctx.strokeStyle = C.ink;
      const zFar = zt;
      for (let x = -24; x <= 24; x += 3) {
        const [ax, ay] = P(x, 3, 0.8), [bx, by] = P(x, 3, zFar);
        ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      }
      for (let k = 0; k < 44; k++) {
        const z = 0.8 + k * 1.8 - (cz % 1.8);
        if (z <= 0.8 || z > zFar) continue;
        const [, y] = P(0, 3, z);
        ctx.lineWidth = clamp(2.2 / Math.sqrt(z), 0.4, 2);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, hy + (3 * f) / zFar); ctx.lineTo(w, hy + (3 * f) / zFar); ctx.stroke();

      // colonnade: columns behind the plaque first, then the plaque, then the ones in front
      const cols = [];
      for (let k = 0; k < 12; k++) cols.push(4 + 5.4 * k - cz);
      const drawCol = (k) => {
        const z = cols[k];
        for (const side of [-1, 1]) {
          const x = side * 8, zn = cols[k + 1];
          if (zn !== undefined && zn < zt - 0.3) {
            const q = [P(x, -12.2, z), P(x, -12.2, zn), P(x, -10.9, zn), P(x, -10.9, z)];
            const quad = () => { q.forEach(([qx, qy], i) => (i ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy))); ctx.closePath(); };
            ctx.fillStyle = C.bg; ctx.beginPath(); quad(); ctx.fill();
            const xs = q.map((v) => v[0]), ys = q.map((v) => v[1]);
            const bx0 = clamp(Math.min(...xs), -10, w + 10), bx1 = clamp(Math.max(...xs), -10, w + 10);
            const by0 = clamp(Math.min(...ys), -10, h + 10), by1 = clamp(Math.max(...ys), -10, h + 10);
            if (bx1 - bx0 > 1 && by1 - by0 > 1) inPath(ctx, quad, () => { ctx.lineWidth = 0.6; ctx.strokeStyle = C.soft; lines(ctx, bx0, by0, bx1 - bx0, by1 - by0, 4, 0.2 * side); });
            ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.beginPath(); quad(); ctx.stroke();
          }
          const [bx, by] = P(x, 3, z), [, ty] = P(x, -10.9, z);
          column(ctx, bx, by, by - ty, (1.55 * f) / z, { lw: clamp(3 / Math.sqrt(z), 0.7, 2.2), flutes: z < 3 ? 20 : 14 });
        }
      };
      for (let k = cols.length - 1; k >= 0; k--) if (cols[k] >= zp && cols[k] < zt - 0.3) drawCol(k);

      // pedestal + plaque
      const [px0, py0] = P(-WN / 2, -HN / 2, zp), [px1, py1] = P(WN / 2, HN / 2, zp);
      const pw = px1 - px0, ph = py1 - py0;
      {
        const [qx0, qy0] = P(-WN * 0.22, HN / 2, zp), [qx1, qy1] = P(WN * 0.22, 3, zp);
        ctx.fillStyle = C.stone; ctx.fillRect(qx0, qy0, qx1 - qx0, qy1 - qy0);
        hatch(ctx, qx0 + (qx1 - qx0) * 0.7, qy0, (qx1 - qx0) * 0.3, qy1 - qy0, 3, 1.2, 0.7);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.strokeRect(qx0, qy0, qx1 - qx0, qy1 - qy0);
        const lip = (qx1 - qx0) * 0.12;
        ctx.fillStyle = C.bg; ctx.fillRect(qx0 - lip, qy1 - ph * 0.14, qx1 - qx0 + lip * 2, ph * 0.14); ctx.strokeRect(qx0 - lip, qy1 - ph * 0.14, qx1 - qx0 + lip * 2, ph * 0.14);
      }
      if (p < HERO.fly) {
        ctx.fillStyle = C.bg; ctx.fillRect(px0, py0, pw, ph);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(px0 + 1, py0 + 1, pw - 2, ph - 2);
        if (pw > 40) { ctx.lineWidth = 1.5; ctx.strokeRect(px0 + 6.75, py0 + 6.75, pw - 13.5, ph - 13.5); }
        if (s.img.complete && s.img.naturalWidth) ctx.drawImage(s.img, px0 + pw * 0.05, py0 + pw * 0.06, pw * 0.9, pw * 0.9 / 3.609);
      }
      if (split && p < HERO.split + 0.001) {
        split.style.setProperty("--sx", px0.toFixed(1) + "px"); split.style.setProperty("--sy", py0.toFixed(1) + "px");
        split.style.setProperty("--sw", pw.toFixed(1) + "px"); split.style.setProperty("--sh", ph.toFixed(1) + "px");
      }
      for (let k = cols.length - 1; k >= 0; k--) if (cols[k] >= 0.7 && cols[k] < zp) drawCol(k);
    },
  };

  /* Opus I — the forum's balance: bids vs asks. */
  const libra = {
    init(a) {
      a.s.bid = Array.from({ length: 6 }, () => rand(0.3, 1));
      a.s.ask = Array.from({ length: 6 }, () => rand(0.3, 1));
      a.s.tilt = 0; a.s.fill = null; a.s.next = 0;
    },
    draw(a, t) {
      const { ctx, w, h, s } = a;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      // back: forum arcade
      const ay = h * 0.2, aw = w / 7;
      for (let i = 0; i < 7; i++) arch(ctx, i * aw + aw * 0.14, ay, aw * 0.72, h * 0.62, { gap: 4, lw: 0.9 });
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1;
      ctx.strokeRect(0, ay - h * 0.08, w, h * 0.05);
      hatch(ctx, 0, ay - h * 0.08, w, h * 0.05, 4, 0, 0.6);
      // ground
      ctx.fillStyle = C.bg; ctx.fillRect(0, h * 0.82, w, h * 0.18);
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, h * 0.82); ctx.lineTo(w, h * 0.82); ctx.stroke();
      hatch(ctx, 0, h * 0.82, w, h * 0.18, 6, 0.08, 0.6, C.soft);

      // market moves
      for (const side of [s.bid, s.ask]) for (let i = 0; i < side.length; i++) side[i] = clamp(side[i] + rand(-0.02, 0.02), 0.1, 1);
      if (t > s.next) {
        const buy = Math.random() < 0.5;
        s.fill = { buy, t0: t, qty: (1 + ((Math.random() * 9) | 0)) * 100, px: buy ? "100.75" : "100.50" };
        (buy ? s.ask : s.bid)[0] = 0.12;
        s.next = t + rand(1800, 3000);
      }
      const B = s.bid.reduce((m, v) => m + v, 0), A = s.ask.reduce((m, v) => m + v, 0);
      s.tilt = lerp(s.tilt, clamp((A - B) * 0.06, -0.22, 0.22), 0.04);

      // stand
      const cx = w * 0.5, base = h * 0.86, H = h * 0.5;
      column(ctx, cx, base, H, Math.max(16, w * 0.045), { lw: 1.3 });
      const px = cx, py = base - H - 6;
      // beam
      const L = Math.min(w * 0.36, h * 0.62);
      ctx.save(); ctx.translate(px, py); ctx.rotate(s.tilt);
      ctx.fillStyle = C.bg; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.rect(-L, -5, L * 2, 10); ctx.fill(); ctx.stroke();
      hatch(ctx, -L, -5, L * 2, 10, 3, 1.2, 0.6);
      ctx.beginPath(); ctx.moveTo(-14, -5); ctx.lineTo(0, -22); ctx.lineTo(14, -5); ctx.closePath(); ctx.fillStyle = C.ochre; ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(px, py, 4.5, 0, TAU); ctx.fill();

      // pans
      const fs = clamp(w / 60, 9, 12);
      [[-1, s.bid, "BIDS"], [1, s.ask, "ASKS"]].forEach(([d, side, name]) => {
        const ex = px + Math.cos(s.tilt) * L * d, ey = py + Math.sin(s.tilt) * L * d;
        const panY = ey + h * 0.22, pw = Math.min(w * 0.13, h * 0.24);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 0.9;
        ctx.beginPath();
        for (const k of [-1, 0, 1]) { ctx.moveTo(ex, ey); ctx.lineTo(ex + k * pw * 0.9, panY); }
        ctx.stroke();
        // coins
        const n = Math.round(side.reduce((m, v) => m + v, 0) * 2.2);
        for (let i = 0; i < n; i++) {
          const col = i % 3, row = Math.floor(i / 3);
          const cxn = ex + (col - 1) * pw * 0.52, cyn = panY - 6 - row * 6;
          ctx.fillStyle = C.ochre; ctx.strokeStyle = C.ink; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(cxn, cyn, pw * 0.24, 4.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
        }
        // bowl
        ctx.fillStyle = C.bg; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(ex, panY, pw, pw * 0.36, 0, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        inPath(ctx, () => { ctx.ellipse(ex, panY, pw, pw * 0.36, 0, 0, Math.PI); ctx.closePath(); }, () => { ctx.lineWidth = 0.7; lines(ctx, ex - pw, panY, pw * 2, pw * 0.4, 3, d > 0 ? 1.1 : 2); });
        ctx.font = `600 ${fs}px ${DISPLAY}`; ctx.fillStyle = d > 0 ? C.terra : C.ink; ctx.textAlign = "center"; ctx.textBaseline = "top";
        ctx.fillText(name, ex, panY + pw * 0.42);
      });

      if (s.fill && t - s.fill.t0 < 1400) {
        const age = (t - s.fill.t0) / 1400;
        ctx.globalAlpha = 1 - Math.max(0, age - 0.7) / 0.3;
        box(ctx, `FILL ${s.fill.qty} @ ${s.fill.px}`, px, py - 58 - age * 10, { fs: clamp(w / 58, 9, 12), bg: C.terra, fg: C.bg, align: "center" });
        ctx.globalAlpha = 1;
      }
    },
  };

  /* Opus II — the Colosseum: each arch a sealed sandbox. */
  const colosseum = {
    init(a) { a.s.cells = new Map(); a.s.queue = []; a.s.spawn = 0; },
    draw(a, t, dt) {
      const { ctx, w, h, s } = a;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      skyLines(ctx, w, 0, h * 0.14, t, 7);
      const tiers = 3, N = 11, top = h * 0.14, bottom = h * 0.78;
      const attic = (bottom - top) * 0.14, tierH = (bottom - top - attic) / tiers;
      const span = Math.PI * 0.44;
      const X = (u) => w / 2 + Math.sin(u * span) * w * 0.47;
      // attic band
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.rect(X(-1), top, X(1) - X(-1), attic); ctx.stroke();
      for (let i = 0; i < N * 2; i++) {
        const u = -1 + (2 * (i + 0.5)) / (N * 2), x = X(u), ww = (X(-1 + (2 * (i + 1)) / (N * 2)) - X(-1 + (2 * i) / (N * 2)));
        if (i % 2) ctx.strokeRect(x - ww * 0.18, top + attic * 0.3, ww * 0.36, attic * 0.42);
      }
      // tiers of arches
      const cellsNow = [];
      for (let r = 0; r < tiers; r++) {
        const y = top + attic + r * tierH;
        ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(-1), y); ctx.lineTo(X(1), y); ctx.stroke();
        hatch(ctx, X(-1), y, X(1) - X(-1), tierH * 0.1, 3, 0, 0.6);
        for (let i = 0; i < N; i++) {
          const u0 = -1 + (2 * i) / N, u1 = -1 + (2 * (i + 1)) / N;
          const x0 = X(u0), x1 = X(u1), cw = x1 - x0;
          const aw = cw * 0.62, ax = x0 + (cw - aw) / 2, ay = y + tierH * 0.22;
          const key = r * N + i;
          const cell = s.cells.get(key);
          let fill = "dark";
          if (cell && !cell.done) fill = "terra";
          arch(ctx, ax, ay, aw, tierH * 0.78, { fill, gap: Math.max(2.4, aw / 9), lw: 1, vous: aw > 22 });
          // engaged half-columns
          ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.moveTo(x0, y + tierH * 0.12); ctx.lineTo(x0, y + tierH); ctx.stroke();
          if (cell && cell.done && t - cell.t1 < 900) {
            box(ctx, cell.verdict, ax + aw / 2, ay + tierH * 0.3, { fs: clamp(aw / 4.5, 8, 11), bg: cell.verdict === "AC" ? C.bg : C.terra, fg: cell.verdict === "AC" ? C.ink : C.bg, align: "center", shadow: false });
          }
          cellsNow.push({ key, x: ax + aw / 2, y: ay + tierH * 0.6 });
        }
      }
      ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(X(-1), bottom); ctx.lineTo(X(1), bottom); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X(-1), top); ctx.lineTo(X(-1), bottom); ctx.moveTo(X(1), top); ctx.lineTo(X(1), bottom); ctx.stroke();

      // the stream: jobs queue along the ground and are leased into free arches
      const gy = h * 0.88;
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(w * 0.06, gy + 8); ctx.lineTo(w * 0.94, gy + 8); ctx.stroke();
      ctx.font = `600 ${clamp(w / 70, 8, 11)}px ${DISPLAY}`; ctx.fillStyle = C.ink; ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.fillText("CONTROL PLANE  ▸  REDIS STREAM  ▸  SANDBOX", w * 0.06, gy + 14);
      if (t > s.spawn) { s.queue.push({ x: w * 0.04 }); s.spawn = t + rand(260, 620); }
      const k = Math.min(dt || 16, 50);
      s.queue.forEach((j, i) => { j.x = Math.min(j.x + 0.18 * k, w * 0.9 - i * 14); });
      for (const [key, c] of s.cells) {
        if (!c.done && t > c.t1) { c.done = true; c.verdict = Math.random() < 0.8 ? "AC" : Math.random() < 0.6 ? "WA" : "TLE"; }
        if (c.done && t - c.t1 > 1100) s.cells.delete(key);
      }
      if (s.queue.length && s.queue[0].x >= w * 0.9 - 2) {
        const free = cellsNow.filter((c) => !s.cells.has(c.key));
        if (free.length) {
          const c = free[(Math.random() * free.length) | 0];
          s.cells.set(c.key, { t1: t + rand(700, 1800), done: false });
          s.queue.shift();
        }
      }
      ctx.fillStyle = C.terra; ctx.strokeStyle = C.ink;
      for (const j of s.queue) { ctx.fillRect(j.x - 5, gy - 5, 10, 10); ctx.strokeRect(j.x - 5, gy - 5, 10, 10); }
    },
  };

  /* Opus III — an aqueduct of HNSW layers; a drop of water finds its neighbours. */
  const aqueduct = {
    init(a) { a.s.t0 = -1e9; a.s.path = []; },
    plan(a, t, tiers) {
      const target = rand(0.05, 0.95);
      const path = [];
      let idx = (Math.random() * tiers[0].length) | 0;
      for (let L = 0; L < tiers.length; L++) {
        const nodes = tiers[L];
        if (L > 0) {
          const ux = tiers[L - 1][idx];
          idx = nodes.reduce((b, u, i) => (Math.abs(u - ux) < Math.abs(nodes[b] - ux) ? i : b), 0);
          path.push({ L, i: idx });
        } else path.push({ L, i: idx });
        // greedy walk along the tier toward the target
        let moved = true;
        while (moved) {
          moved = false;
          for (const d of [-1, 1]) {
            const j = idx + d;
            if (j >= 0 && j < nodes.length && Math.abs(nodes[j] - target) < Math.abs(nodes[idx] - target)) { idx = j; path.push({ L, i: idx }); moved = true; break; }
          }
        }
      }
      Object.assign(a.s, { path, target, t0: t });
    },
    draw(a, t) {
      const { ctx, w, h, s } = a;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      skyLines(ctx, w, 0, h * 0.9, t, 9);
      // hills
      ctx.fillStyle = C.bg; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 10) ctx.lineTo(x, h * 0.72 + noise(x * 0.004, 7) * h * 0.12);
      ctx.lineTo(w, h); ctx.closePath(); ctx.fill(); ctx.stroke();

      const counts = [3, 6, 12];
      const tiers = counts.map((n) => Array.from({ length: n }, (_, i) => (i + 0.5) / n));
      const x0 = w * 0.05, W = w * 0.9, top = h * 0.17, H = h * 0.74, th = H / 3;
      const label = clamp(w / 70, 8, 11);
      // channel on top
      ctx.fillStyle = C.bg; ctx.fillRect(x0, top - th * 0.12, W, th * 0.12);
      ctx.strokeRect(x0, top - th * 0.12, W, th * 0.12);
      ctx.strokeStyle = C.fresco === "" ? C.ink : "#6f8f96"; ctx.lineWidth = 1;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        for (let x = x0; x <= x0 + W; x += 8) { const y = top - th * 0.08 + k * 3 + Math.sin(x * 0.05 - t * 0.004 + k) * 1.2; x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        ctx.stroke();
      }
      const key = [];
      tiers.forEach((nodes, L) => {
        const y = top + L * th, n = nodes.length, cw = W / n;
        ctx.fillStyle = C.bg; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
        ctx.fillRect(x0, y, W, th * 0.14); ctx.strokeRect(x0, y, W, th * 0.14);
        hatch(ctx, x0, y, W, th * 0.14, 4, 0, 0.5, C.soft);
        key[L] = [];
        for (let i = 0; i < n; i++) {
          const aw = cw * 0.72, ax = x0 + i * cw + (cw - aw) / 2, ay = y + th * 0.14 + Math.max(2, th * 0.04);
          // piers
          ctx.fillStyle = C.bg; ctx.fillRect(x0 + i * cw, y + th * 0.14, cw, th * 0.86);
          ctx.strokeRect(x0 + i * cw, y + th * 0.14, cw, th * 0.86);
          hatch(ctx, x0 + i * cw + cw * 0.8, y + th * 0.14, cw * 0.2, th * 0.86, 3, 1.2, 0.5, C.soft);
          arch(ctx, ax, ay, aw, th * 0.86 - (ay - y - th * 0.14), { fill: "sky", lw: 1, vous: aw > 26 });
          key[L].push([ax + aw / 2, ay]);
        }
        ctx.font = `600 ${label}px ${DISPLAY}`; ctx.fillStyle = C.terra; ctx.textAlign = "right"; ctx.textBaseline = "middle";
        ctx.fillText(`L${2 - L}`, x0 - 6, y + th * 0.07);
      });
      // nodes at the keystones
      ctx.fillStyle = C.ink;
      key.forEach((row) => row.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y - 4, 3, 0, TAU); ctx.fill(); }));

      if (t - s.t0 > 5200) this.plan(a, t, tiers);
      const pts = s.path.map(({ L, i }) => key[L][i]);
      if (pts.length) {
        const prog = clamp((t - s.t0) / 3200, 0, 1) * (pts.length - 1);
        ctx.strokeStyle = C.terra; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.setLineDash([]);
        ctx.beginPath();
        let hx = pts[0][0], hy2 = pts[0][1] - 4;
        ctx.moveTo(hx, hy2);
        for (let i = 1; i <= Math.ceil(prog) && i < pts.length; i++) {
          const f = Math.min(1, prog - (i - 1));
          hx = lerp(pts[i - 1][0], pts[i][0], f); hy2 = lerp(pts[i - 1][1], pts[i][1], f) - 4;
          ctx.lineTo(hx, hy2);
        }
        ctx.stroke(); ctx.lineCap = "butt";
        ctx.fillStyle = C.terra; ctx.beginPath(); ctx.arc(hx, hy2, 6, 0, TAU); ctx.fill();
        // query mark + neighbours at the end
        const qx = x0 + s.target * W, qy = top + 2 * th + th * 0.9;
        ctx.strokeStyle = C.terra; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(qx - 6, qy - 6); ctx.lineTo(qx + 6, qy + 6); ctx.moveTo(qx + 6, qy - 6); ctx.lineTo(qx - 6, qy + 6); ctx.stroke();
        if (prog >= pts.length - 1) {
          const last = s.path[s.path.length - 1];
          for (const d of [-1, 0, 1]) {
            const n = key[2][last.i + d];
            if (n) { ctx.strokeStyle = C.terra; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(n[0], n[1] - 4, 9, 0, TAU); ctx.stroke(); }
          }
          box(ctx, "k-NN FOUND", key[2][last.i][0], key[2][last.i][1] + 10, { fs: label, align: "center" });
        }
        box(ctx, "QUERY", qx, qy + 10, { fs: label, align: "center", shadow: false });
      }
    },
  };

  /* Opus IV — the Pharos: five beams sweep the sea for threats. */
  const pharos = {
    init(a) {
      const kinds = ["CVE", "SECRET", "DOCKERFILE", "API SURFACE", "ENV LEAK"];
      a.s.ships = Array.from({ length: 6 }, (_, i) => ({ x: rand(0, 1), y: rand(0.6, 0.78), v: rand(0.00002, 0.00005) * (Math.random() < 0.5 ? -1 : 1), kind: kinds[i % 5], hit: -1e9 }));
    },
    draw(a, t) {
      const { ctx, w, h, s } = a;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      skyLines(ctx, w, 0, h * 0.56, t, 7);
      const sea = h * 0.56;
      const lx = w * 0.78, ly = h * 0.2;  // lantern
      // beam (behind tower)
      const ang = Math.PI + 0.45 * Math.sin(t * 0.0006) - 0.1;
      const spread = 0.12;
      inPath(ctx, () => { ctx.moveTo(lx, ly); ctx.lineTo(lx + Math.cos(ang - spread) * w * 1.6, ly + Math.sin(ang - spread) * w * 1.6); ctx.lineTo(lx + Math.cos(ang + spread) * w * 1.6, ly + Math.sin(ang + spread) * w * 1.6); ctx.closePath(); },
        () => { ctx.fillStyle = "rgba(195,145,47,.18)"; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = "rgba(195,145,47,.75)"; ctx.lineWidth = 0.8; ctx.beginPath(); for (let k = -6; k <= 6; k++) { const aa = ang + (k / 6) * spread; ctx.moveTo(lx, ly); ctx.lineTo(lx + Math.cos(aa) * w * 1.6, ly + Math.sin(aa) * w * 1.6); } ctx.stroke(); });
      // sea
      ctx.fillStyle = C.bg; ctx.fillRect(0, sea, w, h - sea);
      ctx.strokeStyle = C.ink;
      for (let y = sea, k = 0; y < h; y += 5 + k * 0.35, k++) {
        ctx.lineWidth = 0.5 + k * 0.03;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 6) { const yy = y + Math.sin(x * (0.05 - k * 0.0008) + t * 0.002 + k) * (1 + k * 0.12); x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
        ctx.stroke();
      }
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, sea); ctx.lineTo(w, sea); ctx.stroke();
      // ships
      const fs = clamp(w / 72, 8, 11);
      for (const sh of s.ships) {
        sh.x = (sh.x + sh.v * 16 + 1.2) % 1.2;
        const x = (sh.x - 0.1) * w, y = sh.y * h, sc = 0.6 + (sh.y - 0.6) * 4;
        const a2 = Math.atan2(y - ly, x - lx);
        let d = a2 - ang; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
        if (Math.abs(d) < spread) sh.hit = t;
        const lit = t - sh.hit < 2600;
        ctx.fillStyle = lit ? C.terra : C.ink; ctx.strokeStyle = C.ink; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x - 16 * sc, y - 4 * sc); ctx.quadraticCurveTo(x, y + 6 * sc, x + 16 * sc, y - 4 * sc); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x, y - 4 * sc); ctx.lineTo(x, y - 26 * sc); ctx.stroke();
        ctx.fillStyle = C.bg; ctx.beginPath(); ctx.moveTo(x, y - 24 * sc); ctx.lineTo(x + 11 * sc, y - 8 * sc); ctx.lineTo(x, y - 8 * sc); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (lit) box(ctx, sh.kind, x - 10, y - 46 * sc, { fs, bg: C.terra, fg: C.bg, shadow: false });
      }
      // rocks
      ctx.fillStyle = C.bg; ctx.beginPath(); ctx.moveTo(w * 0.6, h);
      for (let x = w * 0.6; x <= w; x += 8) ctx.lineTo(x, h * 0.66 + noise(x * 0.02, 3) * h * 0.06 + Math.max(0, (w * 0.66 - x)) * 0.5);
      ctx.lineTo(w, h); ctx.closePath(); ctx.fill(); ctx.stroke();
      inPath(ctx, () => { ctx.moveTo(w * 0.6, h); for (let x = w * 0.6; x <= w; x += 8) ctx.lineTo(x, h * 0.66 + noise(x * 0.02, 3) * h * 0.06 + Math.max(0, (w * 0.66 - x)) * 0.5); ctx.lineTo(w, h); ctx.closePath(); },
        () => { ctx.lineWidth = 0.7; lines(ctx, w * 0.6, h * 0.6, w * 0.4, h * 0.4, 4, 1.0); });
      // tower: three stepped stages
      const stages = [[0.15, 0.36], [0.11, 0.2], [0.075, 0.12]];
      let yb = h * 0.7;
      stages.forEach(([sw, sh2], i) => {
        const ww = Math.min(w * sw, h * sw * 1.4), hh = h * sh2;
        const x = lx - ww / 2, y = yb - hh;
        ctx.fillStyle = C.bg; ctx.fillRect(x, y, ww, hh); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3; ctx.strokeRect(x, y, ww, hh);
        ctx.lineWidth = 0.6; ctx.strokeStyle = C.soft;
        for (let yy = y + 7, r = 0; yy < y + hh; yy += 7, r++) {
          ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + ww, yy); ctx.stroke();
          ctx.beginPath(); for (let xx = x + (r % 2 ? 7 : 0); xx < x + ww; xx += 14) { ctx.moveTo(xx, yy - 7); ctx.lineTo(xx, yy); } ctx.stroke();
        }
        hatch(ctx, x + ww * 0.7, y, ww * 0.3, hh, 3, 1.2, 0.7);
        if (i < 2) { ctx.fillStyle = C.ink; ctx.fillRect(x - 4, y - 4, ww + 8, 5); }
        yb = y - 4;
      });
      // lantern fire
      const fl = 1 + Math.sin(t * 0.02) * 0.12;
      ctx.fillStyle = C.ochre; ctx.beginPath(); ctx.arc(lx, ly, 10 * fl, 0, TAU); ctx.fill();
      ctx.fillStyle = C.terra; ctx.beginPath(); ctx.moveTo(lx - 6, ly + 4); ctx.quadraticCurveTo(lx, ly - 22 * fl, lx + 6, ly + 4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(lx, ly, 14, 0, TAU); ctx.stroke();
    },
  };

  /* Opus V — the city gate: near-twins are stopped and stamped CAUGHT. */
  const porta = {
    init(a) {
      a.s.names = [["serde"], ["tokio"], ["express"], ["crossenv", "cross-env"], ["lodash"], ["numpy"], ["requests"], ["reqeusts", "requests"], ["chalk"], ["colourama", "colorama"], ["anyhow"], ["react"], ["lodahs", "lodash"], ["clap"], ["expres", "express"], ["zod"]];
      a.s.walkers = []; a.s.i = 0; a.s.next = 0;
    },
    draw(a, t, dt) {
      const { ctx, w, h, s } = a;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      skyLines(ctx, w, 0, h * 0.8, t, 8);
      const gy = h * 0.8, gw = Math.min(w * 0.3, h * 0.5), gx = w * 0.5 - gw / 2, gTop = h * 0.3;
      // towers
      const tw = gw * 0.62;
      for (const tx of [gx - tw, gx + gw]) {
        ctx.fillStyle = C.bg; ctx.fillRect(tx, h * 0.16, tw, gy - h * 0.16); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3; ctx.strokeRect(tx, h * 0.16, tw, gy - h * 0.16);
        for (let k = 0; k < 4; k++) { ctx.fillStyle = C.bg; ctx.fillRect(tx + k * tw / 4 + 2, h * 0.16 - 12, tw / 8, 12); ctx.strokeRect(tx + k * tw / 4 + 2, h * 0.16 - 12, tw / 8, 12); }
        ctx.lineWidth = 0.5; ctx.strokeStyle = C.soft;
        for (let yy = h * 0.16 + 9, r = 0; yy < gy; yy += 9, r++) { ctx.beginPath(); ctx.moveTo(tx, yy); ctx.lineTo(tx + tw, yy); ctx.stroke(); }
        hatch(ctx, tx + tw * 0.72, h * 0.16, tw * 0.28, gy - h * 0.16, 3, 1.2, 0.7);
        arch(ctx, tx + tw * 0.32, h * 0.26, tw * 0.36, h * 0.12, { gap: 2.6, vous: false, lw: 1 });
      }
      // gate wall + opening
      ctx.fillStyle = C.bg; ctx.fillRect(gx, h * 0.22, gw, gy - h * 0.22); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3; ctx.strokeRect(gx, h * 0.22, gw, gy - h * 0.22);
      hatch(ctx, gx, h * 0.22, gw, gTop - h * 0.22 - 10, 5, 0, 0.5, C.soft);
      ctx.font = `600 ${clamp(gw / 14, 8, 13)}px ${DISPLAY}`; ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("PORTA · LOCKFILE", gx + gw / 2, h * 0.255);
      arch(ctx, gx + gw * 0.16, gTop, gw * 0.68, gy - gTop, { gap: 3, lw: 1.3 });
      // road
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      hatch(ctx, 0, gy, w, h - gy, 6, 0.06, 0.6, C.soft);

      // names walking through
      const fs = clamp(w / 62, 9, 12);
      if (t > s.next) { const [n, real] = s.names[s.i++ % s.names.length]; s.walkers.push({ n, real, x: -60, st: 0 }); s.next = t + rand(900, 1400); }
      const k = Math.min(dt || 16, 50), gateX = gx + gw / 2;
      for (const wk of s.walkers) {
        if (wk.real && wk.st === 0 && wk.x >= gx - 10) { wk.st = 1; wk.t0 = t; }
        if (wk.st === 1) { if (t - wk.t0 > 1500) { wk.st = 2; } }
        else if (wk.st === 2) { wk.drop = (wk.drop || 0) + 0.12 * k; }
        else wk.x += 0.075 * k;
      }
      s.walkers = s.walkers.filter((wk) => wk.x < w + 80 && (wk.drop || 0) < h * 0.4);
      ctx.font = `600 ${fs}px ${MONO}`;
      for (const wk of s.walkers) {
        const y = gy - fs * 2.4 + (wk.drop || 0);
        ctx.globalAlpha = wk.drop ? clamp(1 - wk.drop / (h * 0.3), 0, 1) : 1;
        const tw2 = box(ctx, wk.n, wk.x, y, { fs, bg: wk.st ? C.terra : C.bg, fg: wk.st ? C.bg : C.ink, shadow: !wk.st });
        if (wk.st) {
          ctx.strokeStyle = C.bg; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(wk.x + 4, y + fs * 0.85); ctx.lineTo(wk.x + tw2 - 4, y + fs * 0.85); ctx.stroke();
          if (wk.st === 1) {
            ctx.save(); ctx.translate(gateX, gTop - 18); ctx.rotate(-0.08);
            box(ctx, `CAUGHT · d=1 → ${wk.real}`, 0, -fs, { fs, bg: C.bg, fg: C.terra, border: C.terra, align: "center" });
            ctx.restore();
          }
        }
        ctx.globalAlpha = 1;
      }
    },
  };

  /* Opus VI — a mosaic laid one tessera at a time, each emitted as a QOI op. */
  const mosaic = {
    init(a) {
      const Cn = 30, Rn = 18, tiles = [];
      const pal = ["#efe4cf", "#d9c9a8", C.ochre, C.terra, C.ink, "#9fb4b6"];
      for (let y = 0; y < Rn; y++) for (let x = 0; x < Cn; x++) {
        let c = 0;
        const bx = Math.min(x, Cn - 1 - x), by = Math.min(y, Rn - 1 - y);
        const border = bx < 3 || by < 3;
        if (border) {
          // three-band frame: ink, ochre, then a chequer of terracotta on cream
          const v = Math.min(bx, by);
          c = v === 0 ? 4 : v === 1 ? 2 : (x + y) % 2 ? 3 : 1;
        } else {
          const d = Math.hypot(x - Cn / 2 + 0.5, (y - Rn / 2 + 0.5) * 1.2);
          c = d < 2.2 ? 3 : d < 3.4 ? 2 : d < 4.4 ? 4 : d < 5.6 ? 5 : (x + y) % 7 === 0 ? 1 : 0;
        }
        tiles.push({ c, jx: rand(-0.12, 0.12), jy: rand(-0.12, 0.12), r: rand(-0.12, 0.12) });
      }
      Object.assign(a.s, { Cn, Rn, tiles, pal, i: 0, ops: [], last: 0, index: new Array(64).fill(-1) });
    },
    op(s) {
      const L = [0.92, 0.8, 0.6, 0.45, 0.12, 0.66];
      const v = s.tiles[s.i].c, prev = s.i ? s.tiles[s.i - 1].c : -1;
      const hsh = (v * 37 + 11) % 64;
      let op;
      if (v === prev) op = "RUN";
      else if (s.index[hsh] === v) op = "INDEX";
      else if (prev >= 0 && Math.abs(L[v] - L[prev]) < 0.13) op = "DIFF";
      else if (prev >= 0 && Math.abs(L[v] - L[prev]) < 0.36) op = "LUMA";
      else op = "RGB";
      s.index[hsh] = v;
      return op;
    },
    draw(a, t) {
      const { ctx, w, h, s } = a;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const gx = w * 0.06, gy = h * 0.14, gw = w * 0.88, gh = h * 0.66;
      const cw = gw / s.Cn, ch = gh / s.Rn, sz = Math.min(cw, ch);
      const ox = gx + (gw - sz * s.Cn) / 2, oy = gy + (gh - sz * s.Rn) / 2;
      if (t - s.last > 30) {
        s.last = t;
        if (s.hold && t < s.hold) { /* admire the finished mosaic */ }
        else {
          if (s.hold) { s.hold = 0; s.i = 0; s.ops = []; s.index.fill(-1); }
          for (let n = 0; n < 3 && s.i < s.tiles.length; n++) {
            const op = this.op(s);
            const lastOp = s.ops[s.ops.length - 1];
            if (op === "RUN" && lastOp?.op === "RUN") lastOp.n++; else s.ops.push({ op, n: 1 });
            if (s.ops.length > 40) s.ops.shift();
            s.i++;
          }
          if (s.i >= s.tiles.length) s.hold = t + 2200;
        }
      }
      // mortar bed
      ctx.fillStyle = "#e9dfcb"; ctx.fillRect(ox - 4, oy - 4, sz * s.Cn + 8, sz * s.Rn + 8);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.strokeRect(ox - 4, oy - 4, sz * s.Cn + 8, sz * s.Rn + 8);
      for (let k = 0; k < s.tiles.length; k++) {
        const tl = s.tiles[k], x = ox + (k % s.Cn) * sz, y = oy + Math.floor(k / s.Cn) * sz;
        ctx.save(); ctx.translate(x + sz / 2 + tl.jx * sz, y + sz / 2 + tl.jy * sz); ctx.rotate(tl.r);
        const q = sz * 0.84;
        if (k < s.i) {
          ctx.fillStyle = s.pal[tl.c]; ctx.fillRect(-q / 2, -q / 2, q, q);
          ctx.strokeStyle = "rgba(34,29,23,.35)"; ctx.lineWidth = 0.6; ctx.strokeRect(-q / 2, -q / 2, q, q);
        } else {
          ctx.globalAlpha = 0.22; ctx.fillStyle = s.pal[tl.c]; ctx.fillRect(-q / 2, -q / 2, q, q); ctx.globalAlpha = 1;
          ctx.strokeStyle = "rgba(34,29,23,.25)"; ctx.lineWidth = 0.6; ctx.strokeRect(-q / 2, -q / 2, q, q);
        }
        ctx.restore();
      }
      if (s.i < s.tiles.length) {
        const cx = ox + (s.i % s.Cn) * sz, cy = oy + Math.floor(s.i / s.Cn) * sz;
        ctx.strokeStyle = C.terra; ctx.lineWidth = 2.5; ctx.strokeRect(cx - 1, cy - 1, sz + 2, sz + 2);
      }

      // op stream
      const fs = clamp(w / 76, 8, 11);
      ctx.font = `600 ${fs}px ${MONO}`;
      let x = gx; const y = h * 0.86;
      ctx.fillStyle = C.ink; ctx.textBaseline = "middle"; ctx.textAlign = "left";
      ctx.font = `600 ${fs}px ${DISPLAY}`; ctx.fillText("OUT ▸", x, y + fs * 0.8); x += ctx.measureText("OUT ▸ ").width + 6;
      ctx.font = `600 ${fs}px ${MONO}`;
      const items = [];
      for (let k = s.ops.length - 1; k >= 0; k--) {
        const o = s.ops[k], lab = o.op === "RUN" ? `RUN×${o.n}` : o.op;
        const width = items.reduce((m, l) => m + ctx.measureText(l).width + 22, 0) + ctx.measureText(lab).width + 22;
        if (width > gx + gw - x) break;
        items.unshift(lab);
      }
      items.forEach((lab, k) => { x += box(ctx, lab, x, y, { fs, bg: k === items.length - 1 ? C.terra : C.bg, fg: k === items.length - 1 ? C.bg : C.ink, shadow: false }) + 6; });
    },
  };

  /* Patent — Ambulatio: a walker with the smart cane.
     SEE (camera cone + boxes) · FOLLOW (track IDs + trails) · BUZZ (haptics before contact) · ROUTE (GPS stress map). */
  const cane = {
    init(a) {
      const s = a.s;
      Object.assign(s, { x: 0, walk: 0, slow: 1, obs: [], next: 600, id: 7, taps: [], last: { see: -1e9, follow: -1e9, buzz: -1e9, route: -1e9 }, tapPhase: 0 });
      // map: 7×5 street nodes, 6×4 blocks with stress
      const G = { cols: 7, rows: 5 };
      G.stress = Array.from({ length: (G.cols - 1) * (G.rows - 1) }, () => rand(0, 0.25));
      [3, 8, 14].forEach((i) => (G.stress[i] = rand(0.55, 0.85)));
      G.start = 0 * G.cols + 0; G.goal = (G.rows - 1) * G.cols + (G.cols - 1);
      G.path = []; G.prog = 0; G.old = null; G.oldT = 0;
      s.G = G; this.route(s, G.start);
    },
    cell(G, cx, cy) { return cx < 0 || cy < 0 || cx >= G.cols - 1 || cy >= G.rows - 1 ? 0.15 : G.stress[cy * (G.cols - 1) + cx]; },
    edgeCost(G, a, b) {
      const ax = a % G.cols, ay = (a / G.cols) | 0, bx = b % G.cols, by = (b / G.cols) | 0;
      let s1, s2;
      if (ay === by) { const x = Math.min(ax, bx); s1 = this.cell(G, x, ay - 1); s2 = this.cell(G, x, ay); }
      else { const y = Math.min(ay, by); s1 = this.cell(G, ax - 1, y); s2 = this.cell(G, ax, y); }
      return 1 + ((s1 + s2) / 2) * 6;
    },
    route(s, from) {
      const G = s.G, N = G.cols * G.rows, dist = new Array(N).fill(Infinity), prev = new Array(N).fill(-1), done = new Array(N).fill(false);
      dist[from] = 0;
      for (let it = 0; it < N; it++) {
        let u = -1;
        for (let i = 0; i < N; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
        if (u < 0 || dist[u] === Infinity) break;
        done[u] = true;
        const ux = u % G.cols, uy = (u / G.cols) | 0;
        for (const [nx, ny] of [[ux + 1, uy], [ux - 1, uy], [ux, uy + 1], [ux, uy - 1]]) {
          if (nx < 0 || ny < 0 || nx >= G.cols || ny >= G.rows) continue;
          const v = ny * G.cols + nx, nd = dist[u] + this.edgeCost(G, u, v);
          if (nd < dist[v]) { dist[v] = nd; prev[v] = u; }
        }
      }
      const path = [];
      for (let v = G.goal; v >= 0; v = prev[v]) { path.unshift(v); if (v === from) break; }
      G.path = path; G.prog = 0;
    },
    draw(a, t, dt) {
      const { ctx, w, h, s } = a;
      const k = Math.min(dt || 16, 50);
      const u = h / 100, gy = h * 0.84, H = Math.min(40 * u, w * 0.2);
      const small = w < 560;

      // pace: the walker slows when the cane buzzes
      const buzzing = t - s.last.buzz < 700;
      s.slow = lerp(s.slow, buzzing ? 0.3 : 1, 0.05);
      const v = w * 0.00011 * s.slow;
      s.x += v * k; s.walk += 0.0062 * k * s.slow;

      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      skyLines(ctx, w, 0, gy - 44 * u, t, 8);
      // far hills
      ctx.strokeStyle = C.soft; ctx.lineWidth = 1; ctx.beginPath();
      for (let x = 0; x <= w; x += 10) { const y = gy - 46 * u + noise((x + s.x * 0.15) * 0.004, 5) * 10 * u; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
      // mid: a Roman arcade scrolling past
      const bay = Math.max(70, 26 * u), off = (s.x * 0.45) % bay, archTop = gy - 38 * u;
      ctx.fillStyle = C.stone; ctx.fillRect(0, archTop - 6 * u, w, 38 * u + 6 * u);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.strokeRect(-2, archTop - 6 * u, w + 4, 6 * u);
      hatch(ctx, 0, archTop - 6 * u, w, 6 * u, 4, 0, 0.5, C.soft);
      for (let x = -off - bay; x < w + bay; x += bay) arch(ctx, x + bay * 0.18, archTop + 2 * u, bay * 0.64, 36 * u - 2 * u, { gap: 4, lw: 0.8, vous: !small });
      // ground + paving
      ctx.fillStyle = C.bg; ctx.fillRect(0, gy, w, h - gy);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      ctx.lineWidth = 0.7; ctx.strokeStyle = C.soft;
      const pv = 9 * u, po = s.x % pv;
      ctx.beginPath(); for (let x = -po; x < w; x += pv) { ctx.moveTo(x, gy); ctx.lineTo(x - 3 * u, h); } ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, gy + (h - gy) * 0.5); ctx.lineTo(w, gy + (h - gy) * 0.5); ctx.stroke();

      // the walker (in a toga, naturally)
      const wx = w * (small ? 0.16 : 0.2), ph = s.walk;
      const hipY = gy - H * 0.46, shY = gy - H * 0.84;
      ctx.strokeStyle = C.ink; ctx.lineCap = "round";
      for (const sgn of [1, -1]) {
        const fx = wx + Math.sin(ph) * sgn * H * 0.13, lift = Math.max(0, Math.cos(ph) * sgn) * H * 0.05;
        ctx.lineWidth = Math.max(2, H * 0.045);
        ctx.beginPath(); ctx.moveTo(wx, hipY); ctx.quadraticCurveTo(wx + (fx - wx) * 0.3 + H * 0.03, gy - H * 0.24, fx, gy - lift); ctx.stroke();
      }
      const toga = () => { ctx.moveTo(wx - H * 0.1, shY); ctx.lineTo(wx + H * 0.1, shY); ctx.lineTo(wx + H * 0.15, gy - H * 0.36); ctx.lineTo(wx - H * 0.16, gy - H * 0.33); ctx.closePath(); };
      ctx.fillStyle = C.pink; ctx.beginPath(); toga(); ctx.fill();
      inPath(ctx, toga, () => { ctx.lineWidth = 0.8; ctx.strokeStyle = C.soft; lines(ctx, wx - H * 0.2, shY, H * 0.4, H * 0.5, 4, 1.0); });
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); toga(); ctx.stroke();
      ctx.strokeStyle = C.terra; ctx.lineWidth = Math.max(2, H * 0.03);
      ctx.beginPath(); ctx.moveTo(wx - H * 0.08, shY + 2); ctx.lineTo(wx + H * 0.13, gy - H * 0.38); ctx.stroke();
      // head + laurel
      ctx.fillStyle = C.bg; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(wx + H * 0.01, shY - H * 0.09, H * 0.075, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = C.terra; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(wx + H * 0.01, shY - H * 0.09, H * 0.08, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();

      // arm + cane
      const buzzJ = buzzing ? Math.sin(t * 0.25) * 1.4 : 0;
      const hx = wx + H * 0.2 + buzzJ, hY = gy - H * 0.6;
      ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(2, H * 0.04);
      ctx.beginPath(); ctx.moveTo(wx + H * 0.06, shY + H * 0.04); ctx.lineTo(hx, hY); ctx.stroke();
      const T = 820 / Math.max(0.35, s.slow);
      s.tapPhase += (k / T) * TAU;
      const lift = Math.max(0, Math.sin(s.tapPhase)) * H * 0.07;
      const tipX = hx + H * 0.62, tipY = gy - lift;
      if (Math.sin(s.tapPhase) < 0 && !s.down) { s.down = true; s.taps.push({ x: tipX, t0: t }); }
      if (Math.sin(s.tapPhase) > 0) s.down = false;
      ctx.lineWidth = Math.max(2.5, H * 0.035); ctx.strokeStyle = C.ink;
      ctx.beginPath(); ctx.moveTo(hx - H * 0.03, hY - H * 0.03); ctx.lineTo(tipX, tipY); ctx.stroke();
      ctx.strokeStyle = C.bg; ctx.lineWidth = Math.max(1, H * 0.012);
      for (let i = 0.55; i < 0.95; i += 0.13) { const x = lerp(hx, tipX, i), y = lerp(hY, tipY, i); ctx.beginPath(); ctx.moveTo(x - 2, y - 2); ctx.lineTo(x + 2, y + 2); ctx.stroke(); }
      ctx.lineCap = "butt";
      // tap ripples (pink)
      s.taps = s.taps.filter((tp) => t - tp.t0 < 700);
      for (const tp of s.taps) {
        const q = (t - tp.t0) / 700;
        ctx.strokeStyle = C.pink2; ctx.globalAlpha = 1 - q; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(tp.x - (s.x - (tp.sx ?? (tp.sx = s.x))), gy, 6 + q * 28, 2 + q * 7, 0, 0, TAU); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // sensor module on the cane
      const mx = lerp(hx, tipX, 0.16), my = lerp(hY, tipY, 0.16);
      ctx.fillStyle = C.terra; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
      ctx.fillRect(mx - 7, my - 6, 16, 11); ctx.strokeRect(mx - 7, my - 6, 16, 11);
      ctx.fillStyle = C.bg; ctx.beginPath(); ctx.arc(mx + 5, my - 0.5, 2.6, 0, TAU); ctx.fill();

      // camera cone
      const ang = 0.17, aim = 0.05, L = w - mx;
      const ex1 = mx + Math.cos(aim - ang) * L, ey1 = my + Math.sin(aim - ang) * L;
      const ex2 = mx + Math.cos(aim + ang) * L, ey2 = my + Math.sin(aim + ang) * L;
      const cone = () => { ctx.moveTo(mx + 9, my); ctx.lineTo(ex1, ey1); ctx.lineTo(ex2, ey2); ctx.closePath(); };
      ctx.fillStyle = "rgba(226,103,45,.09)"; ctx.beginPath(); cone(); ctx.fill();
      ctx.strokeStyle = C.terra; ctx.lineWidth = 1.2; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(mx + 9, my); ctx.lineTo(ex1, ey1); ctx.moveTo(mx + 9, my); ctx.lineTo(ex2, ey2); ctx.stroke(); ctx.setLineDash([]);
      const sweep = aim + Math.sin(t * 0.003) * ang * 0.9;
      inPath(ctx, cone, () => { ctx.strokeStyle = "rgba(226,103,45,.55)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(sweep) * L, my + Math.sin(sweep) * L); ctx.stroke(); });

      // obstacles
      if (t > s.next) {
        const kinds = ["PERSON", "COLUMN", "STEP", "CART", "PERSON", "POTHOLE"];
        s.obs.push({ kind: kinds[(Math.random() * kinds.length) | 0], wxp: s.x + w + 40, id: s.id++, trail: [], tt: 0, buzzed: false, routed: false, walk: rand(0, 6) });
        s.next = t + rand(2300, 3600) / Math.max(0.5, s.slow);
      }
      const fs = clamp(w / 85, 8, 11);
      for (const o of s.obs) {
        if (o.kind === "PERSON") { o.wxp -= w * 0.00006 * k; o.walk += 0.006 * k; }
        const x = o.wxp - s.x;
        o.sx = x;
        if (o.kind === "PERSON" && t - o.tt > 110) { o.tt = t; o.trail.push(o.wxp); if (o.trail.length > 9) o.trail.shift(); }
        let bw, bh;
        // as an obstacle reaches the cane the walker steps around it: it fades out of the way
        const pass = clamp((x - wx) / Math.max(1, tipX - wx), 0, 1);
        ctx.globalAlpha = pass;
        ctx.fillStyle = C.bg; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
        if (o.kind === "PERSON") {
          bw = H * 0.34; bh = H * 0.98;
          ctx.lineWidth = Math.max(2, H * 0.04); ctx.lineCap = "round";
          for (const sgn of [1, -1]) { const fx = x + Math.sin(o.walk) * sgn * H * 0.12; ctx.beginPath(); ctx.moveTo(x, gy - H * 0.46); ctx.lineTo(fx, gy); ctx.stroke(); }
          ctx.lineCap = "butt"; ctx.lineWidth = 1.2;
          const body = () => { ctx.moveTo(x - H * 0.09, gy - H * 0.84); ctx.lineTo(x + H * 0.09, gy - H * 0.84); ctx.lineTo(x + H * 0.14, gy - H * 0.36); ctx.lineTo(x - H * 0.15, gy - H * 0.34); ctx.closePath(); };
          ctx.fillStyle = C.stone; ctx.beginPath(); body(); ctx.fill();
          inPath(ctx, body, () => { ctx.lineWidth = 0.7; ctx.strokeStyle = C.ink2; lines(ctx, x - H * 0.2, gy - H * 0.9, H * 0.4, H * 0.6, 3.5, 2.2); });
          ctx.strokeStyle = C.ink; ctx.beginPath(); body(); ctx.stroke();
          ctx.fillStyle = C.bg; ctx.beginPath(); ctx.arc(x, gy - H * 0.92, H * 0.07, 0, TAU); ctx.fill(); ctx.stroke();
        } else if (o.kind === "COLUMN") {
          bw = H * 0.22; bh = H * 0.62; column(ctx, x, gy, bh, bw * 0.7, { flutes: 8, lw: 1.1 });
        } else if (o.kind === "STEP") {
          bw = H * 0.9; bh = H * 0.12;
          ctx.fillStyle = C.stone; ctx.fillRect(x - bw / 2, gy - bh, bw, bh); ctx.strokeRect(x - bw / 2, gy - bh, bw, bh);
          hatch(ctx, x - bw / 2, gy - bh, bw, bh, 3, 0.3, 0.6);
        } else if (o.kind === "CART") {
          bw = H * 0.8; bh = H * 0.5;
          ctx.fillStyle = C.bg; ctx.fillRect(x - bw / 2, gy - bh, bw, bh * 0.62); ctx.strokeRect(x - bw / 2, gy - bh, bw, bh * 0.62);
          hatch(ctx, x - bw / 2, gy - bh, bw, bh * 0.62, 3.5, 0.15, 0.6);
          for (const d of [-0.28, 0.28]) {
            ctx.fillStyle = C.bg; ctx.beginPath(); ctx.arc(x + d * bw, gy - bh * 0.22, bh * 0.22, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.beginPath(); for (let sp = 0; sp < 6; sp++) { const aa = sp * Math.PI / 3 + s.x * 0.02; ctx.moveTo(x + d * bw, gy - bh * 0.22); ctx.lineTo(x + d * bw + Math.cos(aa) * bh * 0.22, gy - bh * 0.22 + Math.sin(aa) * bh * 0.22); } ctx.stroke();
          }
        } else {
          bw = H * 0.6; bh = H * 0.08;
          ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(x, gy + bh * 0.4, bw / 2, bh * 0.6, 0, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
        // FOLLOW: track trail
        if (o.kind === "PERSON" && o.trail.length > 1 && x < w * 0.95 && pass > 0.3) {
          ctx.fillStyle = C.terra;
          o.trail.forEach((tx, i) => { ctx.globalAlpha = (i + 1) / o.trail.length; ctx.beginPath(); ctx.arc(tx - s.x, gy - H * 0.5, 2.2, 0, TAU); ctx.fill(); });
          ctx.globalAlpha = 1;
          s.last.follow = t;
        }
        // SEE: inside the cone → box + label
        const dTip = x - bw / 2 - tipX;
        if (x - bw / 2 < w * 0.97 && x > mx + 20 && pass > 0.5) {
          const top = o.kind === "POTHOLE" ? gy - 4 : gy - bh;
          const pad = 5;
          ctx.strokeStyle = C.terra; ctx.lineWidth = 2; ctx.strokeRect(x - bw / 2 - pad, top - pad, bw + pad * 2, (o.kind === "POTHOLE" ? bh + 8 : bh) + pad * 2);
          const near = clamp(1 - dTip / (w * 0.6), 0, 1);
          const lab = `${o.kind} #${String(o.id).padStart(2, "0")}`;
          const tw = box(ctx, lab, x - bw / 2 - pad, top - pad - fs * 2.3, { fs, bg: C.pink, shadow: false });
          // proximity pips
          for (let i = 0; i < 3; i++) { ctx.fillStyle = near > (i + 1) / 4 ? C.terra : C.faint; ctx.fillRect(x - bw / 2 - pad + tw + 4 + i * 7, top - pad - fs * 1.7, 5, fs * 0.9); }
          s.last.see = t;
          // BUZZ: haptics before contact
          if (dTip < H * 0.75 && dTip > -bw) { s.last.buzz = t; o.buzzed = true; }
          // ROUTE: big obstacles push stress into the map and trigger a reroute
          if (!o.routed && dTip < H * 1.2 && o.kind !== "POTHOLE") {
            o.routed = true;
            const G = s.G, i = Math.min(Math.floor(G.prog) + 1, G.path.length - 1), node = G.path[i];
            const cx = clamp((node % G.cols) - (Math.random() < 0.5 ? 1 : 0), 0, G.cols - 2), cy = clamp(((node / G.cols) | 0) - (Math.random() < 0.5 ? 1 : 0), 0, G.rows - 2);
            G.stress[cy * (G.cols - 1) + cx] = 1;
            G.old = G.path.slice(Math.floor(G.prog)); G.oldT = t;
            this.route(s, G.path[Math.floor(G.prog)]);
            s.last.route = t;
          }
        }
      }
      s.obs = s.obs.filter((o) => o.sx === undefined || o.sx > -H);

      // haptic rings at the handle
      if (buzzing) {
        for (let i = 0; i < 3; i++) {
          const q = ((t * 0.004) + i / 3) % 1;
          ctx.strokeStyle = C.pink2; ctx.globalAlpha = 1 - q; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(hx, hY, 8 + q * 26, 0, TAU); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(hx - 10, hY - H * 0.3); ctx.rotate(-0.12);
        ctx.font = `700 ${clamp(w / 40, 14, 26)}px ${DISPLAY}`; ctx.fillStyle = C.pink; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineJoin = "round";
        ctx.strokeText("BZZ!", 0, 0); ctx.fillText("BZZ!", 0, 0); ctx.restore();
      }

      // GPS stress map inset
      const G = s.G;
      G.stress = G.stress.map((v) => Math.max(0.08, v - 0.00004 * k));
      const mw = small ? Math.min(w * 0.4, 150) : Math.min(w * 0.3, 300), mh = mw * 0.66;
      const ix = w - mw - 14, iy = small ? h * 0.06 : 16;
      ctx.fillStyle = C.bg; ctx.fillRect(ix, iy, mw, mh); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.strokeRect(ix, iy, mw, mh);
      ctx.fillStyle = C.ink; ctx.fillRect(ix + 3, iy + mh, mw, 3); ctx.fillRect(ix + mw, iy + 3, 3, mh);
      const gx0 = ix + mw * 0.08, gy0 = iy + mh * 0.2, gw = mw * 0.84, gh = mh * 0.7;
      const NX = (n) => gx0 + ((n % G.cols) / (G.cols - 1)) * gw, NY = (n) => gy0 + (((n / G.cols) | 0) / (G.rows - 1)) * gh;
      const cw = gw / (G.cols - 1), chh = gh / (G.rows - 1);
      G.stress.forEach((v, i) => {
        const cx = i % (G.cols - 1), cy = (i / (G.cols - 1)) | 0;
        ctx.fillStyle = `rgba(226,103,45,${(v * 0.85).toFixed(3)})`; ctx.fillRect(gx0 + cx * cw + 2, gy0 + cy * chh + 2, cw - 4, chh - 4);
      });
      ctx.strokeStyle = C.soft; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let r = 0; r < G.rows; r++) { ctx.moveTo(gx0, gy0 + r * chh); ctx.lineTo(gx0 + gw, gy0 + r * chh); }
      for (let c = 0; c < G.cols; c++) { ctx.moveTo(gx0 + c * cw, gy0); ctx.lineTo(gx0 + c * cw, gy0 + gh); }
      ctx.stroke();
      if (G.old && t - G.oldT < 1600) {
        ctx.strokeStyle = C.ink2; ctx.setLineDash([3, 4]); ctx.lineWidth = 1.5; ctx.globalAlpha = 1 - (t - G.oldT) / 1600;
        ctx.beginPath(); G.old.forEach((n, i) => (i ? ctx.lineTo(NX(n), NY(n)) : ctx.moveTo(NX(n), NY(n)))); ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath();
      G.path.forEach((n, i) => (i ? ctx.lineTo(NX(n), NY(n)) : ctx.moveTo(NX(n), NY(n)))); ctx.stroke();
      G.prog += 0.00055 * k * s.slow;
      if (G.prog >= G.path.length - 1) { const g = G.goal; G.goal = G.path[0] === g ? G.start : G.path[0]; G.start = g; this.route(s, g); }
      const i0 = Math.floor(G.prog), fr = G.prog - i0, n0 = G.path[i0], n1 = G.path[Math.min(i0 + 1, G.path.length - 1)];
      const dotX = lerp(NX(n0), NX(n1), fr), dotY = lerp(NY(n0), NY(n1), fr);
      ctx.fillStyle = C.terra; ctx.beginPath(); ctx.arc(dotX, dotY, small ? 3.5 : 5, 0, TAU); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(NX(G.goal), NY(G.goal), 3, 0, TAU); ctx.fill();
      ctx.font = `600 ${clamp(mw / 26, 7, 10)}px ${DISPLAY}`; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = C.ink;
      ctx.fillText("GPS STRESS MAP", ix + mw * 0.08, iy + mh * 0.1);
      if (t - s.last.route < 1600) box(ctx, "REROUTED", ix + mw * 0.55, iy + mh * 0.03, { fs: clamp(mw / 28, 7, 10), bg: C.terra, fg: C.bg, shadow: false });

      // phase chips: SEE · FOLLOW · BUZZ · ROUTE
      const chips = [["SEE", "see"], ["FOLLOW", "follow"], ["BUZZ", "buzz"], ["ROUTE", "route"]];
      ctx.font = `600 ${fs}px ${MONO}`;
      const chipsW = chips.reduce((m, [lab]) => m + ctx.measureText(lab).width + 12 + 8, 0);
      let cxp = w - chipsW - 10; const cyp = h - fs * 2.6 - 10;
      for (const [lab, key] of chips) {
        const on = t - s.last[key] < 900;
        cxp += box(ctx, lab, cxp, cyp, { fs, bg: on ? C.terra : C.bg, fg: on ? C.bg : C.ink2, border: on ? C.ink : C.soft, shadow: on }) + 8;
      }
    },
  };

  /* Stack — a single Ionic column per layer (static). */
  const columnFig = {
    static: true,
    draw(a) {
      const { ctx, w, h } = a;
      ctx.clearRect(0, 0, w, h);
      const W = Math.min(w * 0.3, h * 0.16);
      column(ctx, w / 2, h - 1, h - 2, W, { flutes: 16, lw: 1.3 });
    },
  };

  /* Footer — a triumphal arch; the CTA stands in its opening (static). */
  const archFig = {
    static: true,
    draw(a) {
      const { ctx, w, h } = a;
      ctx.fillStyle = C.terra; ctx.fillRect(0, 0, w, h);
      skyLines(ctx, w, 0, h, 0, 9, "rgba(184,78,28,.45)");
      const W = Math.min(w * 0.96, h * 1.6), x0 = (w - W) / 2, top = h * 0.08, gy = h * 0.92;
      const attic = (gy - top) * 0.18;
      // body
      ctx.fillStyle = C.bg; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6;
      ctx.fillRect(x0, top, W, gy - top); ctx.strokeRect(x0, top, W, gy - top);
      // attic + cornice
      ctx.strokeRect(x0 - 10, top + attic, W + 20, 10);
      hatch(ctx, x0 - 10, top + attic, W + 20, 10, 3, 0, 0.7);
      ctx.font = `600 ${clamp(W / 40, 10, 20)}px ${DISPLAY}`; ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("VENI · VIDI · VICI", w / 2, top + attic * 0.5);
      // masonry
      ctx.strokeStyle = C.faint; ctx.lineWidth = 0.6;
      for (let y = top + attic + 18, r = 0; y < gy; y += 14, r++) {
        ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + W, y); ctx.stroke();
        ctx.beginPath(); for (let x = x0 + (r % 2 ? 22 : 0); x < x0 + W; x += 44) { ctx.moveTo(x, y - 14); ctx.lineTo(x, y); } ctx.stroke();
      }
      // central opening (bright, the CTA sits here) + side openings
      const cw = W * 0.42;
      arch(ctx, w / 2 - cw / 2, top + attic + (gy - top) * 0.1, cw, gy - top - attic - (gy - top) * 0.1, { fill: "orange", lw: 1.8 });
      const sw = W * 0.13;
      for (const d of [-1, 1]) {
        const cx = w / 2 + d * W * 0.33;
        arch(ctx, cx - sw / 2, gy - (gy - top) * 0.42, sw, (gy - top) * 0.42, { gap: 3, lw: 1.3 });
        // relief panel
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.strokeRect(cx - sw * 0.7, top + attic + 30, sw * 1.4, (gy - top) * 0.16);
        hatch(ctx, cx - sw * 0.7, top + attic + 30, sw * 1.4, (gy - top) * 0.16, 4, 0.6, 0.5, C.soft);
      }
      // engaged columns
      for (const u of [-0.47, -0.235, 0.235, 0.47]) column(ctx, w / 2 + u * W, gy, (gy - top - attic - 12), Math.max(10, W * 0.028), { lw: 1.2 });
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      hatch(ctx, 0, gy, w, h - gy, 5, 0.08, 0.6, C.soft);
    },
  };

  /* Opus VII — the loom: sutras on a ring, each word a thread through the rules that built it. */
  const loom = {
    init(a) {
      const N = 96;
      const WORDS = [["gacchati", 31], ["rājā", 24], ["adevīt", 28], ["yacchat", 30], ["jagāma", 34], ["āsiṣādayiṣate", 77]];
      Object.assign(a.s, { N, hub: 14, trip: Math.round(N * 0.9), WORDS, k: 0, threads: [], cur: null });
    },
    thread(s) {
      const [name, steps] = s.WORDS[s.k++ % s.WORDS.length];
      // a derivation: through the aṅga definition (hub), a run of operational rules, into the tripādī, ending on the last sūtra
      const pts = [(Math.random() * 10) | 0, s.hub];
      const mid = 3 + ((Math.random() * 4) | 0);
      for (let i = 0; i < mid; i++) pts.push(18 + ((Math.random() * (s.trip - 20)) | 0));
      pts.push(s.trip + 1 + ((Math.random() * (s.N - s.trip - 3)) | 0), s.N - 1);
      return { name, steps, pts, t0: 0 };
    },
    draw(a, t) {
      const { ctx, w, h, s } = a;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      skyLines(ctx, w, 0, h, t, 9);
      const cx = w * 0.5, cy = h * 0.53, R = Math.min(w * 0.36, h * 0.38);
      const ang = (i) => -Math.PI / 2 + (i / s.N) * TAU;
      const P = (i, r = R) => [cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r];

      // frame of the loom: a stone ring with the tripādī band hatched in terracotta
      ctx.fillStyle = C.stone; ctx.beginPath(); ctx.arc(cx, cy, R + 16, 0, TAU); ctx.arc(cx, cy, R + 4, 0, TAU, true); ctx.fill();
      inPath(ctx, () => { ctx.arc(cx, cy, R + 16, ang(s.trip), ang(s.N)); ctx.arc(cx, cy, R + 4, ang(s.N), ang(s.trip), true); ctx.closePath(); },
        () => { ctx.strokeStyle = C.terra; ctx.lineWidth = 1; lines(ctx, cx - R - 20, cy - R - 20, (R + 20) * 2, (R + 20) * 2, 3.5, 0.9); });
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(cx, cy, R + 16, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, TAU); ctx.stroke();
      // book divisions I–VIII
      const fs = clamp(w / 70, 8, 11);
      ctx.font = `600 ${fs}px ${DISPLAY}`; ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (let b = 0; b < 8; b++) {
        const i0 = (b / 8) * s.N;
        const [x0, y0] = P(i0, R + 4), [x1, y1] = P(i0, R + 16);
        ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        const [lx, ly] = P(i0 + s.N / 16, R + 30);
        ctx.fillText(["I", "II", "III", "IV", "V", "VI", "VII", "VIII"][b], lx, ly);
      }
      // the 96 warp pins
      for (let i = 0; i < s.N; i++) {
        const [x, y] = P(i);
        ctx.fillStyle = i === s.hub || i === s.N - 1 ? C.terra : i >= s.trip ? C.ochre : C.bg;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(x, y, i === s.hub || i === s.N - 1 ? 4 : 2.3, 0, TAU); ctx.fill(); ctx.stroke();
      }

      // threads
      const DUR = 2600, HOLD = 1100;
      if (!s.cur || t - s.cur.t0 > DUR + HOLD) {
        if (s.cur) { s.threads.push(s.cur); if (s.threads.length > 7) s.threads.shift(); }
        s.cur = this.thread(s); s.cur.t0 = t;
      }
      const curve = (th, upto) => {
        const segs = th.pts.length - 1, end = upto * segs;
        ctx.beginPath();
        const [sx, sy] = P(th.pts[0]); ctx.moveTo(sx, sy);
        for (let k = 0; k < segs && k < end; k++) {
          const [x0, y0] = P(th.pts[k]), [x1, y1] = P(th.pts[k + 1]);
          const mx = cx + ((x0 + x1) / 2 - cx) * 0.25, my = cy + ((y0 + y1) / 2 - cy) * 0.25;
          const f = Math.min(1, end - k);
          for (let q = 1; q <= 12; q++) {
            const u = (q / 12) * f;
            ctx.lineTo((1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1);
          }
        }
        ctx.stroke();
      };
      s.threads.forEach((th, i) => { ctx.strokeStyle = C.soft; ctx.globalAlpha = 0.35 + (i / s.threads.length) * 0.4; ctx.lineWidth = 0.9; curve(th, 1); });
      ctx.globalAlpha = 1;
      const u = clamp((t - s.cur.t0) / DUR, 0, 1);
      ctx.strokeStyle = C.terra; ctx.lineWidth = 2; curve(s.cur, u);

      // the shuttle (hub) at the centre
      ctx.fillStyle = C.bg; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.16, R * 0.07, -0.5, 0, TAU); ctx.fill(); ctx.stroke();
      inPath(ctx, () => ctx.ellipse(cx, cy, R * 0.16, R * 0.07, -0.5, 0, TAU), () => { ctx.lineWidth = 0.6; lines(ctx, cx - R * 0.2, cy - R * 0.1, R * 0.4, R * 0.2, 3, 1); });

      const bf = clamp(w / 58, 9, 12);
      box(ctx, `${s.cur.name} · ${s.cur.steps} rules`, w * 0.84, h * 0.88, { fs: bf, align: "center" });
      if (u >= 1) box(ctx, "8.4.68 · THE LAST SŪTRA", w * 0.17, h * 0.88, { fs: bf, bg: C.terra, fg: C.bg, align: "center" });
      ctx.font = `italic 500 ${clamp(w / 52, 10, 14)}px ${DISPLAY}`; ctx.fillStyle = C.ink2; ctx.textAlign = "right"; ctx.textBaseline = "alphabetic";
      ctx.fillText("tripādī", P(s.trip + (s.N - s.trip) / 2, R + 46)[0] + 10, P(s.trip + (s.N - s.trip) / 2, R + 46)[1]);
    },
  };

  /* Opus VIII — the treasury gate: identifiers stay in the vault, placeholders cross to the clouds. */
  const vault = {
    init(a) {
      const rows = [];
      const kinds = ["PERSON", "ID", "PHONE", "ADDRESS"];
      for (let r = 0; r < 7; r++) {
        const toks = [];
        let x = 0;
        while (x < 0.92) {
          const wdt = rand(0.08, 0.2);
          const pii = Math.random() < 0.18 && toks.filter((k) => k.pii).length < 1;
          toks.push({ x, w: wdt, pii, kind: kinds[(Math.random() * kinds.length) | 0] });
          x += wdt + 0.03;
        }
        rows.push(toks);
      }
      let n = 0;
      rows.flat().filter((k) => k.pii).forEach((k) => { k.tag = `[${k.kind}_${++n}]`; });
      Object.assign(a.s, { rows, cyc: 7200 });
    },
    draw(a, t) {
      const { ctx, w, h, s } = a;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const ph = t % s.cyc;
      const fs = clamp(w / 64, 8, 11);

      // clouds, top right: engraved billows
      const ccx = w * 0.8, ccy = h * 0.24;
      for (let i = 0; i < 5; i++) {
        const bx = ccx + (i - 2) * w * 0.045, by = ccy + Math.sin(i * 1.7) * h * 0.02, r = h * (0.07 + (i % 2) * 0.025);
        ctx.fillStyle = C.bg; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(bx, by, r, Math.PI, 0); ctx.fill(); ctx.stroke();
        inPath(ctx, () => ctx.arc(bx, by, r, Math.PI, 0), () => { ctx.strokeStyle = C.faint; ctx.lineWidth = 0.7; lines(ctx, bx - r, by - r, r * 2, r, 4, 0.1); });
      }
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ccx - w * 0.15, ccy); ctx.lineTo(ccx + w * 0.15, ccy); ctx.stroke();
      ctx.font = `600 ${fs}px ${DISPLAY}`; ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText("NUBES · CLOUD MODEL", ccx, ccy + 6);

      // ground
      const gy = h * 0.86;
      ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      hatch(ctx, 0, gy, w, h - gy, 6, 0.08, 0.6, C.soft);

      // the gate: an arch between two columns, portcullis drops while the scroll is away
      const gx = w * 0.5, gw = Math.min(w * 0.16, h * 0.3), gTop = h * 0.4;
      column(ctx, gx - gw * 0.72, gy, gy - gTop + 10, Math.max(10, gw * 0.16), { lw: 1.1 });
      column(ctx, gx + gw * 0.72, gy, gy - gTop + 10, Math.max(10, gw * 0.16), { lw: 1.1 });
      arch(ctx, gx - gw / 2, gTop, gw, gy - gTop, { gap: 3, lw: 1.3 });
      const away = ph > 2600 && ph < 5000;
      const drop = away ? clamp((ph - 2900) / 300, 0, 1) * (1 - clamp((ph - 4600) / 300, 0, 1)) : 0;
      if (drop > 0) {
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
        const ph2 = (gy - gTop) * drop;
        for (let x = gx - gw / 2 + 6; x < gx + gw / 2 - 2; x += 8) { ctx.beginPath(); ctx.moveTo(x, gTop + gw * 0.3); ctx.lineTo(x, gTop + gw * 0.3 + ph2 * 0.8); ctx.stroke(); }
        for (let y = gTop + gw * 0.3 + 6; y < gTop + gw * 0.3 + ph2 * 0.8; y += 9) { ctx.beginPath(); ctx.moveTo(gx - gw / 2 + 2, y); ctx.lineTo(gx + gw / 2 - 2, y); ctx.stroke(); }
      }
      ctx.font = `600 ${fs}px ${DISPLAY}`; ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText("LEAK CHECK", gx, gy + 6);

      // the document on the device, left
      const dx = w * 0.05, dy = h * 0.22, dw = w * 0.3, dh = h * 0.56;
      ctx.fillStyle = C.stone; ctx.fillRect(dx + 4, dy + 4, dw, dh);
      ctx.fillStyle = C.bg; ctx.fillRect(dx, dy, dw, dh); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.strokeRect(dx, dy, dw, dh);
      ctx.fillStyle = C.ink; ctx.font = `600 ${fs}px ${DISPLAY}`; ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText("DOMUS · YOUR DEVICE", dx + dw / 2, gy + 6);
      const scan = ph < 1600 ? ph / 1600 : 1;
      const scrubbed = ph > 1700 && ph < 6200;
      const lh = dh / (s.rows.length + 1.2);
      s.rows.forEach((row, r) => {
        const ry = dy + lh * (r + 0.9);
        row.forEach((k) => {
          const x0 = dx + 10 + k.x * (dw - 20), ww = k.w * (dw - 20);
          if (k.pii) {
            const seen = scan * dh > ry - dy;
            if (scrubbed) {
              ctx.font = `600 ${clamp(lh * 0.42, 7, 10)}px ${MONO}`;
              const tw = ctx.measureText(k.tag).width + 6;
              ctx.fillStyle = C.ink; ctx.fillRect(x0, ry - lh * 0.34, tw, lh * 0.62);
              ctx.fillStyle = C.bg; ctx.textAlign = "left"; ctx.textBaseline = "middle";
              ctx.fillText(k.tag, x0 + 3, ry - lh * 0.03);
            } else {
              ctx.fillStyle = seen ? C.ochre : C.stone; ctx.fillRect(x0, ry - lh * 0.22, ww, lh * 0.4);
              ctx.strokeStyle = C.ink; ctx.lineWidth = 0.8; ctx.strokeRect(x0, ry - lh * 0.22, ww, lh * 0.4);
            }
          } else {
            ctx.strokeStyle = C.ink2; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0, ry); ctx.lineTo(x0 + ww, ry); ctx.stroke();
          }
        });
      });
      if (ph < 1600) {
        const sy = dy + scan * dh;
        ctx.strokeStyle = C.terra; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dx - 6, sy); ctx.lineTo(dx + dw + 6, sy); ctx.stroke();
      }

      // the scroll: placeholders out, answer back
      const ease = (u) => u * u * (3 - 2 * u);
      const out = clamp((ph - 2200) / 1300, 0, 1), back = clamp((ph - 4300) / 1300, 0, 1);
      if (ph > 2200 && ph < 5600) {
        const u = back > 0 ? 1 - ease(back) : ease(out);
        const x = lerp(dx + dw * 0.7, ccx, u), y = lerp(dy + dh * 0.5, ccy - h * 0.06, u) - Math.sin(u * Math.PI) * h * 0.12;
        const sw = Math.max(54, w * 0.1), sh = sw * 0.42;
        ctx.fillStyle = back > 0 ? C.pink : C.bg; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
        ctx.fillRect(x - sw / 2, y - sh / 2, sw, sh); ctx.strokeRect(x - sw / 2, y - sh / 2, sw, sh);
        for (const e of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + e * sw / 2, y, 4, sh / 2 + 2, 0, 0, TAU); ctx.fillStyle = C.ochre; ctx.fill(); ctx.stroke(); }
        ctx.font = `600 ${clamp(sw / 7.5, 7, 10)}px ${MONO}`; ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(back > 0 ? "answer" : "[PERSON_1]…", x, y);
      }

      const bf = clamp(w / 58, 9, 12);
      const label = ph < 1700 ? "1 · NANO FINDS NAMES" : ph < 2600 ? "2 · SCRUB TO PLACEHOLDERS" : ph < 4300 ? "3 · CLOUD SEES NO ONE" : ph < 6200 ? "4 · ANSWER RETURNS" : "5 · RESTORED ON DEVICE";
      box(ctx, label, w * 0.78, h * 0.035, { fs: bf, bg: ph >= 6200 ? C.terra : C.bg, fg: ph >= 6200 ? C.bg : C.ink, align: "center" });
    },
  };

  /* Opus IX — the rostra: the crowd asks, the most-asked question rises to the lens. */
  const rostra = {
    init(a) {
      const Q = ["When do tokens unlock?", "Is there a mobile app?", "Roadmap for Q1?", "Open source soon?", "How do I join the beta?", "What are the fees?"];
      const heads = [];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 11 - r; i++) heads.push({ r, i, flash: 0, q: -1 });
      Object.assign(a.s, { Q, heads, qs: [], next: 0, phase: "listen", pt: 0, fly: [] });
    },
    draw(a, t) {
      const { ctx, w, h, s } = a;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      skyLines(ctx, w, 0, h * 0.3, t, 8);
      const fs = clamp(w / 64, 8, 11), bf = clamp(w / 58, 9, 12);
      const gy = h * 0.9;

      // forum backdrop: a low arcade
      const aw = w / 9;
      for (let i = 0; i < 9; i++) arch(ctx, i * aw + aw * 0.18, h * 0.32, aw * 0.64, h * 0.26, { gap: 3, lw: 0.8 });
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.strokeRect(0, h * 0.26, w, h * 0.04); hatch(ctx, 0, h * 0.26, w, h * 0.04, 4, 0, 0.6);

      // the rostrum, with bronze ship-beaks on its face
      const rx = w * 0.06, rw = w * 0.36, ry = h * 0.52, rh = h * 0.16;
      ctx.fillStyle = C.stone; ctx.fillRect(rx, ry, rw, rh); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.strokeRect(rx, ry, rw, rh);
      hatch(ctx, rx + rw * 0.75, ry, rw * 0.25, rh, 3, 1.2, 0.6);
      for (const u of [0.22, 0.5, 0.78]) {
        const bx = rx + rw * u, by = ry + rh * 0.55;
        ctx.fillStyle = C.ochre; ctx.beginPath(); ctx.moveTo(bx - rh * 0.3, by - rh * 0.22); ctx.lineTo(bx + rh * 0.35, by); ctx.lineTo(bx - rh * 0.3, by + rh * 0.22); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      // the orator in a toga, arm raised while answering
      const ox = rx + rw * 0.45, oy = ry;
      const speaking = s.phase === "answer";
      ctx.fillStyle = C.bg; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(ox - rh * 0.32, oy); ctx.lineTo(ox - rh * 0.1, oy - rh * 0.95); ctx.lineTo(ox + rh * 0.12, oy - rh * 0.95); ctx.lineTo(ox + rh * 0.3, oy); ctx.closePath(); ctx.fill(); ctx.stroke();
      inPath(ctx, () => { ctx.moveTo(ox - rh * 0.32, oy); ctx.lineTo(ox - rh * 0.1, oy - rh * 0.95); ctx.lineTo(ox + rh * 0.12, oy - rh * 0.95); ctx.lineTo(ox + rh * 0.3, oy); ctx.closePath(); },
        () => { ctx.lineWidth = 0.7; lines(ctx, ox - rh * 0.4, oy - rh, rh * 0.8, rh, 5, 2.1); });
      ctx.beginPath(); ctx.arc(ox, oy - rh * 1.12, rh * 0.17, 0, TAU); ctx.fill(); ctx.stroke();
      const lift = speaking ? Math.sin(t / 260) * 0.15 : 0;
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox + rh * 0.08, oy - rh * 0.8);
      ctx.lineTo(ox + rh * (speaking ? 0.55 : 0.3), oy - rh * (speaking ? 1.35 + lift : 0.5)); ctx.stroke();
      // the lens: G2 glasses floating above
      ctx.lineWidth = 1.2; ctx.strokeStyle = C.terra;
      for (const e of [-1, 1]) { ctx.beginPath(); ctx.ellipse(ox + e * rh * 0.12, oy - rh * 1.14, rh * 0.09, rh * 0.06, 0, 0, TAU); ctx.stroke(); }

      // the crowd
      const crowdTop = h * 0.72;
      s.heads.forEach((hd) => {
        const x = w * 0.04 + (hd.i + hd.r * 0.5) * (w * 0.92 / 11), y = crowdTop + hd.r * h * 0.06;
        const hr = Math.min(w, h) * 0.022;
        hd.x = x; hd.y = y - hr;
        ctx.fillStyle = hd.flash > t ? C.ochre : C.bg; ctx.strokeStyle = C.ink; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(x, y + hr * 1.6, hr * 1.5, Math.PI, 0); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y - hr * 0.2, hr, 0, TAU); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = C.bg; ctx.fillRect(0, gy, w, h - gy);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();

      // questions arrive: a "?" flies from a head to its card; duplicates merge into the same card
      if (s.phase === "listen" && t > s.next) {
        const hd = s.heads[(Math.random() * s.heads.length) | 0];
        let qi = (Math.random() * s.Q.length) | 0;
        if (s.qs.length && Math.random() < 0.55) qi = s.qs[(Math.random() * Math.min(2, s.qs.length)) | 0].qi;
        s.fly.push({ x: hd.x, y: hd.y, qi, t0: t, hd });
        s.next = t + rand(320, 620);
        if (!s.pt) s.pt = t;
        if (t - s.pt > 4200 && s.qs.length >= 3) { s.phase = "answer"; s.pt = t; }
      }
      const qx = w * 0.5, qy = h * 0.36, qw = w * 0.46, qh = Math.max(20, h * 0.075);
      s.fly = s.fly.filter((f) => {
        const u = clamp((t - f.t0) / 700, 0, 1);
        if (u >= 1) {
          let q = s.qs.find((z) => z.qi === f.qi);
          if (!q) { q = { qi: f.qi, n: 0, askers: [] }; s.qs.push(q); }
          q.n++; q.askers.push(f.hd); f.hd.flash = t + 500;
          s.qs.sort((p, r) => r.n - p.n); if (s.qs.length > 4) s.qs.length = 4;
          return false;
        }
        const x = lerp(f.x, qx, u), y = lerp(f.y, qy + qh, u) - Math.sin(u * Math.PI) * h * 0.08;
        ctx.font = `700 ${bf}px ${DISPLAY}`; ctx.fillStyle = C.terra; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", x, y);
        return true;
      });

      // ranked cards
      s.qs.forEach((q, k) => {
        const y = qy - h * 0.2 + k * (qh + 6);
        const top = k === 0;
        const fill = top ? (s.phase === "answer" ? C.terra : C.pink) : C.bg;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
        ctx.fillStyle = C.ink; ctx.fillRect(qx + 3, y + 3, qw, qh);
        ctx.fillStyle = fill; ctx.fillRect(qx, y, qw, qh); ctx.strokeRect(qx, y, qw, qh);
        ctx.font = `600 ${fs}px ${MONO}`; ctx.fillStyle = top && s.phase === "answer" ? C.bg : C.ink; ctx.textAlign = "left"; ctx.textBaseline = "middle";
        ctx.fillText(s.Q[q.qi], qx + 8, y + qh / 2);
        ctx.textAlign = "right"; ctx.fillText(`${"●".repeat(Math.min(q.n, 5))} ${q.n}`, qx + qw - 8, y + qh / 2);
      });
      if (s.phase === "answer") {
        const top = s.qs[0];
        if (t - s.pt < 2600) {
          box(ctx, "NOW ANSWERING", w * 0.8, h * 0.035, { fs: bf, bg: C.terra, fg: C.bg, align: "center" });
        } else if (t - s.pt < 3800) {
          if (top && !top.done) { top.done = true; top.askers.forEach((hd) => { hd.flash = t + 1100; }); }
          box(ctx, `REPLIED TO ${top ? top.askers.length : 0} ASKERS`, w * 0.8, h * 0.035, { fs: bf, align: "center" });
        } else { s.qs.shift(); s.phase = "listen"; s.pt = t; }
      } else box(ctx, `${s.qs.reduce((m, q) => m + q.n, 0)} QUESTIONS · RANKED`, w * 0.8, h * 0.035, { fs: bf, align: "center" });
    },
  };

  const FIGS = { colonnade, libra, colosseum, aqueduct, pharos, porta, mosaic, loom, vault, rostra, cane, column: columnFig, arch: archFig };

  const arts = [...document.querySelectorAll("canvas.art")].map((c) => {
    const a = { c, ctx: c.getContext("2d"), fig: FIGS[c.dataset.art], s: {}, w: 0, h: 0, vis: false };
    a.fig?.init?.(a);
    return a;
  }).filter((a) => a.fig);

  const size = (a) => {
    const r = a.c.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, a.fig === colonnade ? 1.5 : 2);
    a.w = Math.max(1, r.width); a.h = Math.max(1, r.height);
    a.c.width = Math.round(a.w * dpr); a.c.height = Math.round(a.h * dpr);
    a.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const still = (a) => {
    if (a.fig.static) return a.fig.draw(a, 0, 16);
    let t = 0;
    for (let k = 0; k < 150; k++) { t += 33; a.fig.draw(a, t, 33); }
  };
  const ro = new ResizeObserver((entries) => {
    for (const en of entries) {
      const a = arts.find((x) => x.c === en.target);
      if (!a) continue;
      size(a);
      if (a.fig.static || reduce) still(a);
    }
  });
  const vis = new IntersectionObserver((entries) => {
    for (const en of entries) { const a = arts.find((x) => x.c === en.target); if (a) a.vis = en.isIntersecting; }
  }, { rootMargin: "150px 0px" });
  arts.forEach((a) => { ro.observe(a.c); vis.observe(a.c); });

  const ready = document.fonts?.ready || Promise.resolve();
  ready.then(() => {
    arts.filter((a) => a.fig.static && a.w > 1).forEach(still);
    if (reduce) {
      // Still frames only; the hero still follows the scroll.
      addEventListener("scroll", () => arts.filter((a) => a.fig === colonnade).forEach((a) => a.fig.draw(a, 0, 16)), { passive: true });
      return;
    }
    let prev = performance.now();
    const frame = (now) => {
      const dt = now - prev; prev = now;
      if (!document.hidden) for (const a of arts) {
        if (!a.vis || a.fig.static || a.w <= 1) continue;
        try { a.fig.draw(a, now, dt); } catch (err) { a.fig.static = true; console.error(err); } // one bad figure never stops the rest
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
})();
