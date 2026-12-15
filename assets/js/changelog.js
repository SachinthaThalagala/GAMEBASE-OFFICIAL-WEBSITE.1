// GAMEBASE changelog: the entries come from data/changelog.json and are shown
// newest first. A new release is a new entry in that file; nothing is hardcoded
// here. No third-party code.

(function () {
  "use strict";

  var DATA_URL = "data/changelog.json";

  var mount = document.querySelector("[data-changelog]");

  if (!mount) {
    return;
  }

  /* Newest first: a later date wins. Two entries with the same date fall back to
     the version string, newest version first. */
  function byNewest(a, b) {
    if (a.date !== b.date) {
      return a.date < b.date ? 1 : -1;
    }
    if (a.version === b.version) {
      return 0;
    }
    return a.version < b.version ? 1 : -1;
  }

  function isEntry(entry) {
    return (
      entry &&
      typeof entry.version === "string" &&
      entry.version &&
      typeof entry.date === "string" &&
      entry.date &&
      Array.isArray(entry.items) &&
      entry.items.length > 0
    );
  }

  function buildEntry(entry) {
    var article = document.createElement("article");
    var head = document.createElement("div");
    var version = document.createElement("h3");
    var time = document.createElement("time");
    var list = document.createElement("ul");

    article.className = "release";

    head.className = "release__head";

    version.className = "release__version";
    version.textContent = entry.version;

    time.className = "release__date";
    time.setAttribute("datetime", entry.date);
    time.textContent = entry.date;

    head.appendChild(version);
    head.appendChild(time);

    list.className = "release__items";
    entry.items.forEach(function (text) {
      var li = document.createElement("li");
      li.className = "release__item";
      li.textContent = String(text);
      list.appendChild(li);
    });

    article.appendChild(head);
    article.appendChild(list);
    return article;
  }

  function render(entries) {
    while (mount.firstChild) {
      mount.removeChild(mount.firstChild);
    }

    if (!entries.length) {
      mount.hidden = true;
      return;
    }

    entries.forEach(function (entry) {
      mount.appendChild(buildEntry(entry));
    });
  }

  function fail() {
    var note = document.createElement("p");
    note.className = "changelog__note muted";
    note.textContent = "The changelog could not be loaded.";
    mount.appendChild(note);
  }

  /* Read the data file at run time, so a new release only needs a new entry. */
  fetch(DATA_URL, { cache: "no-store" })
    .then(function (response) {
      if (!response.ok) {
        throw new Error(String(response.status));
      }
      return response.json();
    })
    .then(function (data) {
      if (!Array.isArray(data)) {
        throw new Error("not an array");
      }
      render(data.filter(isEntry).sort(byNewest));
    })
    .catch(fail);
})();
