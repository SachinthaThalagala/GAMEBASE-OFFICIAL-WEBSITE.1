// GAMEBASE theme switch.
// The choice (dark, light or system) is saved in localStorage.
// "system" follows the operating system and updates live.

(function () {
  "use strict";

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
})();
