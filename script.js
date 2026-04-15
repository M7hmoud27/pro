const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const revealItems = [...document.querySelectorAll(".reveal")];
const headline = document.querySelector("[data-split]");
const skillBars = [...document.querySelectorAll(".bar > span")];
const counters = [...document.querySelectorAll("[data-count]")];
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const navLinks = [...document.querySelectorAll(".main-nav a")];
const sections = [...document.querySelectorAll("section[id]")];
const siteHeader = document.querySelector(".site-header");

function splitHeadlineWords() {
  if (!headline) return;

  const words = headline.textContent.trim().split(/\s+/);
  headline.textContent = "";

  words.forEach((word, index) => {
    const span = document.createElement("span");
    span.className = "word";
    span.style.transitionDelay = `${index * 80}ms`;
    span.textContent = word + (index < words.length - 1 ? "\u00a0" : "");
    headline.appendChild(span);
  });
}

function initRevealObserver() {
  revealItems.forEach((item) => {
    const delay = Number(item.dataset.delay || 0);
    item.style.transitionDelay = `${delay}ms`;
  });

  if (prefersReducedMotion) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -6% 0px",
    }
  );

  revealItems.forEach((item) => observer.observe(item));
}

function initSkillsAnimation() {
  const skillsSection = document.querySelector("#skills");
  if (!skillsSection) return;

  const fillBars = () => {
    skillBars.forEach((bar, index) => {
      const level = Number(bar.dataset.level || 0);
      setTimeout(() => {
        bar.style.width = `${level}%`;
      }, index * 120);
    });
  };

  if (prefersReducedMotion) {
    fillBars();
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const [entry] = entries;
      if (entry && entry.isIntersecting) {
        fillBars();
        observer.disconnect();
      }
    },
    { threshold: 0.32 }
  );

  observer.observe(skillsSection);
}

function animateCounter(counter) {
  const target = Number(counter.dataset.count || 0);
  const suffix = counter.dataset.suffix || "";
  const duration = 1400;
  const startTime = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);
    counter.textContent = `${value}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  };

  requestAnimationFrame(tick);
}

function initCounterAnimation() {
  if (!counters.length) return;

  if (prefersReducedMotion) {
    counters.forEach((counter) => {
      const suffix = counter.dataset.suffix || "";
      counter.textContent = `${counter.dataset.count || 0}${suffix}`;
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

function closeMobileMenu() {
  if (!menuToggle || !mainNav) return;
  mainNav.classList.remove("is-open");
  menuToggle.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
}

function initMobileMenu() {
  if (!menuToggle || !mainNav) return;

  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("is-open");
    menuToggle.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      closeMobileMenu();
    });
  });

  document.addEventListener("click", (event) => {
    if (!mainNav.classList.contains("is-open")) return;
    const clickedInsideMenu = mainNav.contains(event.target);
    const clickedToggle = menuToggle.contains(event.target);

    if (!clickedInsideMenu && !clickedToggle) {
      closeMobileMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 920) {
      closeMobileMenu();
    }
  });
}

function setActiveLink(id) {
  navLinks.forEach((link) => {
    const isMatch = link.getAttribute("href") === `#${id}`;
    link.classList.toggle("active", isMatch);
  });
}

function initScrollSpy() {
  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    },
    {
      threshold: 0.4,
      rootMargin: "-20% 0px -45% 0px",
    }
  );

  sections.forEach((section) => observer.observe(section));
}

function initHeaderState() {
  if (!siteHeader) return;

  const updateHeader = () => {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 10);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

splitHeadlineWords();
initRevealObserver();
initSkillsAnimation();
initCounterAnimation();
initMobileMenu();
initScrollSpy();
initHeaderState();

requestAnimationFrame(() => {
  document.body.classList.add("ready");
});
