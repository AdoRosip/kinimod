const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FORMSPREE_ENDPOINT = "https://formspree.io/f/xkgrjdkg";

document.getElementById("year").textContent = new Date().getFullYear();

const loader = document.querySelector(".loader");
window.setTimeout(() => loader?.classList.add("is-hidden"), 1200);

const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.getElementById("site-nav");

navToggle?.addEventListener("click", () => {
  const isOpen = siteNav?.classList.toggle("is-open") || false;
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    siteNav?.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  });
});

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
  );

  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const cursorGlow = document.querySelector(".cursor-glow");

if (cursorGlow && !prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener("pointermove", (event) => {
    cursorGlow.style.opacity = "1";
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  });
}

document.querySelectorAll(".magnetic").forEach((element) => {
  if (prefersReducedMotion || !window.matchMedia("(pointer: fine)").matches) return;

  element.addEventListener("mousemove", (event) => {
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    element.style.transform = `translate(${x * 0.14}px, ${y * 0.18}px)`;
  });

  element.addEventListener("mouseleave", () => {
    element.style.transform = "";
  });
});

function initNativeParallax() {
  const parallaxItems = Array.from(document.querySelectorAll(".parallax"));
  if (!parallaxItems.length || prefersReducedMotion) return;

  const update = () => {
    const viewportHeight = window.innerHeight;
    parallaxItems.forEach((item) => {
      const speed = Number(item.dataset.speed || 0.1);
      const rect = item.getBoundingClientRect();
      const progress = (rect.top + rect.height / 2 - viewportHeight / 2) / viewportHeight;
      item.style.transform = `translate3d(0, ${progress * speed * -120}px, 0)`;
    });
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
}

function initMotionLibraries() {
  if (prefersReducedMotion) return false;

  if (window.Lenis) {
    const lenis = new window.Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);
  }

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    window.gsap.utils.toArray(".parallax").forEach((item) => {
      const speed = Number(item.dataset.speed || 0.1);
      window.gsap.to(item, {
        yPercent: speed * -100,
        ease: "none",
        scrollTrigger: {
          trigger: item,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.4
        }
      });
    });

    return true;
  }

  return false;
}

if (!initMotionLibraries()) {
  initNativeParallax();
}

const contactForm = document.getElementById("contact-form");
const formFeedback = document.querySelector(".form-feedback");

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(contactForm);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const submitButton = contactForm.querySelector("button");

  if (name.length < 2) {
    formFeedback.textContent = "Please enter your name.";
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    formFeedback.textContent = "Please enter a valid email.";
    return;
  }

  if (message.length < 10) {
    formFeedback.textContent = "Please add a little more context.";
    return;
  }

  try {
    submitButton.disabled = true;
    formFeedback.textContent = "Sending.";

    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: "POST",
      headers: {
        Accept: "application/json"
      },
      body: formData
    });

    if (!response.ok) throw new Error(`Formspree returned ${response.status}`);

    contactForm.reset();
    formFeedback.textContent = "Request received. We will respond shortly.";
  } catch (error) {
    formFeedback.textContent = "The message could not be sent. Email info@kinimod.sk directly.";
    console.error(error);
  } finally {
    submitButton.disabled = false;
  }
});
