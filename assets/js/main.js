// GAMEBASE scripts: theme switch and mobile menu.

(function () {
  "use strict";

  /* Theme switch. The choice (dark, light or system) is saved in localStorage.
     "system" follows the operating system. */

  var KEY = "gamebase-theme";
  var OPTIONS = ["dark", "light", "system"];
  var root = document.documentElement;
  var buttons = Array.prototype.slice.call(
    document.querySelectorAll("[data-theme-option]")
  );
  var media = null;

  try {
    if (typeof window.matchMedia === "function") {
      media = window.matchMedia("(prefers-color-scheme: light)");
    }
  } catch (e) {
    media = null;
  }

  function readChoice() {
    try {
      var saved = localStorage.getItem(KEY);
      if (OPTIONS.indexOf(saved) !== -1) {
        return saved;
      }
    } catch (e) {}
    return "system";
  }

  function saveChoice(choice) {
    try {
      localStorage.setItem(KEY, choice);
    } catch (e) {}
  }

  function resolve(choice) {
    if (choice === "system") {
      return media && media.matches ? "light" : "dark";
    }
    return choice;
  }

  function paint(choice) {
    root.setAttribute("data-theme", resolve(choice));
    root.setAttribute("data-theme-pref", choice);
    buttons.forEach(function (button) {
      button.setAttribute(
        "aria-pressed",
        String(button.getAttribute("data-theme-option") === choice)
      );
    });
  }

  var current = readChoice();
  paint(current);

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      current = button.getAttribute("data-theme-option");
      saveChoice(current);
      paint(current);
    });
  });

  // Follow the operating system while the choice is "system".
  function onSystemChange() {
    if (current === "system") {
      paint(current);
    }
  }

  if (media) {
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", onSystemChange);
    } else if (typeof media.addListener === "function") {
      media.addListener(onSystemChange);
    }
  }

  /* Mobile menu. The nav is a stacked list without JavaScript.
     The "js" class on <html> turns on the collapse. */

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  if (header && toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      header.classList.toggle("is-open", open);
    };

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Close after a link is chosen.
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setOpen(false);
      }
    });

    // Close when Tab moves focus out of the panel.
    nav.addEventListener("focusout", function (event) {
      if (!nav.contains(event.relatedTarget)) {
        setOpen(false);
      }
    });

    // Close on Escape and return focus to the button.
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* Download section: a code block that scrolls must be reachable by keyboard.
     When the command fits, it stays out of the tab order. */

  var codeBlocks = Array.prototype.slice.call(
    document.querySelectorAll(".download__code")
  );

  function syncCodeBlocks() {
    codeBlocks.forEach(function (block) {
      if (block.scrollWidth > block.clientWidth + 1) {
        block.setAttribute("tabindex", "0");
      } else {
        block.removeAttribute("tabindex");
      }
    });
  }

  if (codeBlocks.length) {
    syncCodeBlocks();
    window.addEventListener("resize", syncCodeBlocks);
  }

  /* Feature cards: fade up once when they enter the viewport (Task 019).
     Nothing is added when reduced motion is on or the observer is missing,
     so the cards stay visible in every other case. */

  var cards = Array.prototype.slice.call(
    document.querySelectorAll(".feature-card")
  );
  var motionAllowed = false;

  try {
    motionAllowed =
      typeof window.matchMedia === "function" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {
    motionAllowed = false;
  }

  if (cards.length && motionAllowed && "IntersectionObserver" in window) {
    var reveal = function (card) {
      card.classList.remove("feature-card--pre");
      card.classList.add("feature-card--in");
    };

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          reveal(entry.target);
          observer.unobserve(entry.target);
        }
      });
    });

    cards.forEach(function (card) {
      card.classList.add("feature-card--pre");
      observer.observe(card);
    });
  }
})();
