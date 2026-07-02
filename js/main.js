/* ================================
   Header and Mobile Navigation
   ================================ */

const header = document.querySelector(".site-header");
const nav = document.querySelector(".nav");
const navToggle = document.querySelector(".nav__toggle");
const navLinks = document.querySelectorAll(
  ".nav__brand, .nav__links a, .nav__socials a"
);
const sectionNavLinks = document.querySelectorAll(
  ".nav__brand[href^='#'], .nav__links a[href^='#']"
);

const HEADER_IDLE_HIDE_DELAY = 2000;

let lastHeaderScrollY = window.scrollY;
let headerTicking = false;
let suppressHeaderUntil = 0;
let headerIdleTimer = null;

function isHeaderMenuOpen() {
  return Boolean(nav && nav.classList.contains("nav--open"));
}

function shouldSuppressHeader() {
  return Date.now() < suppressHeaderUntil;
}

function clearHeaderIdleTimer() {
  if (!headerIdleTimer) return;

  window.clearTimeout(headerIdleTimer);
  headerIdleTimer = null;
}

function scheduleHeaderIdleHide() {
  if (!header || window.scrollY <= 8 || isHeaderMenuOpen()) return;

  clearHeaderIdleTimer();

  headerIdleTimer = window.setTimeout(() => {
    if (window.scrollY > 8 && !isHeaderMenuOpen()) {
      hideHeader();
    }
  }, HEADER_IDLE_HIDE_DELAY);
}

function updateHeaderSurface() {
  if (!header) return;

  const atTop = window.scrollY <= 8;
  const menuOpen = isHeaderMenuOpen();

  header.classList.toggle("is-transparent", atTop && !menuOpen);
  header.classList.toggle("is-blurry", !atTop || menuOpen);
}

function showHeader({ autoHide = false } = {}) {
  if (!header) return;

  header.classList.remove("is-hidden");
  header.classList.add("is-visible");

  if (autoHide) {
    scheduleHeaderIdleHide();
  }
}

function hideHeader() {
  if (!header) return;

  clearHeaderIdleTimer();

  if (window.scrollY <= 8 || isHeaderMenuOpen()) {
    showHeader();
    return;
  }

  header.classList.add("is-hidden");
  header.classList.remove("is-visible");
}

function updateHeaderOnScroll() {
  if (!header) return;

  const currentScrollY = Math.max(window.scrollY, 0);
  const atTop = currentScrollY <= 8;
  const menuOpen = isHeaderMenuOpen();
  const suppressForNavClick = shouldSuppressHeader();

  const scrollingDown = currentScrollY > lastHeaderScrollY + 2;
  const scrollingUp = currentScrollY < lastHeaderScrollY - 2;

  updateHeaderSurface();

  if (atTop || menuOpen) {
    clearHeaderIdleTimer();
    showHeader();
  } else if (suppressForNavClick) {
    hideHeader();
  } else if (scrollingDown) {
    hideHeader();
  } else if (scrollingUp) {
    showHeader({ autoHide: true });
  }

  if (scrollingDown || scrollingUp || atTop || suppressForNavClick) {
    lastHeaderScrollY = currentScrollY;
  }

  headerTicking = false;
}

function openMobileMenu() {
  if (!header || !nav || !navToggle) return;

  clearHeaderIdleTimer();

  nav.classList.add("nav--open");
  header.classList.add("is-open", "is-blurry");
  header.classList.remove("is-hidden");
  navToggle.setAttribute("aria-expanded", "true");
}

function closeMobileMenu() {
  if (!header || !nav || !navToggle) return;

  nav.classList.remove("nav--open");
  header.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
  updateHeaderSurface();
}

function hideHeaderAfterSectionClick(targetId) {
  if (!header || !targetId || targetId === "#") return;

  const targetSection = document.querySelector(targetId);

  if (!targetSection) return;

  clearHeaderIdleTimer();
  closeMobileMenu();

  if (targetId === "#home") {
    suppressHeaderUntil = 0;

    window.setTimeout(() => {
      showHeader();
      updateHeaderSurface();
      triggerBookingButtonAttentionShake(targetId);
      lastHeaderScrollY = Math.max(window.scrollY, 0);
    }, 350);

    return;
  }

  suppressHeaderUntil = Date.now() + 1000;

  window.requestAnimationFrame(() => {
    hideHeader();
  });

  window.setTimeout(() => {
    if (window.scrollY > 8 && !isHeaderMenuOpen()) {
      hideHeader();
      updateHeaderSurface();
    }

    triggerBookingButtonAttentionShake(targetId);
    lastHeaderScrollY = Math.max(window.scrollY, 0);
  }, 650);
}

