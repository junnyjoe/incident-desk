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
        item.hidden = !(category === "all" || itemCat === category);
      });
    });
  });

  // 3. Project category filter inside Projects tab
  const projectFilterBtns = document.querySelectorAll("[data-project-filter]");
  const projectCards = document.querySelectorAll(".project-card");
  projectFilterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const cat = btn.getAttribute("data-project-filter");
      projectFilterBtns.forEach(function (b) {
        b.classList.remove("is-active");
      });
      btn.classList.add("is-active");

      projectCards.forEach(function (card) {
        const c = card.getAttribute("data-project-cat");
        card.hidden = !(cat === "all" || c === cat);
      });
    });
  });

  // 4. Animate skill bars using CSS classes (no inline style attribute)
  const bars = document.querySelectorAll(".skill-bar");
  bars.forEach(function (bar) {
    const level = bar.getAttribute("data-level");
    if (level) {
      bar.classList.add("lvl-" + level);
    }
  });

  // 5. Interactive Tabs for Journey section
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

  // 6. Accordion toggles on timeline items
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

  // 7. Copy contact chips (email & phone)
  const copyBtns = document.querySelectorAll(".cv-copy-btn");
  copyBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const value = btn.getAttribute("data-copy");
      if (!value || !navigator.clipboard) return;
      navigator.clipboard.writeText(value).then(function () {
        const hint = btn.querySelector(".copy-hint");
        if (hint) {
          hint.textContent = "(copié ✓)";
          setTimeout(function () {
            hint.textContent = "(copier)";
          }, 2000);
        }
      });
    });
  });

  // 8. Live keyword search across CV items (auto-reveals matching tabs & accordions)
  const searchInput = document.getElementById("cv-live-search");
  const searchCount = document.getElementById("cv-search-count");
  const searchableItems = document.querySelectorAll(".searchable-item");
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      const query = searchInput.value.trim().toLowerCase();
      if (!query) {
        searchableItems.forEach(function (el) {
          el.hidden = false;
        });
        // Restore active tab only
        const activeTabBtn = document.querySelector(".tab-btn.is-active");
        const activeTarget = activeTabBtn ? activeTabBtn.getAttribute("data-tab-target") : "panel-exp";
        tabPanels.forEach(function (panel) {
          panel.hidden = panel.id !== activeTarget;
        });
        if (searchCount) searchCount.textContent = "Tout le parcours affiché";
        return;
      }

      // Show all panels when searching so matches across experiences/projects/certs appear
      tabPanels.forEach(function (panel) {
        if (panel.id !== "panel-security") {
          panel.hidden = false;
        }
      });

      let matches = 0;
      searchableItems.forEach(function (el) {
        const text = (el.textContent || "").toLowerCase();
        const hit = text.indexOf(query) !== -1;
        el.hidden = !hit;
        if (hit) {
          matches += 1;
          const body = el.querySelector(".accordion-body");
          const btn = el.querySelector(".accordion-toggle");
          if (body && body.classList.contains("is-collapsed")) {
            body.classList.remove("is-collapsed");
            if (btn) {
              btn.setAttribute("aria-expanded", "true");
              btn.textContent = "Masquer";
            }
          }
        }
      });

      if (searchCount) {
        searchCount.textContent = matches + (matches > 1 ? " éléments trouvés" : " élément trouvé");
      }
    });
  }

  // 9. Print / Export PDF button
  const printBtn = document.getElementById("print-cv-btn");
  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }
})();
