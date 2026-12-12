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

  /* Reveal on scroll */
  const reveals = document.querySelectorAll(".reveal");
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
      { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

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
})();
