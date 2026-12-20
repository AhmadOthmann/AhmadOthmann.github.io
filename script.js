"use strict";

(() => {
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  if (header && navToggle) {
    const setNav = (open) => {
      header.classList.toggle("nav-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? navToggle.dataset.closeLabel : navToggle.dataset.openLabel);
    };
    navToggle.addEventListener("click", () => setNav(!header.classList.contains("nav-open")));
    header.querySelectorAll("nav a").forEach((link) => link.addEventListener("click", () => setNav(false)));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && header.classList.contains("nav-open")) {
        setNav(false);
        navToggle.focus();
      }
    });
  }
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const allowedThemes = new Set(["system", "light", "dark", "contrast"]);

  function readPreference(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writePreference(key, value, defaultValue) {
    try {
      if (value === defaultValue) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, value);
      }
    } catch {
      // The selected preference still applies for the current page view.
    }
  }

  function resolvedTheme(theme) {
    if (theme === "system") {
      return systemDark.matches ? "dark" : "light";
    }
    return theme;
  }

  function updateThemeColor() {
    if (!themeColor) return;
    const theme = resolvedTheme(root.dataset.theme || "system");
    const colors = {
      light: "#f3f0e8",
      dark: "#0c121b",
      contrast: "#000000"
    };
    themeColor.content = colors[theme] || colors.light;
  }

  const themeSelect = document.querySelector("#theme-select");
  if (themeSelect) {
    const initialTheme = allowedThemes.has(root.dataset.theme) ? root.dataset.theme : "system";
    themeSelect.value = initialTheme;
    themeSelect.addEventListener("change", () => {
      const theme = allowedThemes.has(themeSelect.value) ? themeSelect.value : "system";
      root.dataset.theme = theme;
      writePreference("portfolio-theme", theme, "system");
      updateThemeColor();
    });
  }

  const textSizeToggle = document.querySelector("#text-size-toggle");
  const motionToggle = document.querySelector("#motion-toggle");

  function updateToggle(button, enabled) {
    if (!button) return;
    button.setAttribute("aria-pressed", String(enabled));
    const state = button.querySelector(".toggle-state");
    if (state) {
      state.textContent = enabled ? state.dataset.enabled : state.dataset.disabled;
    }
  }

  function setTextSize(large, persist = true) {
    root.dataset.textSize = large ? "large" : "normal";
    updateToggle(textSizeToggle, large);
    if (persist) writePreference("portfolio-text-size", large ? "large" : "normal", "normal");
  }

  function setMotion(reduce, persist = true) {
    root.dataset.motion = reduce ? "reduce" : "auto";
    updateToggle(motionToggle, reduce);
    if (persist) writePreference("portfolio-motion", reduce ? "reduce" : "auto", "auto");
  }

  setTextSize(root.dataset.textSize === "large", false);
  setMotion(root.dataset.motion === "reduce", false);

  textSizeToggle?.addEventListener("click", () => {
    setTextSize(root.dataset.textSize !== "large");
  });

  motionToggle?.addEventListener("click", () => {
    setMotion(root.dataset.motion !== "reduce");
  });

  document.querySelector("#reset-preferences")?.addEventListener("click", () => {
    root.dataset.theme = "system";
    if (themeSelect) themeSelect.value = "system";
    writePreference("portfolio-theme", "system", "system");
    setTextSize(false);
    setMotion(false);
    updateThemeColor();
  });

  if (typeof systemDark.addEventListener === "function") {
    systemDark.addEventListener("change", updateThemeColor);
  } else {
    systemDark.addListener(updateThemeColor);
  }
  updateThemeColor();

  const projectCards = [...document.querySelectorAll(".project-card")];
  const filterButtons = [...document.querySelectorAll("[data-filter]")];
  const filterStatus = document.querySelector("#filter-status");
  const filterHint = document.querySelector("#filter-hint");

  function announceProjectCount(count) {
    if (!filterStatus) return;
    const template = count === 1 ? filterStatus.dataset.countOne : filterStatus.dataset.countMany;
    filterStatus.textContent = (template || "{count}").replace("{count}", String(count));
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";
      let visibleCount = 0;

      filterButtons.forEach((candidate) => {
        candidate.setAttribute("aria-pressed", String(candidate === button));
      });

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        const visible = filter === "all" || categories.includes(filter);
        card.hidden = !visible;
        if (visible) visibleCount += 1;
      });

      if (filterHint && button.dataset.description) filterHint.textContent = button.dataset.description;
      announceProjectCount(visibleCount);
    });
  });

  const toolMenus = [...document.querySelectorAll(".tool-menu")];
  const supportedSectionHashes = new Set(["#top", "#projects", "#experience", "#about", "#contact"]);

  if (supportedSectionHashes.has(window.location.hash)) {
    document.querySelectorAll("[data-language-link]").forEach((link) => {
      const destination = new URL(link.href);
      destination.hash = window.location.hash;
      link.href = `${destination.pathname}${destination.hash}`;
    });
  }

  toolMenus.forEach((menu) => {
    menu.addEventListener("toggle", () => {
      if (!menu.open) return;
      toolMenus.forEach((otherMenu) => {
        if (otherMenu !== menu) otherMenu.open = false;
      });
    });
  });

  document.addEventListener("pointerdown", (event) => {
    toolMenus.forEach((menu) => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
  });

  document.addEventListener("focusin", (event) => {
    toolMenus.forEach((menu) => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openMenu = toolMenus.find((menu) => menu.open);
    if (!openMenu) return;
    event.preventDefault();
    openMenu.open = false;
    openMenu.querySelector("summary")?.focus();
  });

  const storedTheme = readPreference("portfolio-theme");
  if (themeSelect && allowedThemes.has(storedTheme) && storedTheme !== root.dataset.theme) {
    root.dataset.theme = storedTheme;
    themeSelect.value = storedTheme;
    updateThemeColor();
  }
})();
