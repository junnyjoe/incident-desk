(function () {
  "use strict";

  // 1. Theme toggle (Light / Dark) without inline styles (CSP-compliant)
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("incidentdesk-theme");
  if (savedTheme === "dark") {
    root.setAttribute("data-theme", "dark");
  }

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      const isDark = root.getAttribute("data-theme") === "dark";
      if (isDark) {
        root.removeAttribute("data-theme");
        localStorage.setItem("incidentdesk-theme", "light");
      } else {
        root.setAttribute("data-theme", "dark");
        localStorage.setItem("incidentdesk-theme", "dark");
      }
    });
  }

  // 2. Skill category filter
  const filterButtons = document.querySelectorAll("[data-skill-filter]");
  const skillItems = document.querySelectorAll(".skill-item");
  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const category = btn.getAttribute("data-skill-filter");
      filterButtons.forEach(function (b) {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");

      skillItems.forEach(function (item) {
        const itemCat = item.getAttribute("data-category");
        if (category === "all" || itemCat === category) {
          item.hidden = false;
        } else {
          item.hidden = true;
        }
      });
    });
  });

  // 3. Animate skill bars using CSS classes (no inline style attribute)
  const bars = document.querySelectorAll(".skill-bar");
  bars.forEach(function (bar) {
    const level = bar.getAttribute("data-level");
    if (level) {
      bar.classList.add("lvl-" + level);
    }
  });

  // 4. Interactive Tabs for Journey section
  const tabButtons = document.querySelectorAll("[data-tab-target]");
  const tabPanels = document.querySelectorAll(".tab-panel");
  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const targetId = btn.getAttribute("data-tab-target");
      tabButtons.forEach(function (b) {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");

      tabPanels.forEach(function (panel) {
        if (panel.id === targetId) {
          panel.hidden = false;
          panel.classList.add("is-active");
        } else {
          panel.hidden = true;
          panel.classList.remove("is-active");
        }
      });
    });
  });

  // 5. Accordion toggles on project items
  const accordions = document.querySelectorAll(".accordion-toggle");
  accordions.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const item = btn.closest(".timeline-item");
      if (!item) return;
      const body = item.querySelector(".accordion-body");
      if (!body) return;
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", expanded ? "false" : "true");
      btn.textContent = expanded ? "Détails" : "Masquer";
      body.classList.toggle("is-collapsed", expanded);
    });
  });

  // 6. Copy email button
  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener("click", function () {
      const value = copyBtn.getAttribute("data-copy");
      if (!value) return;
      navigator.clipboard.writeText(value).then(function () {
        const hint = copyBtn.querySelector(".copy-hint");
        if (hint) {
          hint.textContent = "(copié ✓)";
          setTimeout(function () {
            hint.textContent = "(copier)";
          }, 2000);
        }
      });
    });
  }

  // 7. Print / Export PDF button
  const printBtn = document.getElementById("print-cv-btn");
  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }
})();
