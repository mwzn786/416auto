/**
 * 416 Auto Inc. — site interactions
 * Mobile nav, service tabs, reveal-on-scroll, form feedback
 */
(function () {
  "use strict";

  const header = document.querySelector("[data-site-header]");
  const menuBtn = document.querySelector("[data-menu-toggle]");
  const drawer = document.querySelector("[data-nav-drawer]");
  const yearEl = document.querySelector("[data-year]");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Sticky header elevation */
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile menu */
  const setMenuOpen = (open) => {
    if (!menuBtn || !drawer) return;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    drawer.classList.toggle("is-open", open);
    document.body.classList.toggle("is-locked", open);
  };

  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const open = menuBtn.getAttribute("aria-expanded") !== "true";
      setMenuOpen(open);
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    });
  }

  /* Service category tabs */
  const tablist = document.querySelector("[data-service-tabs]");
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll("[role='tab']"));
    const panels = Array.from(document.querySelectorAll("[data-service-panel]"));

    const activate = (tab) => {
      const id = tab.getAttribute("aria-controls");
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", selected ? "true" : "false");
        t.tabIndex = selected ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== id;
      });
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", (event) => {
        const index = tabs.indexOf(tab);
        let next = null;
        if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
        if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
        if (event.key === "Home") next = tabs[0];
        if (event.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          event.preventDefault();
          next.focus();
          activate(next);
        }
      });
    });
  }

  /* Reveal on scroll (+ stagger / directional variants) */
  const reveals = document.querySelectorAll(".reveal, .reveal-stagger");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -10% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* Section underline when in view */
  const scrollSections = document.querySelectorAll(".scroll-section");
  if ("IntersectionObserver" in window && scrollSections.length) {
    const sectionIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-inview", entry.isIntersecting);
        });
      },
      { threshold: 0.22 }
    );
    scrollSections.forEach((el) => sectionIo.observe(el));
  }

  /* Scroll progress bar + parallax layers (rAF, not raw scroll work) */
  const progressEl = document.querySelector("[data-scroll-progress]");
  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]")).map((el) => ({
    el,
    speed: Number(el.getAttribute("data-parallax")) || 0.15,
    base: "",
  }));
  const heroStage = document.querySelector("[data-hero-stage]");
  const heroContentFade = document.querySelector("[data-hero-content]");
  let scrollY = window.scrollY;
  let ticking = false;

  const readScroll = () => {
    scrollY = window.scrollY || window.pageYOffset || 0;
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(applyScrollFx);
    }
  };

  const applyScrollFx = () => {
    ticking = false;
    const doc = document.documentElement;
    const max = Math.max(doc.scrollHeight - window.innerHeight, 1);
    const ratio = Math.min(Math.max(scrollY / max, 0), 1);

    if (progressEl) {
      progressEl.style.width = (ratio * 100).toFixed(2) + "%";
    }

    parallaxEls.forEach((item) => {
      const y = scrollY * item.speed;
      item.el.style.transform = "translate3d(0," + y.toFixed(1) + "px,0)";
    });

    if (heroContentFade && heroStage) {
      const heroH = heroStage.offsetHeight || 1;
      const fade = Math.min(Math.max(scrollY / (heroH * 0.7), 0), 1);
      // Opacity only — transform is owned by the hero tilt handler
      heroContentFade.style.opacity = String(1 - fade * 0.55);
    }
  };

  window.addEventListener("scroll", readScroll, { passive: true });
  window.addEventListener("resize", readScroll, { passive: true });
  readScroll();

  /* Appointment form — HTML5 validation + local success state.
     Swap action + access key for Formspree / Web3Forms before go-live. */
  const form = document.querySelector("[data-booking-form]");
  const status = document.querySelector("[data-form-status]");

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const endpoint = form.getAttribute("action") || "";
      const usingPlaceholder =
        endpoint.includes("YOUR_FORM_ID") ||
        endpoint.includes("YOUR_ACCESS_KEY") ||
        endpoint === "#" ||
        endpoint === "";

      const submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        if (usingPlaceholder) {
          // Demo mode until Formspree/Web3Forms credentials are added
          await new Promise((resolve) => setTimeout(resolve, 450));
          if (status) {
            status.hidden = false;
            status.textContent =
              "Thanks — your request is ready to send. Connect Formspree or Web3Forms in the form action to enable live delivery.";
            status.className = "mt-4 text-sm text-amber-300";
          }
          form.reset();
        } else {
          const formData = new FormData(form);
          const response = await fetch(endpoint, {
            method: "POST",
            body: formData,
            headers: { Accept: "application/json" },
          });
          if (!response.ok) throw new Error("Submit failed");
          if (status) {
            status.hidden = false;
            status.textContent =
              "Request received. A 416 Auto advisor will contact you shortly.";
            status.className = "mt-4 text-sm text-emerald-300";
          }
          form.reset();
        }
      } catch (error) {
        if (status) {
          status.hidden = false;
          status.textContent =
            "Something went wrong. Please call or text (416) 839-2684.";
          status.className = "mt-4 text-sm text-red-300";
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  /* Futuristic 3D: hero parallax + card tilt */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion) {
    const hero = document.querySelector("[data-hero-stage]");
    const heroMedia = document.querySelector("[data-hero-media]");
    const heroContent = document.querySelector("[data-hero-content]");

    if (hero && heroMedia && heroContent) {
      let rafHero = 0;
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;

      const renderHero = () => {
        currentX += (targetX - currentX) * 0.08;
        currentY += (targetY - currentY) * 0.08;
        heroMedia.style.transform =
          "translate3d(" +
          currentX * -12 +
          "px," +
          currentY * -8 +
          "px,-40px) scale(1.06)";
        heroContent.style.transform =
          "rotateX(" +
          currentY * -4 +
          "deg) rotateY(" +
          currentX * 5 +
          "deg) translateZ(0)";
        rafHero = requestAnimationFrame(renderHero);
      };
      rafHero = requestAnimationFrame(renderHero);

      hero.addEventListener(
        "pointermove",
        (event) => {
          const rect = hero.getBoundingClientRect();
          targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
          targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        },
        { passive: true }
      );

      hero.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
      });

      window.addEventListener(
        "scroll",
        () => {
          const scrolled = Math.min(window.scrollY / 500, 1);
          heroMedia.style.filter = "saturate(" + (1 + scrolled * 0.15) + ")";
        },
        { passive: true }
      );

      // Keep RAF alive reference for linters / future cleanup
      void rafHero;
    }

    const tiltCards = Array.from(document.querySelectorAll("[data-tilt]"));
    tiltCards.forEach((card) => {
      let frame = 0;
      let rx = 0;
      let ry = 0;
      let tx = 0;
      let ty = 0;

      const paint = () => {
        rx += (tx - rx) * 0.12;
        ry += (ty - ry) * 0.12;
        card.style.transform =
          "perspective(1000px) rotateX(" +
          rx +
          "deg) rotateY(" +
          ry +
          "deg) translateZ(8px)";
        frame = requestAnimationFrame(paint);
      };

      card.addEventListener("pointerenter", () => {
        card.classList.add("is-tilting");
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(paint);
      });

      card.addEventListener(
        "pointermove",
        (event) => {
          const rect = card.getBoundingClientRect();
          const px = (event.clientX - rect.left) / rect.width;
          const py = (event.clientY - rect.top) / rect.height;
          ty = (px - 0.5) * 14;
          tx = (0.5 - py) * 10;
        },
        { passive: true }
      );

      card.addEventListener("pointerleave", () => {
        card.classList.remove("is-tilting");
        tx = 0;
        ty = 0;
        window.setTimeout(() => {
          cancelAnimationFrame(frame);
          card.style.transform = "";
        }, 280);
      });
    });
  }
})();
