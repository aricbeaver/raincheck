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
  // GoatCounter site code: the "raincheck" in https://raincheck.goatcounter.com.
  // Empty: no visitor or click tracking at all.
  goatcounter: "aricbeaver",
};

// ============================================================
// Analytics (GoatCounter: no cookies, so no consent banner needed).
// Page views are counted automatically. Clicks on anything with a
// data-track="name" attribute, outbound links, FAQ opens, video plays
// and sign-ups are counted as events. Nothing is counted on localhost
// or when the page is opened as a file.
// ============================================================
if (SETTINGS.goatcounter) {
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.dataset.goatcounter = `https://${SETTINGS.goatcounter}.goatcounter.com/count`;
  document.head.appendChild(s);
}

function track(name, title) {
  if (window.goatcounter && typeof window.goatcounter.count === "function") {
    window.goatcounter.count({ path: name, title: title || name, event: true });
  }
}

const slug = (text) => text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "none";

document.addEventListener("DOMContentLoaded", () => {
  // Click tracking: tagged elements, plus any link that leaves the site
  document.addEventListener("click", (e) => {
    const tagged = e.target.closest("[data-track]");
    if (tagged) {
      track(tagged.dataset.track, tagged.textContent.trim());
      return;
    }
    const link = e.target.closest("a[href]");
    if (link && link.hostname && link.hostname !== location.hostname) {
      track(`outbound/${link.hostname}`, link.href);
    }
  });

  // FAQ: which questions people open
  document.querySelectorAll("#faq details").forEach((d) => {
    d.addEventListener("toggle", () => {
      if (d.open) {
        const q = d.querySelector("summary").textContent;
        track(`faq/${slug(q)}`, q);
      }
    });
  });

  // Dry-corner video: first play per page view
  const video = document.querySelector("#dry-corner video");
  if (video) video.addEventListener("play", () => track("video/dry-corner-play", "Dry corner video played"), { once: true });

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
          // Count the sign-up and which car/version, never the email
          const model = form.querySelector("#nf-model").value;
          const version = form.querySelector("#nf-version").value;
          track("signup", "Notify sign-up");
          track(`signup/model/${slug(model)}`, model || "No model chosen");
          track(`signup/version/${slug(version)}`, version || "Not sure yet");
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