function setupHeaderNavigation() {
  if (!header) return;

  updateHeaderSurface();
  showHeader();

  window.addEventListener(
    "scroll",
    () => {
      if (!headerTicking) {
        window.requestAnimationFrame(updateHeaderOnScroll);
        headerTicking = true;
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) {
      closeMobileMenu();
    }

    updateHeaderSurface();
  });

  if (!nav || !navToggle) return;

  navToggle.addEventListener("click", () => {
    if (isHeaderMenuOpen()) {
      closeMobileMenu();
      scheduleHeaderIdleHide();
    } else {
      openMobileMenu();
    }
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  sectionNavLinks.forEach((link) => {
    link.addEventListener("click", () => {
      hideHeaderAfterSectionClick(link.getAttribute("href"));
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileMenu();
      scheduleHeaderIdleHide();
    }
  });
}

/* ================================
   WhatsApp Links
   ================================ */

const siteConfig = {
  whatsappNumber: "27767081109",
  whatsappMessage:
    "Hi, I saw your design portfolio and I’d like to discuss a design project.",
};

function buildWhatsAppUrl(number, message) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function setupWhatsAppLinks() {
  const whatsappNumber = siteConfig.whatsappNumber.trim();
  const whatsappMessage = siteConfig.whatsappMessage.trim();
  const defaultWhatsappUrl = buildWhatsAppUrl(whatsappNumber, whatsappMessage);

  const defaultWhatsappLinks = document.querySelectorAll(".final-cta .button");

  defaultWhatsappLinks.forEach((link) => {
    link.href = defaultWhatsappUrl;
    link.target = "_blank";
    link.rel = "noopener";
  });

  const customWhatsappLinks = document.querySelectorAll(
    ".service-card__button, .nav__social-link--whatsapp, .footer__social-link--whatsapp"
  );

  customWhatsappLinks.forEach((link) => {
    const customMessage = link.dataset.whatsappMessage || whatsappMessage;

    link.href = buildWhatsAppUrl(whatsappNumber, customMessage);
    link.target = "_blank";
    link.rel = "noopener";
  });
}

/* ================================
   Booking Button Attention
   ================================ */

function canPlayButtonAttentionShake() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function restartButtonAttentionShake(button) {
  if (!button || !canPlayButtonAttentionShake()) return;

  button.classList.remove("button--attention-shake");
  void button.offsetWidth;
  button.classList.add("button--attention-shake");
}

function triggerBookingButtonAttentionShake(targetId) {
  const bookingButtons = {
    "#home": ".hero .button.button--primary",
    "#contact": ".final-cta .button.button--light",
  };

  const buttonSelector = bookingButtons[targetId];

  if (!buttonSelector) return;

  restartButtonAttentionShake(document.querySelector(buttonSelector));
}

function setupBookingButtonAttentionShake() {
  if (!canPlayButtonAttentionShake() || !("IntersectionObserver" in window)) {
    return;
  }

  const buttons = document.querySelectorAll(
    ".hero .button.button--primary, .final-cta .button.button--light"
  );

  if (!buttons.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const button = entry.target;
        const wasVisible = button.dataset.attentionVisible === "true";

        if (entry.isIntersecting && !wasVisible) {
          restartButtonAttentionShake(button);
          button.dataset.attentionVisible = "true";
          return;
        }

        if (!entry.isIntersecting) {
          button.dataset.attentionVisible = "false";
        }
      });
    },
    {
      threshold: 0.65,
    }
  );

  buttons.forEach((button) => {
    button.dataset.attentionVisible = "false";
    observer.observe(button);
  });
}

/* ================================
   Testimonial Carousel
   ================================ */

function setupTestimonialCarousel() {
  const track = document.querySelector(".testimonial-track");
  const prevButton = document.querySelector(".carousel-button--prev");
  const nextButton = document.querySelector(".carousel-button--next");
  const dotsContainer = document.querySelector(".carousel-dots");

  if (!track || !prevButton || !nextButton || !dotsContainer) return;

  let dots = [];
  let ticking = false;

  function getScrollAmount() {
    return track.clientWidth;
  }

  function getPageCount() {
    if (track.scrollWidth <= track.clientWidth) {
      return 1;
    }

    return Math.ceil(track.scrollWidth / track.clientWidth);
  }

  function getCurrentPage() {
    const pageWidth = getScrollAmount();

    if (pageWidth === 0) {
      return 0;
    }

    const page = Math.round(track.scrollLeft / pageWidth);
    const lastPage = getPageCount() - 1;

    return Math.max(0, Math.min(page, lastPage));
  }

  function updateDots() {
    const currentPage = getCurrentPage();

    dots.forEach((dot, index) => {
      const isActive = index === currentPage;

      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-current", isActive ? "true" : "false");
    });
  }

  function createDots() {
    const pageCount = getPageCount();

    dotsContainer.innerHTML = "";

    dots = Array.from({ length: pageCount }, (_, index) => {
      const dot = document.createElement("button");

      dot.type = "button";
      dot.setAttribute("aria-label", `Go to testimonial group ${index + 1}`);

      dot.addEventListener("click", () => {
        track.scrollTo({
          left: index * getScrollAmount(),
          behavior: "smooth",
        });
      });

      dotsContainer.appendChild(dot);

      return dot;
    });

    updateDots();
  }

  function scrollTestimonials(direction) {
    track.scrollBy({
      left: direction * getScrollAmount(),
      behavior: "smooth",
    });
  }

  prevButton.addEventListener("click", () => {
    scrollTestimonials(-1);
  });

  nextButton.addEventListener("click", () => {
    scrollTestimonials(1);
  });

  track.addEventListener("scroll", () => {
    if (ticking) return;

    ticking = true;

    window.requestAnimationFrame(() => {
      updateDots();
      ticking = false;
    });
  });

  window.addEventListener("resize", createDots);

  createDots();
}

/* ================================
   Footer
   ================================ */

function setCurrentFooterYear() {
  const yearElement = document.querySelector("#current-year");

  if (!yearElement) return;

  yearElement.textContent = new Date().getFullYear();
}

/* ================================
   Init
   ================================ */

document.addEventListener("DOMContentLoaded", () => {
  setupBookingButtonAttentionShake();
  setCurrentFooterYear();
  setupHeaderNavigation();
  setupWhatsAppLinks();
  setupTestimonialCarousel();
});
