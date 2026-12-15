// GAMEBASE screenshots gallery: the cards come from data/screenshots.json and a
// lightbox shows one screenshot larger. No third-party code.
// Keyboard: Tab to a card, Enter opens it, Escape closes it, the arrow keys move
// between screenshots, and focus goes back to the card that opened the lightbox.

(function () {
  "use strict";

  var DATA_URL = "data/screenshots.json";
  var DIR = "assets/img/screenshots/";
  var SIZES =
    "(min-width: 1024px) 22rem, (min-width: 768px) 45vw, calc(100vw - 3rem)";

  var list = document.querySelector("[data-gallery]");
  var count = document.querySelector("[data-gallery-count]");
  var lightbox = document.querySelector("[data-lightbox]");

  if (!list || !lightbox) {
    return;
  }

  var image = lightbox.querySelector("[data-lightbox-img]");
  var captionEl = lightbox.querySelector("[data-lightbox-caption]");
  var counterEl = lightbox.querySelector("[data-lightbox-count]");
  var prevBtn = lightbox.querySelector("[data-lightbox-prev]");
  var nextBtn = lightbox.querySelector("[data-lightbox-next]");
  var closeBtn = lightbox.querySelector(".lightbox__close");

  var items = [];
  var index = -1;
  var trigger = null;

  /* Caption. The alt text from docs/ALT-TEXT.md is the caption. When a screenshot
     has no alt text, use a plain label from its file id instead of inventing one. */
  function captionFor(item) {
    if (item.alt) {
      return item.alt;
    }
    var text = String(item.id)
      .replace(/-(dark|light)$/, " ($1 theme)")
      .replace(/-/g, " ");
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function srcset(webp) {
    return Object.keys(webp)
      .map(function (width) {
        return DIR + webp[width] + " " + width + "w";
      })
      .join(", ");
  }

  function buildCard(item, i) {
    var li = document.createElement("li");
    var button = document.createElement("button");
    var frame = document.createElement("span");
    var picture = document.createElement("picture");
    var img = document.createElement("img");
    var caption = document.createElement("span");

    button.type = "button";
    button.className = "shot";

    frame.className = "shot__frame";

    if (item.webp) {
      var source = document.createElement("source");
      source.type = "image/webp";
      source.setAttribute("srcset", srcset(item.webp));
      source.setAttribute("sizes", SIZES);
      picture.appendChild(source);
    }

    img.className = "shot__img";
    img.src = DIR + (item.fallback || item.source);
    if (item.width) {
      img.width = item.width;
    }
    if (item.height) {
      img.height = item.height;
    }
    img.alt = item.alt || "";
    img.loading = "lazy";
    img.decoding = "async";
    picture.appendChild(img);

    frame.appendChild(picture);

    caption.className = "shot__caption";
    caption.textContent = captionFor(item);

    button.appendChild(frame);
    button.appendChild(caption);
    button.addEventListener("click", function () {
      open(i, button);
    });

    li.appendChild(button);
    return li;
  }

  function render() {
    while (list.firstChild) {
      list.removeChild(list.firstChild);
    }

    items.forEach(function (item, i) {
      list.appendChild(buildCard(item, i));
    });

    if (!items.length) {
      list.hidden = true;
      if (count) {
        count.textContent = "No screenshots yet.";
      }
      return;
    }

    list.hidden = false;
    if (count) {
      count.textContent = items.length === 1 ? "1 screenshot" : items.length + " screenshots";
    }
  }

  function show() {
    var item = items[index];
    var large =
      (item.webp && (item.webp["1600"] || item.webp["960"] || item.webp["480"])) ||
      item.fallback ||
      item.source;
    var multiple = items.length > 1;

    image.src = DIR + large;
    image.alt = item.alt || "";
    captionEl.textContent = captionFor(item);
    counterEl.textContent = multiple ? index + 1 + " of " + items.length : "";

    prevBtn.hidden = !multiple;
    nextBtn.hidden = !multiple;
  }

  function open(i, opener) {
    if (!items.length) {
      return;
    }
    trigger = opener || trigger;
    index = (i + items.length) % items.length;
    show();
    lightbox.hidden = false;
    document.documentElement.classList.add("lightbox-open");
    if (closeBtn) {
      closeBtn.focus();
    }
  }

  function close() {
    lightbox.hidden = true;
    document.documentElement.classList.remove("lightbox-open");
    image.removeAttribute("src");
    index = -1;
    if (trigger && document.body.contains(trigger)) {
      trigger.focus();
    }
    trigger = null;
  }

  function step(delta) {
    if (items.length < 2) {
      return;
    }
    index = (index + delta + items.length) % items.length;
    show();
  }

  /* Keep Tab inside the open dialog, and let it leave again when the dialog closes. */
  function focusable() {
    return Array.prototype.slice
      .call(lightbox.querySelectorAll("button:not([hidden])"))
      .filter(function (el) {
        return el.offsetParent !== null;
      });
  }

  function trap(event) {
    var list = focusable();
    if (!list.length) {
      return;
    }
    var first = list[0];
    var last = list[list.length - 1];
    var active = document.activeElement;

    if (event.shiftKey) {
      if (active === first || !lightbox.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !lightbox.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  }

  lightbox.addEventListener("click", function (event) {
    if (event.target.closest("[data-lightbox-close]")) {
      close();
      return;
    }
    if (event.target.closest("[data-lightbox-prev]")) {
      step(-1);
      return;
    }
    if (event.target.closest("[data-lightbox-next]")) {
      step(1);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (lightbox.hidden) {
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "Tab") {
      trap(event);
    }
  });

  /* Read the build output of `npm run images`. Nothing is hardcoded here. */
  fetch(DATA_URL, { cache: "no-store" })
    .then(function (response) {
      if (!response.ok) {
        throw new Error(String(response.status));
      }
      return response.json();
    })
    .then(function (data) {
      items = (data && data.images ? data.images : []).filter(function (item) {
        return item && item.id && (item.fallback || item.source);
      });
      render();
    })
    .catch(function () {
      if (count) {
        count.textContent = "The screenshots could not be loaded.";
      }
    });
})();
