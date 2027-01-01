/* MyLure.Top — inquiry flow (no online checkout).
 *
 * 1. Gear "I Want to Buy" and recolor "Get a Quote" buttons build an inquiry
 *    (ML-YYYYMMDD-XX) from the product card/modal attributes and open Crisp
 *    with the template prefilled. If Crisp is not available, a copyable
 *    fallback panel is shown.
 * 2. /order/ reads inquiries saved on this device (localStorage) for the
 *    inquiry-number lookup and status timeline.
 */
(function () {
  "use strict";

  var STORE_KEY = "ml-inquiries-v1";
  var COUNTER_PREFIX = "ml-inquiry-seq-";
  var STATUSES = ["Quoted", "Payment Pending", "Sourcing / Recoloring", "Shipped"];
  var memorySeq = {};
  var memoryRecords = [];
  var fallbackTimer = null;

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function todayKey() {
    var d = new Date();
    return "" + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate());
  }

  function nextInquiryId() {
    var day = todayKey();
    var seq = 0;
    try {
      var stored = parseInt(window.localStorage.getItem(COUNTER_PREFIX + day) || "0", 10);
      seq = isNaN(stored) ? 0 : stored;
      seq += 1;
      window.localStorage.setItem(COUNTER_PREFIX + day, String(seq));
    } catch (e) {
      memorySeq[day] = (memorySeq[day] || 0) + 1;
      seq = memorySeq[day];
    }
    return "ML-" + day + "-" + pad2(seq);
  }

  function readRecords() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return memoryRecords.slice();
    }
  }

  function saveInquiry(record) {
    var all = readRecords();
    all.unshift(record);
    all = all.slice(0, 100);
    memoryRecords = all;
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(all));
    } catch (e) {}
  }

  function findInquiry(id) {
    var all = readRecords();
    for (var i = 0; i < all.length; i += 1) {
      if (all[i] && String(all[i].id).toUpperCase() === id) return all[i];
    }
    return null;
  }

  function formatIssued(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    return (
      d.getFullYear() +
      "-" +
      pad2(d.getMonth() + 1) +
      "-" +
      pad2(d.getDate()) +
      " " +
      pad2(d.getHours()) +
      ":" +
      pad2(d.getMinutes())
    );
  }

  /* ---------- templates ---------- */

  function gearTemplate(data) {
    var inquiryType = data.inquiryType || "";
    var isPreowned = /^pre-owned/i.test(inquiryType);
    var isRecolor = inquiryType && inquiryType !== "Gear purchase" && !isPreowned;
    var priceLine = isRecolor
      ? "Reference price: Quote required (custom fee confirmed in chat)"
      : isPreowned
      ? "Price: " + (data.refPrice || "")
      : "Reference price (market price): " + (data.refPrice || "");
    return [
      "Inquiry No.: " + data.id,
      "Inquiry type: " + (data.inquiryType || "Gear purchase"),
      "Model / item: " + (data.itemName || ""),
      "Brand: " + (data.brand || ""),
      "Type: " + (data.type || ""),
      priceLine,
      "Hand retrieve: [ ] LH  [ ] RH (please confirm)",
      "Ship to (country / postcode): [country] / [postcode]"
    ].join("\n");
  }

  /* ---------- chat bridge ---------- */

  function openChat(message) {
    try {
      if (typeof window.abOpenCrisp === "function") {
        window.abOpenCrisp(message);
        return true;
      }
      window.$crisp = window.$crisp || [];
      if (message) window.$crisp.push(["set", "message:text", message]);
      window.$crisp.push(["do", "chat:open"]);
      return true;
    } catch (e) {
      return false;
    }
  }

  function chatIsLive() {
    return !!(
      document.getElementById("crisp-chatbox") ||
      document.querySelector('[id^="crisp-chatbox"], iframe[src*="crisp.chat"]')
    );
  }

  function attemptChat(text, id) {
    if (!openChat(text)) {
      showInquiryModal(text, id);
      return;
    }
    if (chatIsLive()) return;
    if (fallbackTimer) window.clearTimeout(fallbackTimer);
    fallbackTimer = window.setTimeout(function () {
      fallbackTimer = null;
      if (!chatIsLive()) showInquiryModal(text, id);
    }, 1600);
  }

  /* ---------- copy helper ---------- */

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return legacyCopy(text);
        }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  function flashCopied(btn) {
    if (!btn) return;
    var original = btn.getAttribute("data-label") || btn.textContent;
    btn.setAttribute("data-label", original);
    btn.textContent = "Copied!";
    window.setTimeout(function () {
      btn.textContent = original;
    }, 1800);
  }

  /* ---------- fallback / template modal ---------- */

  var modalEl = null;

  function ensureInquiryModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement("div");
    modalEl.id = "mlInquiryModal";
    modalEl.className = "ml-inquiry-modal";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.setAttribute("aria-labelledby", "mlInquiryTitle");
    modalEl.hidden = true;
    modalEl.innerHTML =
      '<div class="ml-inquiry-modal__panel">' +
        '<button type="button" class="ml-inquiry-modal__close" data-ml-inquiry-close aria-label="Close">&times;</button>' +
        '<p class="ml-inquiry-modal__eyebrow">Online chat unavailable</p>' +
        '<h2 id="mlInquiryTitle">Copy your inquiry template</h2>' +
        '<p class="ml-inquiry-modal__note">No chat agent is online right now. Copy the template below and send it by email to <a href="mailto:support@mylure.top">support@mylure.top</a>, or paste it into the online chat later. Quotes are valid for 24&ndash;48 hours.</p>' +
        '<p class="ml-inquiry-modal__no">Inquiry No.: <strong id="mlInquiryNo"></strong></p>' +
        '<textarea id="mlInquiryText" class="ml-inquiry-modal__text" rows="11" readonly aria-label="Inquiry template"></textarea>' +
        '<div class="ml-inquiry-modal__actions">' +
          '<button type="button" id="mlInquiryCopy" class="ml-btn ml-btn--dark">Copy template</button>' +
          '<a id="mlInquiryMail" class="ml-btn" href="mailto:support@mylure.top">Email it</a>' +
          '<button type="button" id="mlInquiryRetry" class="ml-btn">Try chat again</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modalEl);

    modalEl.addEventListener("click", function (e) {
      if (e.target === modalEl || (e.target.closest && e.target.closest("[data-ml-inquiry-close]"))) {
        closeInquiryModal();
      }
    });
    document.getElementById("mlInquiryCopy").addEventListener("click", function () {
      var text = document.getElementById("mlInquiryText").value;
      copyText(text).then(function () {
        flashCopied(document.getElementById("mlInquiryCopy"));
      });
    });
    document.getElementById("mlInquiryRetry").addEventListener("click", function () {
      var text = document.getElementById("mlInquiryText").value;
      openChat(text);
      window.setTimeout(function () {
        if (chatIsLive()) closeInquiryModal();
      }, 700);
    });
    return modalEl;
  }

  function showInquiryModal(text, id) {
    var el = ensureInquiryModal();
    document.getElementById("mlInquiryNo").textContent = id;
    document.getElementById("mlInquiryText").value = text;
    var subject = encodeURIComponent("Inquiry " + id);
    var body = encodeURIComponent(text);
    document.getElementById("mlInquiryMail").href =
      "mailto:support@mylure.top?subject=" + subject + "&body=" + body;
    el.hidden = false;
    document.body.classList.add("ml-inquiry-modal-open");
    var copyBtn = document.getElementById("mlInquiryCopy");
    copyBtn.textContent = "Copy template";
    copyBtn.focus();
  }

  function closeInquiryModal() {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    document.body.classList.remove("ml-inquiry-modal-open");
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeInquiryModal();
  });

  if (window.$crisp && typeof window.$crisp.push === "function") {
    window.$crisp.push([
      "on",
      "chat:opened",
      function () {
        closeInquiryModal();
      }
    ]);
  }

  /* ---------- gear I Want to Buy ---------- */

  function handleItemInquiry(trigger) {
    var id = nextInquiryId();
    var inquiryType = trigger.getAttribute("data-inquiry-type") || "Gear purchase";
    var isPreowned = /^pre-owned/i.test(inquiryType);
    var isRecolor = inquiryType !== "Gear purchase" && !isPreowned;
    var data = {
      id: id,
      inquiryType: inquiryType,
      itemName: trigger.getAttribute("data-item-name") || "",
      brand: trigger.getAttribute("data-brand") || "",
      type: trigger.getAttribute("data-type") || "",
      refPrice: trigger.getAttribute("data-ref-price") || ""
    };
    var text = gearTemplate(data);
    saveInquiry({
      id: id,
      kind: isPreowned ? "preowned" : isRecolor ? "recolor" : "gear",
      created: new Date().toISOString(),
      status: "Quoted",
      title: data.itemName,
      brand: data.brand,
      template: text
    });
    attemptChat(text, id);
  }

  /* ---------- inquiry triggers (gear + recolor cards) ---------- */

  document.addEventListener(
    "click",
    function (event) {
      var trigger = event.target && event.target.closest ? event.target.closest("[data-inquiry]") : null;
      if (!trigger) return;
      event.preventDefault();
      event.stopPropagation();
      handleItemInquiry(trigger);
    },
    true
  );

  /* ---------- /order/ inquiry lookup ---------- */

  var trackRoot = document.querySelector("[data-inquiry-track]");
  if (trackRoot) {
    var trackForm = document.getElementById("inquiry-track-form");
    var trackInput = document.getElementById("inquiry-track-input");
    var trackResult = document.getElementById("inquiry-track-result");

    var STATUS_COPY = {
      "Quoted": "Final price, stock, shipping and payment terms sent in chat. Valid for 24–48 hours.",
      "Payment Pending": "Waiting for payment, or for your payment receipt / transaction reference to be verified.",
      "Sourcing / Recoloring": "Item sourced, checked or custom-finished; real photos shared before dispatch.",
      "Shipped": "Parcel handed to the carrier; tracking shared where the route supports it."
    };

    function renderTrack(id) {
      trackResult.innerHTML = "";
      trackResult.hidden = false;
      var rec = findInquiry(id);
      if (!rec) {
        var notFound = document.createElement("p");
        notFound.className = "ml-track__empty";
        notFound.textContent =
          "No inquiry " + id + " is saved on this device. If you created it on another device or browser, please ask in the Online chat and I will check its status.";
        trackResult.appendChild(notFound);
        return;
      }

      var head = document.createElement("div");
      head.className = "ml-track__head";
      var idLine = document.createElement("p");
      idLine.className = "ml-track__id";
      idLine.textContent = "Inquiry " + rec.id;
      var meta = document.createElement("p");
      meta.className = "ml-track__meta";
      meta.textContent =
        "Issued " + formatIssued(rec.created) + " · " + (rec.kind === "recolor" ? "Recolor / custom build" : rec.kind === "preowned" ? "Pre-owned purchase" : "Gear purchase");
      head.appendChild(idLine);
      head.appendChild(meta);
      trackResult.appendChild(head);

      var status = String(rec.status || "Quoted");
      var currentIndex = STATUSES.indexOf(status);
      if (currentIndex === -1) currentIndex = 0;

      var badge = document.createElement("p");
      badge.className = "ml-track__status";
      badge.textContent = "Current status: " + STATUSES[currentIndex];
      trackResult.appendChild(badge);

      var list = document.createElement("ol");
      list.className = "ml-timeline";
      STATUSES.forEach(function (name, idx) {
        var li = document.createElement("li");
        li.className =
          "ml-timeline__step" +
          (idx < currentIndex ? " is-done" : "") +
          (idx === currentIndex ? " is-current" : "");
        var title = document.createElement("span");
        title.className = "ml-timeline__name";
        title.textContent = name;
        var desc = document.createElement("span");
        desc.className = "ml-timeline__desc";
        desc.textContent = STATUS_COPY[name];
        li.appendChild(title);
        li.appendChild(desc);
        list.appendChild(li);
      });
      trackResult.appendChild(list);

      var validity = document.createElement("p");
      validity.className = "ml-track__note";
      validity.textContent =
        "Quote validity: 24–48 hours from issue. Status updates are confirmed in chat; this lookup shows the latest status saved in this browser.";
      trackResult.appendChild(validity);

      var pre = document.createElement("pre");
      pre.className = "ml-track__template";
      pre.textContent = rec.template || "";
      trackResult.appendChild(pre);
    }

    function submitTrack() {
      var raw = (trackInput.value || "").trim().toUpperCase();
      if (!/^ML-\d{8}-\d{2}$/.test(raw)) {
        trackResult.hidden = false;
        trackResult.innerHTML = "";
        var p = document.createElement("p");
        p.className = "ml-track__empty";
        p.textContent = "Enter an inquiry number in the format ML-YYYYMMDD-XX — for example ML-20261227-01.";
        trackResult.appendChild(p);
        trackInput.focus();
        return;
      }
      renderTrack(raw);
    }

    if (trackForm) {
      trackForm.addEventListener("submit", function (event) {
        event.preventDefault();
        submitTrack();
      });
    }

    var params = new URLSearchParams(window.location.search);
    var preset = (params.get("inquiry") || "").trim().toUpperCase();
    if (preset && trackInput) {
      trackInput.value = preset;
      if (/^ML-\d{8}-\d{2}$/.test(preset)) renderTrack(preset);
    }
  }
})();
