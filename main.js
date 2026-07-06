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

  // --- Footer year ---
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
