// MardyBum Tactile Motion & Architectural Micro-Interaction Engine
// Strictly honors prefers-reduced-motion and touch-only devices (zero gimmicks, zero jank).

let initialized = false;
let revealObserver = null;

function isReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isFinePointer() {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function observeReveals(root = document) {
  const nodes = Array.from(root.querySelectorAll("[data-reveal]"));
  if (!nodes.length) return;

  if (isReducedMotion() || !("IntersectionObserver" in window)) {
    nodes.forEach((el) => el.classList.add("is-revealed"));
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );
  }

  const vh = window.innerHeight || 800;
  nodes.forEach((el, idx) => {
    if (el.classList.contains("is-revealed")) return;
    if (!el.style.getPropertyValue("--reveal-delay")) {
      const siblingIdx = Number(el.dataset.revealOrder ?? (idx % 4));
      el.style.setProperty("--reveal-delay", `${Math.min(siblingIdx * 65, 220)}ms`);
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.94) {
      el.classList.add("is-revealed");
    } else {
      revealObserver.observe(el);
    }
  });
}

export function bindMagnetic(root = document) {
  if (isReducedMotion() || !isFinePointer()) return;
  const targets = root.querySelectorAll("[data-magnetic]");
  targets.forEach((el) => {
    if (el.dataset.magneticBound) return;
    el.dataset.magneticBound = "1";
    const strength = Number(el.dataset.magneticStrength || 4.5);

    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / Math.max(r.width, 1) - 0.5) * 2;
      const dy = ((e.clientY - r.top) / Math.max(r.height, 1) - 0.5) * 2;
      el.style.transform = `translate3d(${(dx * strength).toFixed(2)}px, ${(dy * strength * 0.7).toFixed(2)}px, 0)`;
    });

    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
}

function initScrollBindings() {
  let ticking = false;
  const update = () => {
    ticking = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, scrollY / maxScroll));
    document.documentElement.style.setProperty("--scroll-p", p.toFixed(4));

    const header = document.getElementById("site-header");
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 48);
    }

    if (!isReducedMotion()) {
      const heroShift = Math.min(scrollY * 0.14, 96);
      document.documentElement.style.setProperty("--hero-parallax", `${heroShift.toFixed(1)}px`);
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", update, { passive: true });
  update();
}

function initGalleryCursor() {
  if (isReducedMotion() || !isFinePointer()) return;
  if (document.querySelector(".gallery-cursor")) return;

  const cursor = document.createElement("div");
  cursor.className = "gallery-cursor";
  cursor.setAttribute("aria-hidden", "true");
  document.body.appendChild(cursor);

  let tx = -100;
  let ty = -100;
  let cx = -100;
  let cy = -100;
  let visible = false;

  const interactiveSelector = "a, button, input[type='range'], .spotlight-visual, .inst-canvas-stage, [data-svg-node]";

  window.addEventListener(
    "pointermove",
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        cx = tx;
        cy = ty;
        visible = true;
        cursor.classList.add("is-visible");
      }
      const hit = e.target && e.target.closest ? e.target.closest(interactiveSelector) : null;
      cursor.classList.toggle("is-active", Boolean(hit));
      const mediaHit = e.target && e.target.closest ? e.target.closest(".spotlight-visual, .lineup-visual, .inst-canvas-stage") : null;
      cursor.classList.toggle("is-stage", Boolean(mediaHit));
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    visible = false;
    cursor.classList.remove("is-visible");
  });

  const tick = () => {
    if (visible) {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function initMotionSystem() {
  if (!initialized) {
    initialized = true;
    initScrollBindings();
    initGalleryCursor();
  }
  observeReveals(document);
  bindMagnetic(document);
}
