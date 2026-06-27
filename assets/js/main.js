/* ============================================================
   EMR Concrete LLC  |  Site scripts
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");
  var backdrop = document.querySelector(".nav-backdrop");
  var body = document.body;

  function closeNav() {
    if (!nav) return;
    nav.classList.remove("open");
    if (toggle) toggle.classList.remove("open");
    if (backdrop) backdrop.classList.remove("open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    body.style.removeProperty("overflow");
  }

  function openNav() {
    if (!nav) return;
    nav.classList.add("open");
    if (toggle) toggle.classList.add("open");
    if (backdrop) backdrop.classList.add("open");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
    body.style.overflow = "hidden";
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      if (nav.classList.contains("open")) closeNav();
      else openNav();
    });
  }
  if (backdrop) backdrop.addEventListener("click", closeNav);
  if (nav) {
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeNav();
  });

  /* ---------- Header shadow on scroll ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 20) header.classList.add("scrolled");
      else header.classList.remove("scrolled");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Scroll reveal ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Current year in footer ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Gallery filtering ---------- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var galleryItems = document.querySelectorAll(".gallery-item");
  if (filterBtns.length && galleryItems.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-filter");
        filterBtns.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        galleryItems.forEach(function (item) {
          var cat = item.getAttribute("data-category") || "";
          var show = filter === "all" || cat.indexOf(filter) !== -1;
          item.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  /* ---------- Lightbox ---------- */
  var lightbox = document.querySelector(".lightbox");
  if (lightbox && galleryItems.length) {
    var lbImg = lightbox.querySelector("img");
    var visibleList = [];
    var currentIndex = 0;

    function buildVisible() {
      visibleList = Array.prototype.filter.call(galleryItems, function (it) {
        return !it.classList.contains("is-hidden");
      });
    }

    function showAt(index) {
      buildVisible();
      if (!visibleList.length) return;
      if (index < 0) index = visibleList.length - 1;
      if (index >= visibleList.length) index = 0;
      currentIndex = index;
      var img = visibleList[index].querySelector("img");
      if (img) {
        lbImg.src = img.getAttribute("data-full") || img.src;
        lbImg.alt = img.alt;
      }
    }

    galleryItems.forEach(function (item) {
      item.addEventListener("click", function () {
        buildVisible();
        var idx = visibleList.indexOf(item);
        if (idx === -1) idx = 0;
        showAt(idx);
        lightbox.classList.add("open");
        body.style.overflow = "hidden";
      });
    });

    function closeLb() {
      lightbox.classList.remove("open");
      body.style.removeProperty("overflow");
    }

    lightbox.querySelector(".lb-close").addEventListener("click", closeLb);
    lightbox.querySelector(".lb-next").addEventListener("click", function () { showAt(currentIndex + 1); });
    lightbox.querySelector(".lb-prev").addEventListener("click", function () { showAt(currentIndex - 1); });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLb();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowRight") showAt(currentIndex + 1);
      if (e.key === "ArrowLeft") showAt(currentIndex - 1);
    });
  }

  /* ---------- Contact form ----------
     The business uses phone and text only, so on submit we build a text
     message addressed to their number with the visitor's details filled in. */
  var form = document.querySelector(".contact-form form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var name = (form.querySelector("#name") || {}).value || "";
      var phone = (form.querySelector("#phone") || {}).value || "";
      var service = (form.querySelector("#service") || {}).value || "";
      var message = (form.querySelector("#message") || {}).value || "";

      // Require the basics before sending
      if (!name.trim() || !phone.trim()) {
        var firstEmpty = !name.trim() ? form.querySelector("#name") : form.querySelector("#phone");
        if (firstEmpty) firstEmpty.focus();
        return;
      }

      var lines = [
        "New estimate request from the EMR Concrete website:",
        "Name: " + name,
        "Phone: " + phone
      ];
      if (service) lines.push("Project: " + service);
      if (message) lines.push("Details: " + message);
      var bodyText = lines.join("\n");

      var number = form.getAttribute("data-sms") || "+14144583203";
      // ?body= works broadly; encode the text for the URL
      var smsHref = "sms:" + number + "?body=" + encodeURIComponent(bodyText);

      var success = document.querySelector(".form-success");
      if (success) {
        success.classList.add("show");
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      // Open the messaging app (works on phones; harmless on desktops without one)
      window.location.href = smsHref;
      form.reset();
    });
  }
})();
