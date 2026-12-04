/* The BFS setup advisor on the home page.

   The flow is the same one the template uses: three dropdowns asked one at a
   time inside the long box, an optional notes line, and a WhatsApp hand-off.
   Nothing is recommended on the page — the setup comes back in the chat, which
   is the service the shop sells.

   Every selector lives inside the advisor card, so this is a no-op on any page
   without #bfs-form. */
(function () {
  "use strict";

  var form = document.getElementById("bfs-form");
  if (!form) return;

  var result = document.getElementById("bfs-result");
  var note = document.getElementById("bfs-note");
  var chat = document.getElementById("bfs-chat");
  var WHATSAPP = "https://wa.me/8618627156285";

  var LABEL = {
    water: {
      stream: "Small streams & creeks",
      lake: "Lakes and ponds",
      inshore: "Inshore saltwater",
      mixed: "A bit of everything"
    },
    weight: {
      ultralight: "Under 2 g",
      light: "2–5 g",
      medium: "5–10 g",
      unsure: "Not sure yet"
    },
    casting: {
      new: "New to baitcasting",
      some: "Some experience",
      confident: "Confident with a baitcaster"
    }
  };

  var required = ["water", "weight", "casting"];
  var screens = Array.prototype.slice.call(form.querySelectorAll(".mg-adv-screen"));
  var back = form.querySelector(".mg-adv-back");
  var next = form.querySelector(".mg-adv-next");
  var submit = form.querySelector(".mg-adv-submit");
  var label = document.getElementById("bfs-step-label");
  var fill = document.getElementById("bfs-progress-fill");
  var names = [
    "Question 1 of 3 · Water",
    "Question 2 of 3 · Lure weight",
    "Question 3 of 3 · Baitcasting",
    "Last step · Anything else?"
  ];
  var current = 0;
  var timer = null;

  function show(index) {
    current = Math.max(0, Math.min(screens.length - 1, index));
    screens.forEach(function (screen, i) {
      screen.hidden = i !== current;
    });
    label.textContent = names[current];
    fill.style.width = Math.round(((current + 1) / screens.length) * 100) + "%";
    back.hidden = current === 0;
    submit.hidden = current !== screens.length - 1;
    /* Continue is for a question already answered and revisited with Back:
       its dropdown already holds a value, so picking it again changes nothing
       and the auto-advance has nothing to fire on. */
    var select = screens[current].querySelector(".mg-adv-select");
    next.hidden = !select || !select.value || current === screens.length - 1;
    note.hidden = true;
    screens[current].setAttribute("tabindex", "-1");
    screens[current].focus({ preventScroll: true });
  }

  function scheduleAdvance() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (current < screens.length - 1) show(current + 1);
    }, 220);
  }

  form.addEventListener("change", function (event) {
    var select = event.target;
    if (!select.classList || !select.classList.contains("mg-adv-select")) return;
    if (!select.value) return;
    scheduleAdvance();
  });

  back.addEventListener("click", function () {
    clearTimeout(timer);
    show(current - 1);
  });

  next.addEventListener("click", function () {
    clearTimeout(timer);
    show(current + 1);
  });

  function whatsappHref(answers) {
    var lines = [
      "Hi, I used the BFS setup advisor on the MyLure.Top site.",
      "Where I fish: " + LABEL.water[answers.water],
      "Lure weight: " + LABEL.weight[answers.weight],
      "Baitcasting: " + LABEL.casting[answers.casting]
    ];
    if (answers.notes) lines.push("Notes: " + answers.notes);
    lines.push("", "Ship to (city / postal code):");
    return WHATSAPP + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearTimeout(timer);
    var data = new FormData(form);
    var answers = {};
    required.forEach(function (key) {
      answers[key] = data.get(key);
    });
    answers.notes = String(data.get("notes") || "").trim();

    var missing = required.filter(function (key) {
      return !answers[key];
    });

    if (missing.length) {
      show(required.indexOf(missing[0]));
      note.textContent = "Pick one answer on each line — then I can send it.";
      note.hidden = false;
      return;
    }

    var href = whatsappHref(answers);
    chat.href = href;

    var win = window.open(href, "_blank");
    if (win) {
      try {
        win.opener = null;
      } catch (e) {}
    }

    form.hidden = true;
    result.hidden = false;
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  show(0);

  result.addEventListener("click", function (event) {
    if (event.target.closest(".mg-adv-result__again")) {
      clearTimeout(timer);
      result.hidden = true;
      form.hidden = false;
      show(0);
    }
  });
})();
