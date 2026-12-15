// GAMEBASE FAQ: the questions and answers come from data/faq.json and are
// rendered as native <details> items, so a browser opens them without any extra
// code. Nothing is hardcoded here. No third-party code.

(function () {
  "use strict";

  var DATA_URL = "data/faq.json";

  var mount = document.querySelector("[data-faq]");

  if (!mount) {
    return;
  }

  function isEntry(entry) {
    return (
      entry &&
      typeof entry.question === "string" &&
      entry.question &&
      typeof entry.answer === "string" &&
      entry.answer
    );
  }

  function buildItem(entry) {
    var details = document.createElement("details");
    var summary = document.createElement("summary");
    var answer = document.createElement("p");

    details.className = "faq__item";

    summary.className = "faq__question";
    summary.textContent = entry.question;

    answer.className = "faq__answer";
    answer.textContent = entry.answer;

    details.appendChild(summary);
    details.appendChild(answer);
    return details;
  }

  function render(entries) {
    while (mount.firstChild) {
      mount.removeChild(mount.firstChild);
    }

    if (!entries.length) {
      mount.hidden = true;
      return;
    }

    /* Every item is closed on load: no `open` attribute is set here. */
    entries.forEach(function (entry) {
      mount.appendChild(buildItem(entry));
    });
  }

  function fail() {
    var note = document.createElement("p");
    note.className = "faq__note muted";
    note.textContent = "The questions could not be loaded.";
    mount.appendChild(note);
  }

  /* Read the data file at run time, so a new question only needs a new entry. */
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
      render(data.filter(isEntry));
    })
    .catch(fail);
})();
