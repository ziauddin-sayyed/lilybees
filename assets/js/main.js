/* ============================================================
   Lilybees — interactions
   ============================================================ */

(function () {
  "use strict";

  var doc = document;
  var body = doc.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  doc.documentElement.classList.add("js");

  /* ---------- Current year ---------- */
  var year = doc.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Sticky header ---------- */
  var header = doc.getElementById("site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 28);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile drawer ---------- */
  var hamburger = doc.getElementById("hamburger");
  var drawer = doc.getElementById("drawer");
  var overlay = doc.getElementById("drawer-overlay");
  var drawerClose = doc.getElementById("drawer-close");
  var drawerLinks = drawer ? drawer.querySelectorAll("a") : [];

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add("is-open");
    overlay.classList.add("is-open");
    drawer.removeAttribute("inert");
    drawer.setAttribute("aria-hidden", "false");
    hamburger.setAttribute("aria-expanded", "true");
    hamburger.setAttribute("aria-label", "Close menu");
    body.classList.add("no-scroll");
    if (drawerClose) drawerClose.focus();
  }

  function closeDrawer(returnFocus) {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    overlay.classList.remove("is-open");
    drawer.setAttribute("inert", "");
    drawer.setAttribute("aria-hidden", "true");
    hamburger.setAttribute("aria-expanded", "false");
    hamburger.setAttribute("aria-label", "Open menu");
    if (!doc.getElementById("lightbox").classList.contains("is-open")) {
      body.classList.remove("no-scroll");
    }
    if (returnFocus) hamburger.focus();
  }

  if (hamburger && drawer && overlay) {
    hamburger.addEventListener("click", function () {
      if (drawer.classList.contains("is-open")) closeDrawer(true);
      else openDrawer();
    });
    overlay.addEventListener("click", function () { closeDrawer(true); });
    if (drawerClose) drawerClose.addEventListener("click", function () { closeDrawer(true); });
    drawerLinks.forEach(function (link) {
      link.addEventListener("click", function () { closeDrawer(false); });
    });
  }

  /* ---------- Collection filters ---------- */
  var filterButtons = Array.prototype.slice.call(doc.querySelectorAll(".filter-btn"));
  var productCards = Array.prototype.slice.call(doc.querySelectorAll(".product-card"));

  function setFilter(filter, shouldScroll) {
    filterButtons.forEach(function (btn) {
      var active = btn.getAttribute("data-filter") === filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    productCards.forEach(function (card) {
      var show = filter === "All" || card.getAttribute("data-category") === filter;
      card.classList.toggle("is-hidden", !show);
      if (show) card.classList.add("is-visible");
    });

    if (shouldScroll) {
      var collection = doc.getElementById("collection");
      if (collection) {
        collection.scrollIntoView({
          behavior: reduceMotion.matches ? "auto" : "smooth",
          block: "start"
        });
      }
    }
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setFilter(btn.getAttribute("data-filter"), false);
    });
  });

  doc.querySelectorAll(".moment").forEach(function (tile) {
    tile.addEventListener("click", function () {
      setFilter(tile.getAttribute("data-filter"), true);
    });
  });

  /* ---------- Lightbox ---------- */
  var lightbox = doc.getElementById("lightbox");
  var lbImg = doc.getElementById("lb-img");
  var lbCat = doc.getElementById("lb-cat");
  var lbName = doc.getElementById("lb-name");
  var lbDesc = doc.getElementById("lb-desc");
  var lbEnquire = doc.getElementById("lb-enquire");
  var lbClose = doc.getElementById("lb-close");
  var lastFocused = null;

  function openLightbox(card) {
    if (!card || !lightbox) return;
    var name = card.getAttribute("data-name") || "";
    var desc = card.getAttribute("data-desc") || "";
    var cat = card.getAttribute("data-category") || "";
    var img = card.getAttribute("data-img") || "";
    var alt = card.getAttribute("data-alt") || name;
    var message = "Hi Lilybees, I'd like to enquire about the " + name + ".";

    lastFocused = doc.activeElement;
    lbImg.src = img;
    lbImg.alt = alt;
    lbCat.textContent = cat;
    lbName.textContent = name;
    lbDesc.textContent = desc;
    lbEnquire.href = "https://wa.me/917045329890?text=" + encodeURIComponent(message);

    lightbox.removeAttribute("inert");
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    body.classList.add("no-scroll");
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("inert", "");
    lightbox.setAttribute("aria-hidden", "true");
    if (!drawer || !drawer.classList.contains("is-open")) {
      body.classList.remove("no-scroll");
    }
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    window.setTimeout(function () {
      if (!lightbox.classList.contains("is-open")) {
        lbImg.src = "";
      }
    }, 320);
  }

  productCards.forEach(function (card) {
    var media = card.querySelector(".product-media");
    if (!media) return;

    media.addEventListener("click", function () { openLightbox(card); });
    media.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(card);
      }
    });
  });

  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
  }
  if (lbClose) lbClose.addEventListener("click", closeLightbox);

  /* ---------- Escape key ---------- */
  doc.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (lightbox && lightbox.classList.contains("is-open")) {
      closeLightbox();
    } else if (drawer && drawer.classList.contains("is-open")) {
      closeDrawer(true);
    }
  });

  /* ---------- Close drawer on desktop resize ---------- */
  var wide = window.matchMedia("(min-width: 961px)");
  function handleWide(event) {
    if (event.matches && drawer && drawer.classList.contains("is-open")) {
      closeDrawer(false);
    }
  }
  if (typeof wide.addEventListener === "function") wide.addEventListener("change", handleWide);
  else if (typeof wide.addListener === "function") wide.addListener(handleWide);

  /* ---------- Scroll reveal ---------- */
  var revealItems = doc.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );

    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

  /* ---------- Smooth in-page scrolling with header offset ---------- */
  doc.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var id = link.getAttribute("href");
      if (!id || id === "#") return;
      var target = doc.querySelector(id);
      if (!target) return;
      event.preventDefault();

      var top = target.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({
        top: top,
        behavior: reduceMotion.matches ? "auto" : "smooth"
      });

      if (history.pushState) {
        try { history.pushState(null, "", id); } catch (error) { /* file:// can block this */ }
      }
    });
  });
})();
