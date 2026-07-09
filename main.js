// Progressive enhancement only — the page is fully usable with this file absent.
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- Scroll reveals (skipped entirely under reduced motion) ---
  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealTargets = document.querySelectorAll(
      ".story-body p, .credentials li, .card, .contact-lede, .contact-links"
    );
    revealTargets.forEach(function (el) {
      el.classList.add("reveal");
    });

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealTargets.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  // --- Nav active state: aria-current on the in-viewport section's anchor ---
  var navLinks = document.querySelectorAll(".nav-links a[href^='#']");
  var sections = [];
  navLinks.forEach(function (link) {
    var target = document.querySelector(link.getAttribute("href"));
    if (target) sections.push({ link: link, target: target });
  });

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var match = sections.find(function (s) {
            return s.target === entry.target;
          });
          if (!match) return;
          if (entry.isIntersecting) {
            navLinks.forEach(function (l) {
              l.removeAttribute("aria-current");
            });
            match.link.setAttribute("aria-current", "true");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (s) {
      navObserver.observe(s.target);
    });
  }

  // --- Journey line: draw the route once it scrolls into view ---
  var journey = document.querySelector(".journey");
  if (journey && !reduceMotion && "IntersectionObserver" in window) {
    journey.classList.add("journey-anim");
    var journeyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            journey.classList.add("drawn");
            journeyObserver.disconnect();
          }
        });
      },
      { threshold: 0.4 }
    );
    journeyObserver.observe(journey);
  }

  // --- Stats strip: count numbers up when they enter the viewport ---
  var statValues = document.querySelectorAll(".stat-value[data-count-to]");
  if (statValues.length && "IntersectionObserver" in window) {
    var formatStat = function (value, el) {
      var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      return (
        (el.getAttribute("data-prefix") || "") +
        value.toFixed(decimals) +
        (el.getAttribute("data-suffix") || "")
      );
    };
    var statObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          statObserver.unobserve(el);
          var target = parseFloat(el.getAttribute("data-count-to"));
          if (reduceMotion) {
            el.textContent = formatStat(target, el);
            return;
          }
          var start = null;
          var duration = 1300;
          var step = function (timestamp) {
            if (start === null) start = timestamp;
            var progress = Math.min((timestamp - start) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = formatStat(target * eased, el);
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.6 }
    );
    statValues.forEach(function (el) {
      statObserver.observe(el);
    });
  }

  // --- Click-to-play video facades: swap the poster for a YouTube iframe ---
  document.querySelectorAll(".video-embed[data-video-id]").forEach(function (el) {
    el.addEventListener("click", function (event) {
      event.preventDefault();
      var id = el.getAttribute("data-video-id");
      var iframe = document.createElement("iframe");
      iframe.src =
        "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
      iframe.title = el.getAttribute("aria-label") || "Video";
      iframe.setAttribute(
        "allow",
        "autoplay; encrypted-media; picture-in-picture"
      );
      iframe.setAttribute("allowfullscreen", "");
      el.innerHTML = "";
      el.appendChild(iframe);
      el.removeAttribute("href");
    });
  });

  // --- Hero entrance: Motion spring stagger (visible-by-default without it) ---
  if (window.Motion && !reduceMotion) {
    var heroSeq = [".hero-eyebrow", ".hero h1", ".hero-lede", ".hero .cta-row"];
    heroSeq.forEach(function (sel, i) {
      var el = document.querySelector(sel);
      if (!el) return;
      window.Motion.animate(
        el,
        { opacity: [0, 1], transform: ["translateY(28px)", "translateY(0px)"] },
        { duration: 0.9, delay: 0.1 + i * 0.13, easing: [0.22, 1, 0.36, 1] }
      );
    });
  }

  // --- Scroll progress hairline (JS-created so no-JS pages never see it) ---
  var progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);
  var updateProgress = function () {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform =
      "scaleX(" + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ")";
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // --- Generative hero background: slow-drifting contour lines ---
  var heroCanvas = document.querySelector(".hero-canvas");
  if (heroCanvas && heroCanvas.getContext) {
    var ctx = heroCanvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0;
    var H = 0;
    var t = 0;
    var rafId = null;

    var sizeCanvas = function () {
      W = heroCanvas.offsetWidth;
      H = heroCanvas.offsetHeight;
      heroCanvas.width = W * dpr;
      heroCanvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Pointer influence: contours swell gently under the cursor
    var px = -9999;
    var pxTarget = -9999;
    var pStrength = 0;
    var pStrengthTarget = 0;
    heroCanvas.parentElement.addEventListener("pointermove", function (e) {
      var rect = heroCanvas.getBoundingClientRect();
      pxTarget = e.clientX - rect.left;
      pStrengthTarget = 1;
    });
    heroCanvas.parentElement.addEventListener("pointerleave", function () {
      pStrengthTarget = 0;
    });

    var drawFrame = function () {
      ctx.clearRect(0, 0, W, H);
      px += (pxTarget - px) * 0.08;
      pStrength += (pStrengthTarget - pStrength) * 0.05;
      ctx.lineWidth = 1.5;
      for (var i = 0; i < 7; i++) {
        var base = H * (0.18 + i * 0.12);
        ctx.beginPath();
        ctx.strokeStyle = "rgba(250, 250, 250, " + (0.22 - i * 0.024) + ")";
        for (var x = 0; x <= W; x += 7) {
          var d = (x - px) / 260;
          var swell = Math.exp(-d * d) * 34 * pStrength;
          var y =
            base +
            Math.sin(x * 0.006 + t * 0.35 + i * 1.7) * 14 +
            Math.sin(x * 0.0017 + t * 0.18 + i * 0.9) * 26 -
            swell;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    var tick = function () {
      t += 0.016;
      drawFrame();
      rafId = requestAnimationFrame(tick);
    };

    sizeCanvas();
    window.addEventListener("resize", function () {
      sizeCanvas();
      if (reduceMotion) drawFrame();
    });

    if (reduceMotion) {
      // One static frame — texture without motion
      drawFrame();
    } else {
      rafId = requestAnimationFrame(tick);
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
          if (rafId) cancelAnimationFrame(rafId);
          rafId = null;
        } else if (!rafId) {
          rafId = requestAnimationFrame(tick);
        }
      });
    }
  }

  // --- Footer year ---
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
