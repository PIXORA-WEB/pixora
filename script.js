function closeMobileNav({ returnFocus = false } = {}) {
  const header = document.querySelector(".header");
  const navToggle = document.querySelector(".nav-toggle");
  if (!header || !navToggle) return;
  const wasOpen = header.classList.contains("nav-open");
  header.classList.remove("nav-open");
  navToggle.setAttribute("aria-expanded", "false");
  if (returnFocus && wasOpen) navToggle.focus();
}

function initNavigation() {
  const header = document.querySelector(".header");
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.getElementById("navMenu");
  if (!header || !navToggle || !navMenu) return;

  navToggle.addEventListener("click", () => {
    const isOpen = header.classList.toggle("nav-open");
    navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileNav);
  });

  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) closeMobileNav();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobileNav({ returnFocus: true });
  });
}

function initHeroPreview() {
  const preview = document.querySelector("[data-hero-preview]");
  if (!preview) return;
  const image = preview.querySelector("#hero-screen");
  const choices = [...preview.querySelectorAll("[data-preview]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let transition;
  for (const choice of choices) {
    choice.addEventListener("click", () => {
      if (choice.getAttribute("aria-pressed") === "true") return;
      choices.forEach((button) => {
        button.setAttribute("aria-pressed", String(button === choice));
        preview.classList.remove("studio-theme-" + button.dataset.preview);
      });
      preview.classList.add("studio-theme-" + choice.dataset.preview);
      image.src = choice.dataset.image;
      image.alt = choice.dataset.alt;
      const enlarged = image.closest("[data-screenshot-src]");
      if (enlarged) {
        enlarged.dataset.screenshotSrc = choice.dataset.image;
        enlarged.dataset.screenshotCaption = choice.dataset.alt;
        enlarged.setAttribute("aria-label", "Enlarge " + choice.dataset.alt);
      }
      transition?.cancel();
      if (!reducedMotion.matches) {
        transition = image.animate([{ opacity: .45 }, { opacity: 1 }], { duration: 180 });
      }
    });
    choice.addEventListener("keydown", (event) => {
      const index = choices.indexOf(choice);
      const next = event.key === "ArrowRight" ? (index + 1) % choices.length
        : event.key === "ArrowLeft" ? (index + choices.length - 1) % choices.length
        : event.key === "Home" ? 0 : event.key === "End" ? choices.length - 1 : null;
      if (next === null) return;
      event.preventDefault();
      choices[next].focus();
      choices[next].click();
    });
  }
}

function renderSiteFooter() {
  const footer = document.querySelector("[data-site-footer]");
  if (!footer) return;

  footer.innerHTML = `
    <div class="footer-inner">
      <div class="footer-col footer-col-brand">
        <a href="/" class="footer-brand" aria-label="Go to PIXORA homepage">
          <img src="https://images.pixora.es/images/pixora-logo.png" alt="PIXORA logo" class="logo-img" />
        </a>
        <p class="footer-text">
          PIXORA builds simple, modern apps for budgeting, business finance and family creativity.
        </p>
      </div>
      <div class="footer-col">
        <h4>Company</h4>
        <a href="/#about">About</a>
        <a href="/#apps">Apps</a>
        <a href="/#contact">Contact</a>
      </div>
      <div class="footer-col">
        <h4>Apps</h4>
        <a href="/budget/">PIXORA Budget</a>
        <a href="/track/">PIXORA Track</a>
        <a href="/play/">PIXORA Play</a>
      </div>
      <div class="footer-col">
        <h4>Legal</h4>
        <a href="/privacy/">Privacy Policy</a>
        <a href="/terms/">Terms &amp; Conditions</a>
      </div>
      <div class="footer-col footer-col-contact">
        <h4>Contact</h4>
        <a href="mailto:hello@pixora.es">hello@pixora.es</a>
        <a href="https://www.instagram.com/pixora.es" target="_blank" rel="noopener noreferrer">Instagram</a>
        <a href="https://www.facebook.com/pixora.es" target="_blank" rel="noopener noreferrer">Facebook</a>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 PIXORA. All rights reserved.</span>
    </div>
  `;
}

function ensureBackToTop() {
  if (document.getElementById("backToTop")) return;

  const backToTop = document.createElement("a");
  backToTop.href = "#top";
  backToTop.className = "back-to-top";
  backToTop.id = "backToTop";
  backToTop.setAttribute("aria-label", "Back to top");
  backToTop.innerHTML = `
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <path d="M12 19V5M12 5L5 12M12 5L19 12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
  document.body.append(backToTop);
}

function initBackToTop() {
  const backToTop = document.getElementById("backToTop");
  if (!backToTop) return;

  const toggleBackToTop = () => {
    backToTop.classList.toggle("is-visible", window.scrollY > 420);
  };

  backToTop.addEventListener("click", (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  });

  window.addEventListener("scroll", toggleBackToTop, { passive: true });
  toggleBackToTop();
}

function initAppWalkthroughs() {
  document.querySelectorAll(".studio-walkthrough-links a").forEach(link => {
    link.addEventListener("click", event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const section = document.getElementById(link.hash.slice(1));
      if (!section) return;
      // Semantic links still work without JavaScript. One explicit scroll avoids
      // competing native focus and fragment animations during keyboard jumps.
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      requestAnimationFrame(() => {
        section.querySelector("h2")?.focus({ preventScroll: true });
        section.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      });
    });
  });
  document.querySelectorAll("[data-app-demo]").forEach(demo => {
    const stage = demo.querySelector(".studio-demo-stage");
    const image = demo.querySelector("[data-demo-image]");
    const markers = demo.querySelector("[data-demo-markers]");
    const startPanels = [...demo.querySelectorAll("[data-demo-start]")];
    const states = [...demo.querySelectorAll("[data-demo-state]")];
    const lines = demo.querySelector(".studio-demo-lines");
    let origin;
    let current;
    let frame;
    let stageWidth = 0;

    function layout() {
      frame = undefined;
      const area = stage.getBoundingClientRect();
      if (Math.abs(area.width - stageWidth) > 1) {
        stage.style.minHeight = "";
        stageWidth = area.width;
      }
      if (!area.width) return;
      const screen = image.getBoundingClientRect();
      states.forEach(state => state.style.setProperty("--studio-result-y",
        `${screen.top - area.top + screen.height * Number(state.dataset.stateY)}px`));
      if (current) return;
      lines.setAttribute("viewBox", `0 0 ${area.width} ${area.height}`);
      demo.querySelectorAll("[data-demo-point]").forEach(marker => {
        const callout = demo.querySelector(`[data-demo-callout="${marker.dataset.demoPoint}"]`);
        const box = callout.getBoundingClientRect();
        const point = marker.querySelector(".studio-demo-badge").getBoundingClientRect();
        const x = point.left + point.width / 2 - area.left;
        const y = point.top + point.height / 2 - area.top;
        const edge = (callout.dataset.demoSide === "left" ? box.right : box.left) - area.left;
        const route = marker.dataset.demoRouteY;
        const routeY = route === undefined ? y : screen.top - area.top + screen.height * Number(route);
        const startY = Math.max(box.top + 12 - area.top, Math.min(routeY, box.bottom - 12 - area.top));
        const points = [[edge, startY]];
        // Optional elbow uses clear space beside/above controls in the capture.
        // All other connectors remain a single direct segment.
        if (route !== undefined) points.push([x, routeY]);
        const [fromX, fromY] = points.at(-1);
        const distance = Math.hypot(fromX - x, fromY - y);
        const radius = point.width / 2;
        const endX = x + (fromX - x) / distance * radius;
        const endY = y + (fromY - y) / distance * radius;
        points.push([endX, endY]);
        demo.querySelector(`[data-demo-line="${marker.dataset.demoPoint}"]`)
          .setAttribute("points", points.map(point => point.join(",")).join(" "));
      });
    }
    function scheduleLayout() {
      if (frame === undefined) frame = requestAnimationFrame(layout);
    }
    function show(key, source) {
      const state = states.find(panel => panel.dataset.demoState === key);
      if (state === current) return;
      if (state) {
        origin = source;
        stage.style.minHeight = `${stage.getBoundingClientRect().height}px`;
      }
      current = state;
      image.src = state ? state.dataset.stateSrc : demo.dataset.startSrc;
      image.alt = state ? state.dataset.stateAlt : demo.dataset.startAlt;
      startPanels.forEach(panel => { panel.hidden = Boolean(state); });
      markers.hidden = Boolean(state);
      lines.toggleAttribute("hidden", Boolean(state));
      states.forEach(panel => { panel.hidden = panel !== state; });
      if (!state) stage.style.minHeight = "";
      // Manual steps, without animation or scroll changes, including reduced motion.
      (state ? state.querySelector("h3") : origin)?.focus({ preventScroll: true });
      scheduleLayout();
    }
    demo.querySelectorAll("[data-demo-open]").forEach(button => {
      button.hidden = false;
      button.addEventListener("click", event => show(button.dataset.demoOpen, event.currentTarget));
    });
    demo.querySelectorAll("[data-demo-back]").forEach(button => {
      button.addEventListener("click", () => show());
    });
    demo.querySelectorAll("[data-demo-fallback]").forEach(element => { element.hidden = true; });
    demo.dataset.demoReady = "";
    markers.hidden = false;
    lines.removeAttribute("hidden");
    states.forEach(state => { const preload = new Image(); preload.src = state.dataset.stateSrc; });
    image.addEventListener("load", scheduleLayout);
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(scheduleLayout).observe(stage);
    window.addEventListener("resize", scheduleLayout, { passive: true });
    scheduleLayout();
  });
}

function initScreenshotLightbox() {
  const triggers = document.querySelectorAll("[data-screenshot-src]");
  if (!triggers.length) return;

  const lightbox = document.createElement("dialog");
  lightbox.className = "screenshot-lightbox";
  lightbox.setAttribute("aria-label", "App screenshot");
  lightbox.innerHTML = `
    <button class="screenshot-lightbox-close" type="button" aria-label="Close screenshot">×</button>
    <figure>
      <img alt="" />
      <figcaption></figcaption>
    </figure>
  `;
  document.body.append(lightbox);

  const image = lightbox.querySelector("img");
  const caption = lightbox.querySelector("figcaption");
  const closeButton = lightbox.querySelector(".screenshot-lightbox-close");

  let activeTrigger;

  lightbox.addEventListener("close", () => {
    document.body.classList.remove("has-screenshot-lightbox");
    image.removeAttribute("src");
    activeTrigger?.focus();
  });

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const label = trigger.dataset.screenshotCaption || "PIXORA app screenshot";
      image.src = trigger.dataset.screenshotSrc;
      image.alt = label;
      caption.textContent = label;
      activeTrigger = trigger;
      lightbox.showModal();
      document.body.classList.add("has-screenshot-lightbox");
      closeButton.focus();
    });
  });

  closeButton.addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initHeroPreview();
  initAppWalkthroughs();
  initScreenshotLightbox();
  renderSiteFooter();
  ensureBackToTop();
  initBackToTop();
});
