const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xkgrjdkg";
const RECEIVER_EMAIL_LABEL = "info@kinimod.sk";
const hasFormspreeConfig = !FORMSPREE_ENDPOINT.includes("YOUR_FORM_ID");

document.getElementById("year").textContent = new Date().getFullYear();

const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.getElementById("site-nav");
const navLinks = Array.from(document.querySelectorAll(".site-nav a"));

function closeNav() {
  siteNav?.classList.remove("is-open");
  navToggle?.setAttribute("aria-expanded", "false");
  document.body.classList.remove("menu-open");
}

navToggle?.addEventListener("click", () => {
  const isOpen = siteNav?.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
  document.body.classList.toggle("menu-open", Boolean(isOpen));
});

document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    const target = targetId ? document.querySelector(targetId) : null;
    if (!target) return;

    event.preventDefault();
    const headerOffset = document.querySelector(".site-header")?.offsetHeight || 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset - 12;
    window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
    closeNav();
  });
});

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.16 }
  );

  revealElements.forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach((element) => element.classList.add("visible"));
}

const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && sections.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-38% 0px -52% 0px", threshold: 0.01 }
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

const cursorLight = document.querySelector(".cursor-light");

if (cursorLight && !prefersReducedMotion) {
  window.addEventListener("pointermove", (event) => {
    cursorLight.style.setProperty("--x", `${event.clientX}px`);
    cursorLight.style.setProperty("--y", `${event.clientY}px`);
  });
}

document.querySelectorAll(".tilt-card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (prefersReducedMotion || window.innerWidth < 760) return;
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rx = ((y / rect.height) - 0.5) * -5;
    const ry = ((x / rect.width) - 0.5) * 5;
    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
    card.style.setProperty("--mx", `${x}px`);
    card.style.setProperty("--my", `${y}px`);
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

document.querySelectorAll(".magnetic").forEach((button) => {
  button.addEventListener("pointermove", (event) => {
    if (prefersReducedMotion || window.innerWidth < 760) return;
    const rect = button.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * 0.18;
    const y = (event.clientY - rect.top - rect.height / 2) * 0.18;
    button.style.transform = `translate(${x}px, ${y}px)`;
  });

  button.addEventListener("pointerleave", () => {
    button.style.transform = "";
  });
});

const counters = document.querySelectorAll(".counter");
let countersAnimated = false;

function animateCounter(element) {
  const target = Number(element.dataset.target || 0);
  const suffix = element.dataset.suffix || "";
  const duration = 1100;
  const start = performance.now();

  function update(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = `${Math.round(eased * target)}${suffix}`;
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

if (counters.length && "IntersectionObserver" in window) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      if (countersAnimated || !entries.some((entry) => entry.isIntersecting)) return;
      counters.forEach((counter) => {
        if (prefersReducedMotion) {
          counter.textContent = `${counter.dataset.target || "0"}${counter.dataset.suffix || ""}`;
          return;
        }
        animateCounter(counter);
      });
      countersAnimated = true;
    },
    { threshold: 0.35 }
  );

  counterObserver.observe(counters[0]);
}

const contactForm = document.getElementById("contact-form");
const formFeedback = document.querySelector(".form-feedback");

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!formFeedback) return;

  const formData = new FormData(contactForm);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  const submitButton = contactForm.querySelector('button[type="submit"]');

  if (name.length < 2) {
    formFeedback.textContent = "Please add your name.";
    return;
  }

  if (!emailOk) {
    formFeedback.textContent = "Please add a valid email.";
    return;
  }

  if (message.length < 10) {
    formFeedback.textContent = "Please add a little more context.";
    return;
  }

  if (!hasFormspreeConfig) {
    formFeedback.textContent = "The form is ready, but the endpoint is not configured.";
    return;
  }

  try {
    if (submitButton) submitButton.disabled = true;
    formFeedback.textContent = "Sending...";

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
        _subject: `New Kinimod website note from ${name}`,
        _replyto: email,
        source: "kinimod-cover-site"
      })
    });

    if (!response.ok) {
      throw new Error(`Form submission failed with status ${response.status}`);
    }

    contactForm.reset();
    formFeedback.textContent = "Sent. Thank you.";
  } catch (error) {
    console.error("Form send failed:", error);
    formFeedback.textContent = "Could not send. Please email info@kinimod.sk directly.";
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

const modals = document.querySelectorAll(".modal");

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  modal.querySelector("button, [href], input, textarea")?.focus();
}

function closeModal(modal) {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
}

document.querySelectorAll("[data-modal-open]").forEach((button) => {
  button.addEventListener("click", () => {
    const modalId = button.getAttribute("data-modal-open");
    if (modalId) openModal(modalId);
  });
});

document.querySelectorAll("[data-modal-close]").forEach((button) => {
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
  closeNav();
  modals.forEach((modal) => {
    if (modal.classList.contains("show")) closeModal(modal);
  });
});

const COOKIE_KEY = "kp_cookie_choice";
const COOKIE_PREFS_KEY = "kp_cookie_prefs";
const cookieBanner = document.getElementById("cookie-banner");
const analyticsToggle = document.getElementById("cookie-analytics");

function setCookieChoice(choice, prefs = null) {
  localStorage.setItem(COOKIE_KEY, choice);
  if (prefs) localStorage.setItem(COOKIE_PREFS_KEY, JSON.stringify(prefs));
  cookieBanner?.classList.remove("show");
}

if (!localStorage.getItem(COOKIE_KEY)) {
  cookieBanner?.classList.add("show");
}

try {
  const prefs = JSON.parse(localStorage.getItem(COOKIE_PREFS_KEY) || "{}");
  if (analyticsToggle) analyticsToggle.checked = Boolean(prefs.analytics);
} catch {
  localStorage.removeItem(COOKIE_PREFS_KEY);
}

document.querySelectorAll("[data-cookie-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.getAttribute("data-cookie-action");
    if (action === "accept") setCookieChoice("accepted", { essential: true, analytics: true });
    if (action === "reject") setCookieChoice("rejected", { essential: true, analytics: false });
  });
});

document.getElementById("save-cookie-prefs")?.addEventListener("click", () => {
  setCookieChoice("custom", { essential: true, analytics: Boolean(analyticsToggle?.checked) });
  const modal = document.getElementById("cookie-modal");
  if (modal) closeModal(modal);
});
