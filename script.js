const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xkgrjdkg";
const RECEIVER_EMAIL_LABEL = "info@kinimod.sk";

const hasFormspreeConfig = !FORMSPREE_ENDPOINT.includes("YOUR_FORM_ID");

if (!hasFormspreeConfig) {
  console.warn("Formspree endpoint is not configured. Update FORMSPREE_ENDPOINT in script.js");
}

document.getElementById("year").textContent = new Date().getFullYear();

const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.getElementById("site-nav");

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

const anchorLinks = document.querySelectorAll('a[href^="#"]:not([href="#"])');

anchorLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    const target = document.querySelector(targetId);
    if (!target) return;

    event.preventDefault();
    const headerHeight = document.querySelector(".site-header")?.offsetHeight || 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 8;

    window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
    if (siteNav?.classList.contains("is-open")) {
      siteNav.classList.remove("is-open");
      navToggle?.setAttribute("aria-expanded", "false");
    }
  });
});

const revealElements = document.querySelectorAll(".reveal");
if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("visible"));
}

const heroSlides = Array.from(document.querySelectorAll(".hero-slide"));
const heroDotsContainer = document.querySelector(".hero-slide-dots");
let heroIndex = 0;
let heroInterval = null;

function updateHeroSlide(index) {
  if (!heroSlides.length) return;
  heroIndex = (index + heroSlides.length) % heroSlides.length;

  heroSlides.forEach((slide, idx) => {
    slide.classList.toggle("is-active", idx === heroIndex);
  });

  const dots = heroDotsContainer?.querySelectorAll(".hero-dot") || [];
  dots.forEach((dot, idx) => {
    dot.classList.toggle("is-active", idx === heroIndex);
    dot.setAttribute("aria-selected", String(idx === heroIndex));
  });
}

function startHeroAutoplay() {
  if (prefersReducedMotion || heroSlides.length < 2) return;
  clearInterval(heroInterval);
  heroInterval = setInterval(() => {
    updateHeroSlide(heroIndex + 1);
  }, 5000);
}

if (heroSlides.length) {
  if (heroDotsContainer) {
    heroDotsContainer.innerHTML = "";
    heroDotsContainer.setAttribute("role", "tablist");
    heroSlides.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "hero-dot";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", `Zobraziť slide ${idx + 1}`);
      dot.addEventListener("click", () => {
        updateHeroSlide(idx);
        startHeroAutoplay();
      });
      heroDotsContainer.appendChild(dot);
    });
  }

  updateHeroSlide(0);
  startHeroAutoplay();

  const heroCard = document.querySelector(".hero-proof-carousel");
  heroCard?.addEventListener("mouseenter", () => clearInterval(heroInterval));
  heroCard?.addEventListener("mouseleave", startHeroAutoplay);
  heroCard?.addEventListener("focusin", () => clearInterval(heroInterval));
  heroCard?.addEventListener("focusout", startHeroAutoplay);
}

const testimonials = Array.from(document.querySelectorAll(".testimonial"));
const dotsContainer = document.querySelector(".carousel-dots");
const prevBtn = document.querySelector(".carousel-btn.prev");
const nextBtn = document.querySelector(".carousel-btn.next");
const track = document.querySelector(".testimonial-track");
let currentSlide = 0;

function renderDots() {
  if (!dotsContainer) return;
  dotsContainer.innerHTML = "";
  testimonials.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.className = `dot ${index === currentSlide ? "active" : ""}`;
    dot.type = "button";
    dot.setAttribute("aria-label", `Prejsť na testimonial ${index + 1}`);
    dot.addEventListener("click", () => goToSlide(index));
    dotsContainer.appendChild(dot);
  });
}

function goToSlide(index) {
  if (!testimonials.length) return;
  currentSlide = (index + testimonials.length) % testimonials.length;
  testimonials.forEach((slide, idx) => {
    slide.classList.toggle("active", idx === currentSlide);
  });

  const dots = dotsContainer?.querySelectorAll(".dot") || [];
  dots.forEach((dot, idx) => dot.classList.toggle("active", idx === currentSlide));
}

if (testimonials.length) {
  renderDots();
  goToSlide(0);

  prevBtn?.addEventListener("click", () => goToSlide(currentSlide - 1));
  nextBtn?.addEventListener("click", () => goToSlide(currentSlide + 1));

  let touchStartX = 0;
  let touchEndX = 0;

  track?.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].screenX;
  });

  track?.addEventListener("touchend", (event) => {
    touchEndX = event.changedTouches[0].screenX;
    const deltaX = touchEndX - touchStartX;
    if (Math.abs(deltaX) < 40) return;
    if (deltaX < 0) goToSlide(currentSlide + 1);
    if (deltaX > 0) goToSlide(currentSlide - 1);
  });
}

const stats = document.querySelectorAll(".stat-value");
let statsAnimated = false;

