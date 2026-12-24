/* تيله — سكربت الصفحة الرئيسية: الحركة والإضافة للسلة.
   يشتغل فقط إذا كانت مكتبات الحركة محمّلة، وإلا تبقى الصفحة تعمل بدون حركة. */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasMotion = !reduce && window.gsap;
  /* ===== إضافة الحجم للسلة: حبة وحدة، والكمية يعدلها العميل من السلة ===== */
  function flash(btn, text, done) {
    var original = btn.getAttribute("data-label-original") || btn.textContent;
    btn.setAttribute("data-label-original", original);
    btn.textContent = text;
    btn.classList.toggle("is-done", !!done);
    window.clearTimeout(btn._tileTimer);
    btn._tileTimer = window.setTimeout(function () {
      btn.textContent = original;
      btn.classList.remove("is-done");
    }, 2200);
  }

  function triggerAdd(btn) {
    var variant = btn.getAttribute("data-variant") || "";
    var url = btn.getAttribute("data-url") || "";
    if (!variant || typeof window.tileAddToCart !== "function") {
      if (url) {
        window.location.href = url;
        return;
      }
      flash(btn, "غير مربوط بزد بعد", false);
      return;
    }
    flash(btn, "جاري الإضافة...", false);
    var result = window.tileAddToCart(variant, 1, url, btn);
    if (result && typeof result.then === "function") {
      result.then(function () { flash(btn, "تمت الإضافة ✓", true); }, function () { flash(btn, "جرّب مرة ثانية", false); });
    } else {
      flash(btn, "تمت الإضافة ✓", true);
    }
  }

  document.querySelectorAll("[data-size-card]").forEach(function (card) {
    var btn = card.querySelector("[data-add-size]");
    if (!btn) return;
    card.addEventListener("click", function () {
      triggerAdd(btn);
    });
  });

  /* ===== آراء العملاء: اللايكات وزر المزيد ===== */
  var reviewsRoot = document.querySelector("[data-reviews]");
  if (reviewsRoot) {
    var moreBtn = reviewsRoot.querySelector("[data-reviews-more]");
    if (moreBtn) {
      moreBtn.addEventListener("click", function () {
        var open = reviewsRoot.classList.toggle("is-expanded");
        moreBtn.textContent = open ? "أقل" : "المزيد";
      });
    }
    reviewsRoot.querySelectorAll("[data-like-btn]").forEach(function (btn) {
      var id = btn.getAttribute("data-review-id");
      var base = parseInt(btn.getAttribute("data-base-likes") || "0", 10) || 0;
      var countEl = btn.querySelector("[data-like-count]");
      var key = "tile_like_" + id;
      var liked = false;
      try { liked = window.localStorage.getItem(key) === "1"; } catch (e) {}
      function sync() {
        btn.classList.toggle("is-liked", liked);
        btn.setAttribute("aria-pressed", liked ? "true" : "false");
        if (countEl) countEl.textContent = String(base + (liked ? 1 : 0));
      }
      sync();
      btn.addEventListener("click", function () {
        liked = !liked;
        try { window.localStorage.setItem(key, liked ? "1" : "0"); } catch (e) {}
        sync();
      });
    });
  }

  /* ===== الحركة ===== */
  if (!hasMotion) return;
  var gsap = window.gsap;
  var hasST = !!window.ScrollTrigger;
  if (hasST) gsap.registerPlugin(window.ScrollTrigger);
  if (window.SplitText && hasST) gsap.registerPlugin(window.SplitText);

  /* تمرير ناعم */
  var lenis = null;
  if (window.Lenis && hasST) {
    lenis = new window.Lenis({ lerp: 0.09 });
    lenis.on("scroll", window.ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href*="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var href = a.getAttribute("href") || "";
        var hashIdx = href.indexOf("#");
        if (hashIdx === -1) return;
        var hash = href.slice(hashIdx);
        if (hash.length < 2 || hash === "#cart") return;
        var target = document.querySelector(hash);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -80 });
        }
      });
    });
  }

  /* دخول الواجهة */
  var heroVisual = document.querySelector("[data-hero-visual]");
  var badge = document.querySelector(".t-hero__badge");
  var bottle = document.querySelector(".t-hero__bottle");
  if (heroVisual) gsap.from(heroVisual, { scale: 0.75, rotate: -20, opacity: 0, duration: 1.3, ease: "expo.out", delay: 0.15 });
  if (badge) gsap.from(badge, { scale: 0, rotate: -40, duration: 0.9, ease: "back.out(2.5)", delay: 0.9 });
  if (bottle) gsap.from(bottle, { y: 110, opacity: 0, duration: 1.1, ease: "power4.out", delay: 0.6 });

  /* تقسيم العناوين كلمة كلمة (SplitText يحافظ على اتصال الحروف العربية) */
  function splitHeadings() {
    if (!window.SplitText) return;
    document.querySelectorAll("[data-split]").forEach(function (el) {
      /* SplitText يخفي النص من قارئات الشاشة، فنحفظه في aria-label */
      el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
      var split = window.SplitText.create(el, { type: "words,lines", linesClass: "t-split-line", mask: "lines" });
      var trigger = el.closest(".t-hero") ? null : { trigger: el, start: "top 85%" };
      gsap.from(split.words, {
        yPercent: 110,
        opacity: 0,
        duration: 0.9,
        ease: "power4.out",
        stagger: 0.06,
        delay: el.closest(".t-hero") ? 0.2 : 0,
        scrollTrigger: trigger
      });
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(splitHeadings);
  else splitHeadings();

  /* ظهور العناصر عند التمرير */
  document.querySelectorAll("[data-reveal]").forEach(function (el) {
    gsap.from(el, {
      y: 36,
      opacity: 0,
      duration: 0.9,
      ease: "power3.out",
      scrollTrigger: hasST ? { trigger: el, start: "top 90%" } : undefined
    });
  });

  /* بطاقات الأحجام */
  var sizeCards = document.querySelector(".t-sizes__cards");
  if (sizeCards && hasST) {
    gsap.from("[data-size-card]", {
      y: 70,
      opacity: 0,
      duration: 1,
      ease: "power4.out",
      stagger: 0.15,
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: sizeCards, start: "top 85%" }
    });
  }

  /* حركة الكفر مع التمرير */
  if (heroVisual && hasST) {
    gsap.to(heroVisual, {
      yPercent: 14,
      ease: "none",
      scrollTrigger: { trigger: ".t-hero", start: "top top", end: "bottom top", scrub: true }
    });
  }

  /* مقارنة قبل وبعد: تتحرك لحالها أول ما توصل، عشان العميل يفهم إنه يقدر يسحبها */
  var slider = document.querySelector("[data-compare]");
  if (slider && hasST) {
    window.ScrollTrigger.create({
      trigger: slider,
      start: "top 70%",
      once: true,
      onEnter: function () {
        var o = { v: 50 };
        var set = function () { slider.value = o.v; };
        gsap.timeline()
          .to(o, { v: 82, duration: 0.9, ease: "power2.inOut", onUpdate: set })
          .to(o, { v: 18, duration: 1.1, ease: "power2.inOut", onUpdate: set })
          .to(o, { v: 50, duration: 0.8, ease: "power2.out", onUpdate: set });
      }
    });
  }

  /* الخطوات: مثبتة وتمر أفقياً على الديسكتوب، عمودية على الجوال */
  var track = document.querySelector("[data-steps-track]");
  if (track && hasST && window.ScrollTrigger.matchMedia) {
    window.ScrollTrigger.matchMedia({
      "(min-width: 760px)": function () {
        gsap.to(track, {
          x: function () { return -Math.max(0, track.scrollWidth - window.innerWidth + 80); },
          ease: "none",
          scrollTrigger: {
            trigger: "[data-steps]",
            start: "top top",
            end: function () { return "+=" + track.scrollWidth; },
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true
          }
        });
      },
      "(max-width: 759px)": function () {
        gsap.from(track.children, {
          x: 24,
          opacity: 0,
          duration: 0.6,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: track, start: "top 85%" }
        });
      }
    });
  }

  /* أزرار تنجذب للمؤشر على الديسكتوب */
  if (window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll("[data-magnetic]").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        gsap.to(btn, {
          x: (e.clientX - r.left - r.width / 2) * 0.25,
          y: (e.clientY - r.top - r.height / 2) * 0.35,
          duration: 0.4,
          ease: "power3.out"
        });
      });
      btn.addEventListener("pointerleave", function () {
        gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.35)" });
      });
    });
  }

  /* دوران الشعار مثل الكفر عند الضغط أو اللمس */
  var logoLink = document.querySelector(".site-header__logo a");
  var logoMark = document.querySelector(".site-header__mark");
  if (logoLink && logoMark) {
    logoLink.addEventListener("click", function (e) {
      e.preventDefault();
      logoMark.classList.remove("is-spinning");
      void logoMark.offsetWidth;
      logoMark.classList.add("is-spinning");
      setTimeout(function () { window.location.reload(); }, 350);
    });
    logoMark.addEventListener("animationend", function () {
      logoMark.classList.remove("is-spinning");
    });
  }
})();
