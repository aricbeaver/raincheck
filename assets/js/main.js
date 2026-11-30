// ============================================================
// SITE SETTINGS: edit these when you have them.
// Leave a store link empty ("") and its button says
// "Pre-orders opening soon" and scrolls to the sign-up form.
// ============================================================
const SETTINGS = {
  store: {
    basic: "",     // e.g. "https://yourstore.bigcartel.com/product/raincheck-basic"
    advanced: "",  // e.g. "https://yourstore.bigcartel.com/product/raincheck-advanced"
  },
  price: {
    basic: "",     // e.g. "$199"
    advanced: "",  // e.g. "$279"
  },
  // Formspree form endpoint for the "Get notified" form, e.g. "https://formspree.io/f/abcdwxyz".
  // Empty: the form shows a "not open yet" message instead of sending.
  formspree: "https://formspree.io/f/xoedovjl",
};

document.addEventListener("DOMContentLoaded", () => {
  // Buy / pre-order buttons
  document.querySelectorAll("[data-store]").forEach((a) => {
    const url = SETTINGS.store[a.dataset.store];
    if (url) {
      a.href = url;
      a.textContent = "Pre-order";
    }
  });

  // Prices
  document.querySelectorAll("[data-price]").forEach((el) => {
    const p = SETTINGS.price[el.dataset.price];
    if (p) el.textContent = p;
  });

  // Footer year
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  // "Get notified" form (Formspree)
  const form = document.getElementById("notify-form");
  if (form) {
    const status = form.querySelector(".form-status");
    const button = form.querySelector("button[type=submit]");
    if (SETTINGS.formspree) form.action = SETTINGS.formspree;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = form.querySelector("input[type=email]");
      if (!email.checkValidity()) {
        status.textContent = "Please enter a valid email address.";
        status.className = "form-status field-wide error";
        email.focus();
        return;
      }
      if (!SETTINGS.formspree) {
        status.textContent = "Sign-up isn't open yet. Please check back soon.";
        status.className = "form-status field-wide error";
        return;
      }
      button.disabled = true;
      button.textContent = "Sending…";
      try {
        const res = await fetch(SETTINGS.formspree, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (res.ok) {
          form.reset();
          status.textContent = "Thanks, you're on the list. We'll email you when pre-orders open.";
          status.className = "form-status field-wide ok";
        } else {
          const data = await res.json().catch(() => ({}));
          const msg = (data.errors || []).map((x) => x.message).join(" ");
          status.textContent = msg || "Something went wrong. Please try again in a minute.";
          status.className = "form-status field-wide error";
        }
      } catch {
        status.textContent = "Couldn't reach the sign-up service. Check your connection and try again.";
        status.className = "form-status field-wide error";
      } finally {
        button.disabled = false;
        button.textContent = "Notify me";
      }
    });
  }

  // Diagram tabs (Stock / With Raincheck)
  document.querySelectorAll("[data-tabs]").forEach((box) => {
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        select(next); next.focus();
      });
    });
  });

  // Mobile menu
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }
});