function animateStat(element) {
  const target = Number(element.dataset.target || 0);
  const suffix = element.dataset.suffix || "";
  const duration = 1200;
  const start = performance.now();

  function update(now) {
    const progress = Math.min((now - start) / duration, 1);
    const value = Math.floor(progress * target);
    element.textContent = `${value}${suffix}`;
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

if (stats.length && "IntersectionObserver" in window) {
  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || statsAnimated) return;
        stats.forEach((stat) => {
          if (prefersReducedMotion) {
            stat.textContent = `${stat.dataset.target || "0"}${stat.dataset.suffix || ""}`;
          } else {
            animateStat(stat);
          }
        });
        statsAnimated = true;
      });
    },
    { threshold: 0.4 }
  );

  statsObserver.observe(stats[0]);
}

const contactForm = document.getElementById("contact-form");
const formFeedback = document.querySelector(".form-feedback");

if (contactForm && formFeedback) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = contactForm.name.value.trim();
    const email = contactForm.email.value.trim();
    const message = contactForm.message.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    const submitBtn = contactForm.querySelector('button[type="submit"]');

    if (name.length < 2) {
      formFeedback.textContent = "Prosím, zadaj meno (min. 2 znaky).";
      return;
    }
    if (!emailOk) {
      formFeedback.textContent = "Prosím, zadaj platný email.";
      return;
    }
    if (message.length < 10) {
      formFeedback.textContent = "Správa by mala mať aspoň 10 znakov.";
      return;
    }

    if (!hasFormspreeConfig) {
      formFeedback.textContent = "Formulár je pripravený, ale chýba Formspree endpoint v script.js.";
      return;
    }

    try {
      if (submitBtn) submitBtn.disabled = true;
      formFeedback.textContent = "Odosielam správu...";

      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          from_name: name,
          from_email: email,
          message,
          receiver: RECEIVER_EMAIL_LABEL,
          _subject: `Nový dopyt z webu od ${name} (${email})`,
          _replyto: email,
          source: "kinimod-web-form"
        })
      });

      if (!response.ok) {
        throw new Error(`Form submission failed with status ${response.status}`);
      }

      formFeedback.textContent = "Ďakujeme, správa bola odoslaná. Ozveme sa čoskoro.";
      contactForm.reset();
    } catch (error) {
      formFeedback.textContent = "Nepodarilo sa odoslať správu. Skús to prosím o chvíľu znova.";
      console.error("Formspree send failed:", error);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

const openModalButtons = document.querySelectorAll("[data-modal-open]");
const closeModalButtons = document.querySelectorAll("[data-modal-close]");
const modals = document.querySelectorAll(".modal");

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal(modal) {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
}

openModalButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const id = button.getAttribute("data-modal-open");
    if (id) openModal(id);
  });
});

closeModalButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const modal = button.closest(".modal");
    if (modal) closeModal(modal);
  });
});

modals.forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal(modal);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  modals.forEach((modal) => {
    if (modal.classList.contains("show")) closeModal(modal);
  });
});

const COOKIE_KEY = "kp_cookie_choice";
const COOKIE_PREFS_KEY = "kp_cookie_prefs";
const cookieBanner = document.getElementById("cookie-banner");
const cookieActions = document.querySelectorAll("[data-cookie-action]");
const analyticsToggle = document.getElementById("cookie-analytics");
const marketingToggle = document.getElementById("cookie-marketing");
const savePrefsBtn = document.getElementById("save-cookie-prefs");

function hideCookieBanner() {
  cookieBanner?.classList.remove("show");
}

function showCookieBanner() {
  cookieBanner?.classList.add("show");
}

function setCookieChoice(choice, prefs = null) {
  localStorage.setItem(COOKIE_KEY, choice);
  if (prefs) {
    localStorage.setItem(COOKIE_PREFS_KEY, JSON.stringify(prefs));
  }
  hideCookieBanner();
}

function loadCookiePrefs() {
  const raw = localStorage.getItem(COOKIE_PREFS_KEY);
  if (!raw) return;

  try {
    const prefs = JSON.parse(raw);
    if (analyticsToggle) analyticsToggle.checked = Boolean(prefs.analytics);
    if (marketingToggle) marketingToggle.checked = Boolean(prefs.marketing);
  } catch {
    localStorage.removeItem(COOKIE_PREFS_KEY);
  }
}

if (!localStorage.getItem(COOKIE_KEY)) {
  showCookieBanner();
}

loadCookiePrefs();

cookieActions.forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.getAttribute("data-cookie-action");
    if (action === "accept") {
      setCookieChoice("accepted", { functional: true, analytics: true, marketing: true });
      if (analyticsToggle) analyticsToggle.checked = true;
      if (marketingToggle) marketingToggle.checked = true;
    }
    if (action === "reject") {
      setCookieChoice("rejected", { functional: true, analytics: false, marketing: false });
      if (analyticsToggle) analyticsToggle.checked = false;
      if (marketingToggle) marketingToggle.checked = false;
    }
  });
});

savePrefsBtn?.addEventListener("click", () => {
  const prefs = {
    functional: true,
    analytics: Boolean(analyticsToggle?.checked),
    marketing: Boolean(marketingToggle?.checked)
  };

  setCookieChoice("custom", prefs);
  const cookieModal = document.getElementById("cookie-modal");
  if (cookieModal) closeModal(cookieModal);
});