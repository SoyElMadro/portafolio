/**
 * Gonzalo Madroñal Portfolio - Main Script
 * Contains all interactivity, animations, and UI logic.
 * ========================================================================== */

// === Preloader ==============================================================
window.addEventListener("load", () => {
  const preloader = document.getElementById("preloader");
  preloader.classList.add("hidden");
  setTimeout(() => preloader.remove(), 600);
});

// === Mobile Menu Toggle ====================================================
const menuToggle = document.getElementById("menu-toggle");
const menuClose = document.getElementById("menu-close");
const mobileMenu = document.getElementById("mobile-menu");
const menuLinks = document.querySelectorAll(".nav-link-mobile");

function openMenu() {
  mobileMenu.classList.add("open");
  mobileMenu.setAttribute("aria-hidden", "false");
  menuToggle.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
}

function closeMenu() {
  mobileMenu.classList.remove("open");
  mobileMenu.setAttribute("aria-hidden", "true");
  menuToggle.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
}

menuToggle.addEventListener("click", openMenu);
menuClose.addEventListener("click", closeMenu);

menuLinks.forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && mobileMenu.classList.contains("open")) {
    closeMenu();
  }
});

// === Smooth Scroll for Anchor Links ========================================
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const targetId = this.getAttribute("href");
    if (targetId === "#") return;
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      const headerOffset = 80;
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({ top: offsetPosition, behavior: "smooth" });
    }
  });
});

// === Scroll Animations (AOS - Animate On Scroll) ===========================
const aosObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("aos-animate");
        aosObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: "0px 0px -60px 0px" },
);

document.querySelectorAll("[data-aos]").forEach((el) => {
  el.classList.add("aos-init");
  aosObserver.observe(el);
});

// === Active Navigation Link on Scroll ======================================
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => {
          link.classList.remove("active");
          if (link.getAttribute("href") === "#" + entry.target.id) {
            link.classList.add("active");
          }
        });
        menuLinks.forEach((link) => {
          link.classList.remove("active");
          if (link.getAttribute("href") === "#" + entry.target.id) {
            link.classList.add("active");
          }
        });
      }
    });
  },
  { threshold: 0.25, rootMargin: "0px 0px -100px 0px" },
);

sections.forEach((section) => navObserver.observe(section));

// === Back to Top Button =====================================================
const backToTopBtn = document.getElementById("back-to-top");

window.addEventListener(
  "scroll",
  () => {
    if (window.pageYOffset > 500) {
      backToTopBtn.classList.add("opacity-100", "translate-y-0", "pointer-events-auto");
      backToTopBtn.classList.remove("opacity-0", "translate-y-2", "pointer-events-none");
    } else {
      backToTopBtn.classList.remove("opacity-100", "translate-y-0", "pointer-events-auto");
      backToTopBtn.classList.add("opacity-0", "translate-y-2", "pointer-events-none");
    }
  },
  { passive: true },
);

backToTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// === Current Year ===========================================================
const yearEl = document.getElementById("current-year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}
// === Header Solid Background on Scroll =====================================
const header = document.getElementById("header");

window.addEventListener(
  "scroll",
  () => {
    const currentScroll = window.pageYOffset;
    if (currentScroll > 80) {
      header.classList.add("header-solid");
    } else {
      header.classList.remove("header-solid");
    }
  },
  { passive: true },
);

// === Contact Form Validation & Feedback ====================================
const contactForm = document.getElementById("contact-form");

if (contactForm) {
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const messageInput = document.getElementById("message");

  function showError(input) {
    input.classList.add("error");
  }

  function clearError(input) {
    input.classList.remove("error");
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  nameInput.addEventListener("input", () => {
    if (nameInput.value.trim()) clearError(nameInput);
  });

  emailInput.addEventListener("input", () => {
    if (validateEmail(emailInput.value)) clearError(emailInput);
  });

  messageInput.addEventListener("input", () => {
    if (messageInput.value.trim()) clearError(messageInput);
  });

  contactForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    let valid = true;

    if (!nameInput.value.trim()) {
      showError(nameInput);
      valid = false;
    }
    if (!emailInput.value.trim() || !validateEmail(emailInput.value)) {
      showError(emailInput);
      valid = false;
    }
    if (!messageInput.value.trim()) {
      showError(messageInput);
      valid = false;
    }

    if (!valid) return;

    const btn = this.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = "<span>Sending...</span>";
    btn.disabled = true;

    try {
      const formData = new FormData(this);
      const response = await fetch(this.action, {
        method: this.method,
        body: formData,
        headers: { Accept: "application/json" },
      });

      if (response.ok) {
        btn.innerHTML =
          '<span>Message Sent!</span> <span class="material-symbols-outlined text-lg">check</span>';
        this.reset();
      } else {
        btn.innerHTML =
          '<span>Error, try again</span> <span class="material-symbols-outlined text-lg">error</span>';
      }
    } catch {
      btn.innerHTML =
        '<span>Error, try again</span> <span class="material-symbols-outlined text-lg">error</span>';
    }

    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.disabled = false;
    }, 3000);
  });
}
