/* MyLure.Top — shelf search/filter and product quick view.
 *
 * Inquiry templates and the no-checkout flow live in inquiry.js; the advisor
 * in bfs-advisor.js. This file only hides cards for the search/category
 * filter, fills the modal and keeps the market-price popover in step.
 */
(function () {
  "use strict";

  /* Keep sticky page controls clear of the sticky site header. */
  var siteHeader = document.querySelector("body > header");
  if (siteHeader) {
    var syncHeaderHeight = function () {
      document.documentElement.style.setProperty("--ml-header-h", siteHeader.offsetHeight + "px");
    };
    syncHeaderHeight();
    window.addEventListener("resize", syncHeaderHeight);
    window.addEventListener("load", syncHeaderHeight);
    if (window.ResizeObserver) new ResizeObserver(syncHeaderHeight).observe(siteHeader);
  }

  var dataEl = document.getElementById("products-data");
  var products = [];
  try {
    products = dataEl ? JSON.parse(dataEl.textContent) : [];
  } catch (e) {
    products = [];
  }
  var byId = new Map(products.map(function (p) { return [p.id, p]; }));

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  /* Cards with a photo set show a different cover on each visit. */
  Array.prototype.forEach.call(
    document.querySelectorAll("[data-rotate-images]"),
    function (card) {
      try {
        var list = JSON.parse(card.getAttribute("data-rotate-images")) || [];
        if (!list.length) return;
        var img = card.querySelector("img");
        if (img) img.src = pick(list);
      } catch (e) {}
    }
  );

  var grid = document.getElementById("product-grid");
  var pills = document.getElementById("product-pills");
  var searchForm = document.getElementById("product-search-form");
  var searchInput = document.getElementById("product-search");
  var countEl = document.getElementById("product-count");
  var emptyEl = document.getElementById("product-empty");

  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll("[data-product-id]"));
    var buttons = pills ? Array.prototype.slice.call(pills.querySelectorAll(".filter-btn[data-category]")) : [];
    var typeSelect = document.getElementById("gear-type");
    var brandSelect = document.getElementById("gear-brand");
    var clearBtn = document.getElementById("gear-clear");
    var topBtn = document.getElementById("gear-top");
    var category = "all";
    var terms = [];
    var gearType = "all";
    var gearBrand = "all";

    function cardTags(card) {
      return (card.getAttribute("data-tags") || "").split("|").filter(Boolean);
    }

    /* Build the gear type/brand menus from the cards so the options and counts
       stay in step with the catalogue. */
    if (typeSelect) {
      var TYPE_ORDER = ["Spinning", "Baitcast", "Low-Profile", "Round", "Lever Brake", "Surfcasting", "Conventional", "Electric", "Saltwater"];
      var typeCounts = {};
      cards.forEach(function (card) {
        cardTags(card).forEach(function (tag) {
          typeCounts[tag] = (typeCounts[tag] || 0) + 1;
        });
      });
      Object.keys(typeCounts)
        .sort(function (a, b) {
          var ai = TYPE_ORDER.indexOf(a);
          var bi = TYPE_ORDER.indexOf(b);
          if (ai === -1) ai = TYPE_ORDER.length;
          if (bi === -1) bi = TYPE_ORDER.length;
          return ai - bi || a.localeCompare(b);
        })
        .forEach(function (name) {
          var option = document.createElement("option");
          option.value = name.toLowerCase();
          option.textContent = name + " (" + typeCounts[name] + ")";
          typeSelect.appendChild(option);
        });
    }

    if (brandSelect) {
      var brandCounts = {};
      cards.forEach(function (card) {
        var brand = card.getAttribute("data-brand") || "";
        if (brand) brandCounts[brand] = (brandCounts[brand] || 0) + 1;
      });
      Object.keys(brandCounts)
        .sort(function (a, b) { return brandCounts[b] - brandCounts[a] || a.localeCompare(b); })
        .forEach(function (name) {
          var option = document.createElement("option");
          option.value = name.toLowerCase();
          option.textContent = name + " (" + brandCounts[name] + ")";
          brandSelect.appendChild(option);
        });
    }

    function apply() {
      var shown = 0;
      cards.forEach(function (card) {
        var inCategory = category === "all" || card.getAttribute("data-category") === category;
        var hay = (card.getAttribute("data-search") || "").toLowerCase();
        var matches = terms.every(function (term) { return hay.indexOf(term) !== -1; });
        var tags = cardTags(card).map(function (tag) { return tag.toLowerCase(); });
        var typeOK = gearType === "all" || tags.indexOf(gearType) !== -1;
        var brandOK = gearBrand === "all" || (card.getAttribute("data-brand") || "").toLowerCase() === gearBrand;
        var show = inCategory && matches && typeOK && brandOK;
        card.hidden = !show;
        if (show) shown += 1;
      });
      if (countEl) countEl.textContent = shown.toLocaleString() + (shown === 1 ? " item" : " items");
      if (emptyEl) emptyEl.hidden = shown !== 0;
      buttons.forEach(function (button) {
        var on = button.getAttribute("data-category") === category;
        button.classList.toggle("is-active", on);
        button.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        category = button.getAttribute("data-category") || "all";
        apply();
      });
    });

    if (typeSelect) {
      typeSelect.addEventListener("change", function () {
        gearType = typeSelect.value;
        apply();
      });
    }
    if (brandSelect) {
      brandSelect.addEventListener("change", function () {
        gearBrand = brandSelect.value;
        apply();
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        if (searchInput) searchInput.value = "";
        terms = [];
        category = "all";
        gearType = "all";
        gearBrand = "all";
        if (typeSelect) typeSelect.value = "all";
        if (brandSelect) brandSelect.value = "all";
        apply();
        if (searchInput) searchInput.focus();
      });
    }
    if (topBtn) {
      topBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    if (searchForm) {
      searchForm.addEventListener("submit", function (event) {
        event.preventDefault();
        terms = (searchInput && searchInput.value.trim().toLowerCase().split(/\s+/).filter(Boolean)) || [];
        apply();
      });
    }
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        terms = searchInput.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        apply();
      });
    }

    apply();
  }

  /* ---------- market price help popover ---------- */

  var priceHelpPop = null;
  var priceHelpBtn = null;

  function closePriceHelp() {
    if (priceHelpPop) {
      priceHelpPop.remove();
      priceHelpPop = null;
    }
    if (priceHelpBtn) {
      priceHelpBtn.setAttribute("aria-expanded", "false");
      priceHelpBtn = null;
    }
  }

  function openPriceHelp(btn) {
    if (priceHelpBtn === btn && priceHelpPop) {
      closePriceHelp();
      return;
    }
    closePriceHelp();
    priceHelpBtn = btn;
    btn.setAttribute("aria-expanded", "true");

    var pop = document.createElement("div");
    pop.id = "mlPriceHelpPop";
    pop.className = "ml-price-help-pop";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", "About market prices");
    pop.innerHTML =
      '<p>All prices reflect the Chinese market purchase price, inclusive of taxes, packaging, and handling/service fees. For proxy purchasing or real-time quotes, feel free to reach out via Online Chat or Email.</p>' +
      '<div class="ml-price-help-actions">' +
        '<button type="button" class="ab-crisp-open" data-crisp-msg="Hi, I’d like to ask about current market pricing and proxy purchasing.">Online Chat</button>' +
        '<a href="mailto:support@mylure.top?subject=Market%20price%20inquiry">Email</a>' +
      '</div>';
    document.body.appendChild(pop);
    priceHelpPop = pop;

    var rect = btn.getBoundingClientRect();
    var popW = pop.offsetWidth;
    var popH = pop.offsetHeight;
    var left = rect.left + rect.width / 2 - popW / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - popW - 12));
    var top = rect.bottom + 8;
    if (top + popH > window.innerHeight - 12 && rect.top - popH - 8 > 12) {
      top = rect.top - popH - 8;
    }
    pop.style.left = left + "px";
    pop.style.top = top + "px";
  }

  document.addEventListener("click", function (event) {
    var helpBtn = event.target.closest ? event.target.closest("[data-price-help]") : null;
    if (helpBtn) {
      event.preventDefault();
      event.stopPropagation();
      openPriceHelp(helpBtn);
      return;
    }
    if (priceHelpPop && event.target.closest && event.target.closest("#mlPriceHelpPop")) {
      if (event.target.closest("a, button")) closePriceHelp();
      return;
    }
    if (priceHelpPop) closePriceHelp();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && priceHelpPop) closePriceHelp();
  });
  window.addEventListener("resize", closePriceHelp);
  window.addEventListener("scroll", closePriceHelp, true);

  /* ---------- quick view ---------- */

  var modal = document.getElementById("productModal");
  if (modal) {
    var el = {
      image: document.getElementById("pmImage"),
      category: document.getElementById("pmCategory"),
      title: document.getElementById("pmTitle"),
      desc: document.getElementById("pmDesc"),
      facts: document.getElementById("pmFacts"),
      price: document.getElementById("pmPrice"),
      priceSuffix: document.getElementById("pmPriceSuffix"),
      priceLabel: document.getElementById("pmPriceLabel"),
      priceHelp: document.getElementById("pmPriceHelp"),
      emailNote: document.getElementById("pmEmailNote"),
      emailLink: document.getElementById("pmEmailLink"),
      cart: document.getElementById("pmCart"),
      prev: document.getElementById("pmPrev"),
      next: document.getElementById("pmNext"),
      counter: document.getElementById("pmCounter")
    };
    var gallery = { images: [], index: 0 };

    function renderImage() {
      if (!gallery.images.length) return;
      el.image.src = gallery.images[gallery.index];
      var multi = gallery.images.length > 1;
      if (el.prev) el.prev.classList.toggle("is-on", multi);
      if (el.next) el.next.classList.toggle("is-on", multi);
      if (el.counter) {
        el.counter.hidden = !multi;
        if (multi) el.counter.textContent = (gallery.index + 1) + " / " + gallery.images.length;
      }
    }

    function stepImage(delta) {
      if (gallery.images.length < 2) return;
      gallery.index = (gallery.index + delta + gallery.images.length) % gallery.images.length;
      renderImage();
    }

    function startGallery(item) {
      gallery.images = item.images && item.images.length ? item.images.slice() : [item.image];
      var card = document.querySelector('[data-product-id="' + item.id + '"]');
      var shown = card ? card.querySelector("img") : null;
      var idx = shown ? gallery.images.indexOf(shown.getAttribute("src")) : -1;
      if (typeof item.galleryStartIndex === "number" && gallery.images[item.galleryStartIndex]) {
        idx = item.galleryStartIndex;
      } else if (idx === -1) {
        idx = gallery.images.length > 1 ? Math.floor(Math.random() * gallery.images.length) : 0;
      }
      gallery.index = idx;
      renderImage();
    }

    function renderFacts(rows) {
      el.facts.innerHTML = "";
      rows.forEach(function (row) {
        var li = document.createElement("li");
        var label = document.createElement("span");
        label.className = "font-semibold text-zinc-900";
        label.textContent = row[0] + ": ";
        li.appendChild(label);
        li.appendChild(document.createTextNode(row[1]));
        el.facts.appendChild(li);
      });
      el.facts.classList.toggle("hidden", !rows.length);
    }

    function openProduct(id) {
      var item = byId.get(id);
      if (!item) return;
      var displayTitle = item.title || item.name;
      startGallery(item);
      el.image.alt = item.alt || displayTitle;
      el.category.textContent = item.categoryLabel || (item.category === "pre-owned" ? "Pre-owned" : "");
      el.title.textContent = displayTitle;

      var custom = item.category === "recolor";
      var preowned = item.category === "pre-owned";
      el.desc.textContent = item.desc || (custom
        ? "Built to order with a custom finish. Reach out via Live Chat to confirm availability, left/right hand specs, build scope, and a full quote."
        : preowned
        ? "Pre-owned item. Ask in the online chat for condition details, availability and shipping."
        : "Ask in the online chat for availability, available options and the final total.");
      var priceBlock = document.getElementById("pmPriceBlock");
      if (priceBlock) priceBlock.classList.toggle("hidden", custom);
      if (custom) {
        el.price.textContent = "";
        el.priceSuffix.textContent = "";
        el.priceSuffix.classList.add("hidden");
        el.priceLabel.textContent = "";
        if (el.priceHelp) el.priceHelp.classList.add("hidden");
      } else if (preowned) {
        el.price.textContent = item.price || "";
        el.priceSuffix.textContent = "";
        el.priceSuffix.classList.add("hidden");
        el.priceLabel.textContent = "Price";
        if (el.priceHelp) el.priceHelp.classList.add("hidden");
      } else {
        el.price.textContent = item.price;
        el.priceSuffix.textContent = "";
        el.priceSuffix.classList.add("hidden");
        el.priceLabel.textContent = "Market Price";
        if (el.priceHelp) el.priceHelp.classList.remove("hidden");
      }
      var facts = [];
      if (custom) {
        facts.push(["Specs & Options", item.specs || "Left / Right hand · Custom finish & tuning"]);
        if (item.serviceType) facts.push(["Service Type", item.serviceType]);
        if (item.leadTime) facts.push(["Lead Time", item.leadTime]);
        if (item.usageNote) facts.push(["Usage Note", item.usageNote]);
      }
      if (preowned) {
        if (item.condition) facts.push(["Condition", item.condition]);
        if (item.specs) facts.push(["Specs", item.specs]);
        if (item.weight) facts.push(["Weight", item.weight]);
        if (item.boxNote) facts.push(["Box / Notes", item.boxNote]);
        if (Array.isArray(item.facts)) {
          item.facts.forEach(function (row) {
            if (Array.isArray(row) && row.length >= 2) facts.push([row[0], row[1]]);
          });
        }
      }
      renderFacts(facts);
      if (el.emailLink) {
        el.emailLink.href =
          "mailto:support@mylure.top?subject=" +
          encodeURIComponent("Quote Request - " + displayTitle);
      }

      el.cart.classList.remove("mg-cart-add", "mg-cart-add--done", "ab-crisp-open");
      el.cart.removeAttribute("data-crisp-msg");
      el.cart.removeAttribute("data-name");
      el.cart.removeAttribute("data-price");
      el.cart.removeAttribute("data-inquiry-type");
      el.cart.disabled = false;
      el.cart.setAttribute("data-item-name", displayTitle);
      var actionLabel;
      if (custom) {
        el.cart.setAttribute("data-inquiry", "recolor");
        el.cart.setAttribute("data-inquiry-type", "Recolor / custom build");
        el.cart.removeAttribute("data-brand");
        el.cart.removeAttribute("data-type");
        el.cart.removeAttribute("data-ref-price");
        el.cart.removeAttribute("data-source-url");
        actionLabel = item.actionLabel || "Get a Quote";
      } else if (preowned) {
        if (item.sold) {
          el.cart.disabled = true;
          el.cart.removeAttribute("data-inquiry");
          el.cart.removeAttribute("data-brand");
          el.cart.removeAttribute("data-type");
          el.cart.removeAttribute("data-ref-price");
          el.cart.removeAttribute("data-source-url");
          actionLabel = "Sold";
        } else {
          el.cart.setAttribute("data-inquiry", "gear");
          el.cart.setAttribute("data-inquiry-type", "Pre-owned purchase");
          el.cart.setAttribute("data-brand", item.brand || "");
          el.cart.setAttribute("data-type", item.categoryLabel || "Pre-owned");
          el.cart.setAttribute("data-ref-price", item.price || "");
          el.cart.removeAttribute("data-source-url");
          actionLabel = item.actionLabel || "I Want to Buy";
        }
      } else {
        el.cart.setAttribute("data-inquiry", "gear");
        el.cart.setAttribute("data-brand", item.brand || "");
        el.cart.setAttribute(
          "data-type",
          item.tags && item.tags.length ? item.tags.join(" / ") : item.categoryLabel || ""
        );
        el.cart.setAttribute("data-ref-price", item.priceEstimate || item.price || "");
        el.cart.removeAttribute("data-source-url");
        actionLabel = item.actionLabel || "I Want to Buy";
      }
      el.cart.innerHTML = '<span>' + actionLabel + '</span><span aria-hidden="true">&rarr;</span>';
      closePriceHelp();
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      document.body.style.overflow = "hidden";
      try {
        window.history.replaceState({}, document.title, window.location.pathname + "?item=" + encodeURIComponent(id));
      } catch (e) {}
    }

    function closeProduct() {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
      document.body.style.overflow = "";
      if (window.location.search.indexOf("item=") !== -1) {
        try {
          window.history.replaceState({}, document.title, window.location.pathname);
        } catch (e) {}
      }
    }

    document.addEventListener("click", function (event) {
      var opener = event.target.closest ? event.target.closest("[data-open-product]") : null;
      if (opener) {
        openProduct(opener.getAttribute("data-open-product"));
        return;
      }
      if (event.target.closest && event.target.closest("#pmClose")) closeProduct();
    });

    if (el.prev) el.prev.addEventListener("click", function () { stepImage(-1); });
    if (el.next) el.next.addEventListener("click", function () { stepImage(1); });
    el.image.addEventListener("click", function () { stepImage(1); });

    document.addEventListener("keydown", function (event) {
      var opener = event.target.closest ? event.target.closest("[data-open-product][role='button']") : null;
      if (opener && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        openProduct(opener.getAttribute("data-open-product"));
        return;
      }
      if (!modal.classList.contains("hidden")) {
        if (event.key === "ArrowRight") { stepImage(1); return; }
        if (event.key === "ArrowLeft") { stepImage(-1); return; }
      }
      if (event.key === "Escape" && !modal.classList.contains("hidden")) closeProduct();
    });

    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeProduct();
    });

    var initial = new URLSearchParams(window.location.search).get("item");
    if (initial && byId.has(initial)) openProduct(initial);
  }
  /* ---------- recolor image lightbox ---------- */

  var lightbox = document.getElementById("mlLightbox");
  if (lightbox) {
    var lbImage = document.getElementById("mlLightboxImage");
    var lbCaption = document.getElementById("mlLightboxCaption");
    var lbCounter = document.getElementById("mlLightboxCounter");
    var lbPrev = document.getElementById("mlLightboxPrev");
    var lbNext = document.getElementById("mlLightboxNext");
    var lbClose = document.getElementById("mlLightboxClose");
    var lbState = { images: [], index: 0, title: "" };
    var lbTouchX = null;

    function renderLightbox() {
      if (!lbState.images.length) return;
      lbImage.src = lbState.images[lbState.index];
      lbImage.alt = lbState.title || "";
      var multi = lbState.images.length > 1;
      lbPrev.hidden = !multi;
      lbNext.hidden = !multi;
      lbCounter.hidden = !multi;
      if (multi) lbCounter.textContent = lbState.index + 1 + " / " + lbState.images.length;
    }

    function stepLightbox(delta) {
      if (lbState.images.length < 2) return;
      lbState.index = (lbState.index + delta + lbState.images.length) % lbState.images.length;
      renderLightbox();
    }

    function openLightbox(id, shownSrc) {
      var item = byId.get(id);
      if (!item) return;
      lbState.images = item.images && item.images.length ? item.images.slice() : [item.image];
      var idx = shownSrc ? lbState.images.indexOf(shownSrc) : -1;
      lbState.index = idx === -1 ? 0 : idx;
      lbState.title = item.name || item.title || "";
      if (lbCaption) lbCaption.textContent = lbState.title;
      renderLightbox();
      lightbox.hidden = false;
      document.body.classList.add("ml-lightbox-open");
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.classList.remove("ml-lightbox-open");
    }

    document.addEventListener("click", function (event) {
      if (!event.target.closest) return;
      if (event.target.closest("[data-inquiry]")) return;
      var preownedCard = event.target.closest(".masonry-item.ml-preowned-card");
      if (preownedCard && !event.target.closest("button, a, .ml-price-help")) {
        var preownedImg = preownedCard.querySelector("img");
        openLightbox(
          preownedCard.getAttribute("data-product-id"),
          preownedImg ? preownedImg.getAttribute("src") : null
        );
        return;
      }
      var trigger = event.target.closest("[data-lightbox-product]");
      if (trigger) {
        var card = trigger.closest(".masonry-item");
        var img = card ? card.querySelector("img") : null;
        openLightbox(trigger.getAttribute("data-lightbox-product"), img ? img.getAttribute("src") : null);
        return;
      }
      var cardEl = event.target.closest('.masonry-item[data-category="recolor"]');
      if (cardEl && !event.target.closest("button, a, .ml-price-help")) {
        var cardImg = cardEl.querySelector("img");
        openLightbox(cardEl.getAttribute("data-product-id"), cardImg ? cardImg.getAttribute("src") : null);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) {
        if (event.key !== "Enter" && event.key !== " ") return;
        if (!event.target.closest) return;
        var trigger = event.target.closest("[data-lightbox-product]");
        if (!trigger) return;
        event.preventDefault();
        var card = trigger.closest(".masonry-item");
        var img = card ? card.querySelector("img") : null;
        openLightbox(trigger.getAttribute("data-lightbox-product"), img ? img.getAttribute("src") : null);
        return;
      }
      if (event.key === "Escape") closeLightbox();
      else if (event.key === "ArrowRight") stepLightbox(1);
      else if (event.key === "ArrowLeft") stepLightbox(-1);
    });

    lbPrev.addEventListener("click", function () { stepLightbox(-1); });
    lbNext.addEventListener("click", function () { stepLightbox(1); });
    lbClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener("touchstart", function (event) {
      if (event.touches.length === 1) lbTouchX = event.touches[0].clientX;
    }, { passive: true });
    lightbox.addEventListener("touchend", function (event) {
      if (lbTouchX === null) return;
      var dx = event.changedTouches[0].clientX - lbTouchX;
      lbTouchX = null;
      if (Math.abs(dx) > 40) stepLightbox(dx < 0 ? 1 : -1);
    }, { passive: true });
  }
})();
