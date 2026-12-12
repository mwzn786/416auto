/**
 * 416 Auto Inc. — nav, tabs, reveals, tagline words, booking form
 */
(function () {
  "use strict";

  const easeOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Current section in nav */
  const sectionIds = ["benefits", "process", "services", "proof", "faq", "book", "location"];
  const navAnchors = Array.from(document.querySelectorAll("[data-nav-link]"));
  const setCurrent = (id) => {
    navAnchors.forEach((a) => {
      const href = a.getAttribute("href") || "";
      a.toggleAttribute("aria-current", href === `#${id}`);
      if (href === `#${id}`) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  };

  /* Mobile menu */
  const menuBtn = document.querySelector("[data-menu-toggle]");
  const panel = document.querySelector("[data-mobile-panel]");
  const setMenu = (open) => {
    if (!menuBtn || !panel) return;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    panel.classList.toggle("is-open", open);
    document.body.classList.toggle("is-locked", open);
  };
  if (menuBtn && panel) {
    menuBtn.addEventListener("click", () => {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    panel.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
    });
  }

  /* Service tabs */
  const tablist = document.querySelector("[data-service-tabs]");
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll("[role='tab']"));
    const panels = Array.from(document.querySelectorAll("[data-service-panel]"));
    const activate = (tab) => {
      const id = tab.getAttribute("aria-controls");
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach((p) => {
        p.hidden = p.id !== id;
      });
    };
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", (event) => {
        const i = tabs.indexOf(tab);
        let next = null;
        if (event.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        if (event.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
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

  /* Scroll reveals */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* Section spy for nav current state */
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setCurrent(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* B11 tagline word reveal */
  const tagline = document.querySelector("[data-tagline]");
  if (tagline) {
    const words = Array.from(tagline.querySelectorAll(".tagline-word"));
    if (!easeOk) {
      words.forEach((w) => w.classList.add("is-on"));
    } else if ("IntersectionObserver" in window) {
      const wordIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const idx = words.indexOf(entry.target);
            words.slice(0, idx + 1).forEach((w) => w.classList.add("is-on"));
          });
        },
        { root: null, rootMargin: "-45% 0px -45% 0px", threshold: 0 }
      );
      words.forEach((w) => wordIo.observe(w));
    }
  }

  /* Booking form */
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
      const placeholder =
        endpoint.includes("YOUR_FORM_ID") ||
        endpoint.includes("YOUR_ACCESS_KEY") ||
        endpoint === "#" ||
        endpoint === "";
      const submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      try {
        if (placeholder) {
          await new Promise((r) => setTimeout(r, 400));
          if (status) {
            status.hidden = false;
            status.textContent =
              "Thanks. Your request is ready to send. Connect Formspree or Web3Forms in the form action to deliver it live.";
            status.className = "body-6";
            status.style.color = "#facc15";
          }
          form.reset();
        } else {
          const response = await fetch(endpoint, {
            method: "POST",
            body: new FormData(form),
            headers: { Accept: "application/json" },
          });
          if (!response.ok) throw new Error("fail");
          if (status) {
            status.hidden = false;
            status.textContent = "Request received. A 416 Auto advisor will contact you shortly.";
            status.className = "body-6";
            status.style.color = "#86efac";
          }
          form.reset();
        }
      } catch (err) {
        if (status) {
          status.hidden = false;
          status.textContent = "Send failed. Call or text (416) 839-2684.";
          status.className = "body-6";
          status.style.color = "#fca5a5";
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
})();
