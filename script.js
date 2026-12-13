const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav-menu");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (menuButton && navigation) {
  const setMenu = (open) => {
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    navigation.classList.toggle("is-open", open);
    navigation.toggleAttribute("inert", !open);
  };

  if (window.matchMedia("(max-width: 760px)").matches) setMenu(false);

  menuButton.addEventListener("click", () => {
    setMenu(menuButton.getAttribute("aria-expanded") !== "true");
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menuButton.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760 && menuButton.getAttribute("aria-expanded") === "true") {
      setMenu(false);
    }
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

const navLinks = [...document.querySelectorAll('.nav-menu a[href^="#"]')];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && sections.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          if (link.getAttribute("href") === `#${entry.target.id}`) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    },
    { rootMargin: "-30% 0px -60% 0px", threshold: 0 },
  );
  sections.forEach((section) => sectionObserver.observe(section));
}

const steps = [...document.querySelectorAll(".step")];
const stepsContainer = document.querySelector(".steps");
const progressLine = document.querySelector(".steps-progress");
const stepsMobile = window.matchMedia("(max-width: 760px)");

if (steps.length && stepsContainer && progressLine) {
  const setStepState = (currentIndex, progress) => {
    steps.forEach((step, index) => {
      step.classList.toggle("is-current", index === currentIndex);
      step.classList.toggle("is-past", index < currentIndex);
      if (index === currentIndex) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });

    const value = `${Math.max(progress, 0.08) * 100}%`;
    if (stepsMobile.matches) stepsContainer.style.setProperty("--progress", value);
    else progressLine.style.width = value;
  };

  // On stacked (mobile) layouts the topmost step in the band is the current one.
  if ("IntersectionObserver" in window) {
    const stepObserver = new IntersectionObserver(
      (entries) => {
        if (!stepsMobile.matches) return;
        const visibleSteps = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (!visibleSteps.length) return;

        const currentIndex = Number(visibleSteps[0].target.dataset.step);
        setStepState(currentIndex, steps.length > 1 ? currentIndex / (steps.length - 1) : 1);
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0 },
    );
    steps.forEach((step) => stepObserver.observe(step));
  }

  // On the horizontal layout the green line fills as the row moves through
  // the viewport, lighting each step in turn.
  const updateStepProgress = () => {
    if (stepsMobile.matches) return;
    const rect = stepsContainer.getBoundingClientRect();
    const start = window.innerHeight * 0.85;
    const distance = rect.height + window.innerHeight * 0.5;
    const progress = Math.min(1, Math.max(0, (start - rect.top) / distance));
    const currentIndex = Math.min(steps.length - 1, Math.floor(progress * steps.length));
    setStepState(currentIndex, progress);
  };

  window.addEventListener("scroll", updateStepProgress, { passive: true });
  window.addEventListener("resize", updateStepProgress);
  updateStepProgress();
}

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  document.documentElement.classList.add("has-motion");
  const revealTargets = [...document.querySelectorAll("[data-reveal]")];
  const pendingReveals = new Map();
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
  );

  function reveal(sentinel) {
    (pendingReveals.get(sentinel) || [sentinel]).forEach((target) => {
      target.classList.add("is-visible");
    });
    pendingReveals.delete(sentinel);
    revealObserver.unobserve(sentinel);
  }

  revealTargets.forEach((target) => {
    // A fully clipped mask never intersects its own observer, so watch its parent instead.
    const sentinel = target.classList.contains("reveal-mask") ? target.parentElement : target;
    if (sentinel.getBoundingClientRect().top > window.innerHeight * 0.92) {
      target.classList.add("will-reveal");
      const group = pendingReveals.get(sentinel) || [];
      group.push(target);
      pendingReveals.set(sentinel, group);
      revealObserver.observe(sentinel);
    }
  });

  // A very fast scroll can carry an element past the viewport between two
  // observer deliveries, so also reveal anything that has already entered.
  function revealSweep() {
    if (!pendingReveals.size) return;
    const limit = window.innerHeight * 0.92;
    pendingReveals.forEach((targets, sentinel) => {
      if (sentinel.getBoundingClientRect().top < limit) reveal(sentinel);
    });
  }

  window.addEventListener("scroll", revealSweep, { passive: true });
}

const hero = document.querySelector(".hero");
const heroArt = document.querySelector(".hero-art");
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");

if (hero && heroArt && canHover.matches && !reducedMotion.matches) {
  const mascots = [...heroArt.querySelectorAll(".mascot-object")];
  let pointerFrame = 0;
  hero.addEventListener(
    "pointermove",
    (event) => {
      if (pointerFrame) return;
      pointerFrame = window.requestAnimationFrame(() => {
        const bounds = hero.getBoundingClientRect();
        const offsetX = (event.clientX - (bounds.left + bounds.width / 2)) / bounds.width;
        const offsetY = (event.clientY - (bounds.top + bounds.height / 2)) / bounds.height;
        mascots.forEach((mascot, index) => {
          const direction = index === 0 ? 1 : -0.72;
          mascot.style.setProperty("--pointer-x", `${Math.max(-1, Math.min(1, offsetX)) * 6 * direction}px`);
          mascot.style.setProperty("--pointer-y", `${Math.max(-1, Math.min(1, offsetY)) * 5 * direction}px`);
        });
        pointerFrame = 0;
      });
    },
    { passive: true },
  );
}

if ("IntersectionObserver" in window && heroArt && !reducedMotion.matches) {
  const heroMotionObserver = new IntersectionObserver(
    ([entry]) => heroArt.classList.toggle("is-in-view", entry.isIntersecting),
    { threshold: 0.05 },
  );
  heroMotionObserver.observe(heroArt);
}
