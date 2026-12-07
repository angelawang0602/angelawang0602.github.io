/* ==========================================================================
   main.js — renders content.js into the page and wires up interactions.
   You shouldn't need to edit this file; edit content.js instead.
   ========================================================================== */
(function () {
  "use strict";

  var C = window.SITE_CONTENT;
  if (!C) {
    document.getElementById("main").insertAdjacentHTML(
      "afterbegin",
      '<p class="noscript">Could not load content.js — check that the file exists and has no typos (a missing comma or quote is the usual culprit).</p>'
    );
    return;
  }

  /* ---------- Tiny DOM helper (always uses textContent, so content is safe) ---------- */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var val = attrs[key];
        if (val == null || val === false) return;
        if (key === "class") node.className = val;
        else if (key === "text") node.textContent = val;
        else if (key === "style") node.style.cssText = val;
        else node.setAttribute(key, val);
      });
    }
    (children || []).forEach(function (child) {
      if (!child) return; // skips null, false, 0 and "" from conditional children
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  function has(str) { return typeof str === "string" && str.trim() !== ""; }
  function list(arr) { return Array.isArray(arr) ? arr : []; }
  function isExternal(url) { return /^https?:\/\//i.test(url); }

  function link(url, label, cls) {
    var attrs = { href: url, class: cls };
    if (isExternal(url)) { attrs.target = "_blank"; attrs.rel = "noopener noreferrer"; }
    var a = el("a", attrs, [label]);
    if (isExternal(url)) a.appendChild(el("span", { class: "visually-hidden", text: " (opens in a new tab)" }));
    return a;
  }

  function arrow(char) { return el("span", { class: "arrow", "aria-hidden": "true", text: char || "→" }); }

  function heading(id, text) {
    return el("h2", { class: "section__heading reveal", id: id + "-heading", text: text });
  }

  function placeholder(label, ariaLabel) {
    return el("div", { class: "placeholder", role: "img", "aria-label": ariaLabel || label }, [label]);
  }

  function mount(sectionId, nodes) {
    var section = document.getElementById(sectionId);
    if (!section) return;
    var target = section.querySelector(".container") || section;
    nodes.forEach(function (n) { if (n) target.appendChild(n); });
  }

  /* ---------- Meta ---------- */
  var site = C.site || {};
  if (has(site.title)) document.title = site.title;
  if (has(site.description)) {
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", site.description);
  }
  var logo = document.querySelector('[data-content="logo"]');
  logo.textContent = site.logoText || site.name || "";
  logo.setAttribute("aria-label", (site.name || "Home") + " — back to top");

  /* ---------- Nav ---------- */
  var navList = document.getElementById("nav-links");
  list(C.nav).forEach(function (item) {
    if (!item.href && !document.getElementById(item.target)) return;
    navList.appendChild(el("li", null, [item.href
      ? el("a", { href: item.href, target: "_blank", rel: "noopener", text: item.label })
      : el("a", { href: "#" + item.target, text: item.label })]));
  });

  /* ---------- Hero ---------- */
  var hero = C.hero || {};
  var heroInner = document.querySelector(".hero__inner");
  var ctas = el("div", { class: "hero__ctas reveal", style: "--delay:300ms" });
  if (hero.primaryCta && has(hero.primaryCta.label)) {
    ctas.appendChild(el("a", { class: "btn btn--primary", href: hero.primaryCta.href || "#projects" }, [hero.primaryCta.label, arrow()]));
  }
  if (hero.secondaryCta && has(hero.secondaryCta.label)) {
    var sec = { class: "btn btn--ghost", href: hero.secondaryCta.href || "#contact" };
    if (hero.secondaryCta.newTab) { sec.target = "_blank"; sec.rel = "noopener"; }
    ctas.appendChild(el("a", sec, [hero.secondaryCta.label]));
  }
  [
    has(hero.eyebrow) && el("p", { class: "hero__eyebrow reveal", text: hero.eyebrow }),
    el("h1", { class: "hero__name reveal", id: "hero-name", style: "--delay:100ms", text: hero.name || site.name || "" }),
    has(hero.tagline) && el("p", { class: "hero__tagline reveal", style: "--delay:200ms", text: hero.tagline }),
    ctas,
  ].forEach(function (n) { if (n) heroInner.appendChild(n); });

  /* ---------- About ---------- */
  var about = C.about || {};
  var aboutText = el("div", { class: "about__text reveal" },
    list(about.paragraphs).map(function (p) { return el("p", { text: p }); }));

  var side = el("div", { class: "about__side reveal", style: "--delay:150ms" });
  if (about.photo !== undefined) {
    side.appendChild(el("div", { class: "about__photo" }, [
      has(about.photo)
        ? el("img", { src: about.photo, alt: about.photoAlt || "", loading: "lazy" })
        : placeholder("Your photo here", "Photo placeholder"),
    ]));
  }
  if (list(about.facts).length) {
    side.appendChild(el("dl", { class: "facts" }, about.facts.map(function (f) {
      return el("div", null, [el("dt", { text: f.label }), el("dd", { text: f.value })]);
    })));
  }
  mount("about", [heading("about", about.heading || "About"), el("div", { class: "about" }, [aboutText, side])]);

  /* ---------- Projects ---------- */
  var projects = C.projects || {};
  var labels = projects.linkLabels || { live: "Live site", code: "Source code" };
  var grid = el("ul", { class: "projects-grid", role: "list" });
  list(projects.items).forEach(function (p, i) {
    var links = el("div", { class: "card__links" });
    var l = p.links || {};
    Object.keys(l).forEach(function (key) {
      if (has(l[key])) {
        var a = link(l[key], labels[key] || key);
        a.appendChild(arrow("↗"));
        a.setAttribute("aria-label", (labels[key] || key) + " for " + p.title + (isExternal(l[key]) ? " (opens in a new tab)" : ""));
        links.appendChild(a);
      }
    });

    var card = el("article", { class: "card" }, [
      el("div", { class: "card__media" }, [
        has(p.image)
          ? el("img", { src: p.image, alt: p.imageAlt || p.title || "", loading: "lazy" })
          : placeholder("Image placeholder", "Image placeholder for " + (p.title || "project")),
      ]),
      el("div", { class: "card__body" }, [
        el("h3", { class: "card__title", text: p.title }),
        has(p.description) && el("p", { class: "card__desc", text: p.description }),
        list(p.tags).length && el("ul", { class: "card__tags", "aria-label": "Tags" },
          p.tags.map(function (t) { return el("li", { class: "tag", text: t }); })),
        // Optional in-page button, e.g. "See how it works" → #how-it-works
        p.walkthrough && has(p.walkthrough.label) && document.getElementById(p.walkthrough.target) &&
          el("a", { class: "btn btn--primary btn--sm card__cta", href: "#" + p.walkthrough.target },
            [p.walkthrough.label, arrow("↓")]),
        links.childNodes.length ? links : el("p", { class: "card__links-empty", text: "Links coming soon" }),
      ]),
    ]);
    grid.appendChild(el("li", { class: "reveal", style: "--delay:" + (i % 3) * 100 + "ms" }, [card]));
  });
  mount("projects", [
    heading("projects", projects.heading || "Projects"),
    has(projects.intro) && el("p", { class: "section__intro reveal", text: projects.intro }),
    grid,
  ]);

  /* ---------- Skills ---------- */
  var skills = C.skills || {};
  var skillsGrid = el("div", { class: "skills-grid" }, list(skills.groups).map(function (g, i) {
    return el("div", { class: "skill-group reveal", style: "--delay:" + (i % 3) * 100 + "ms" }, [
      el("h3", { text: g.name }),
      el("ul", null, list(g.items).map(function (s) { return el("li", { class: "tag", text: s }); })),
    ]);
  }));
  mount("skills", [heading("skills", skills.heading || "Skills"), skillsGrid]);

  /* ---------- Experience ---------- */
  var exp = C.experience || {};
  var timeline = el("ol", { class: "timeline" }, list(exp.items).map(function (job) {
    var meta = [job.dates, job.location].filter(has).join(" · ");
    return el("li", { class: "timeline__item reveal" }, [
      has(meta) && el("p", { class: "timeline__meta", text: meta }),
      el("h3", { class: "timeline__role", text: job.role }),
      has(job.org) && el("p", { class: "timeline__org", text: job.org }),
      list(job.points).length && el("ul", { class: "timeline__points" },
        job.points.map(function (pt) { return el("li", { text: pt }); })),
    ]);
  }));
  mount("experience", [heading("experience", exp.heading || "Experience"), timeline]);

  /* ---------- Contact ---------- */
  var contact = C.contact || {};
  var actions = el("div", { class: "contact__actions" });
  if (has(contact.email)) {
    actions.appendChild(el("a", { class: "btn btn--primary", href: "mailto:" + contact.email }, [contact.emailLabel || "Email me", arrow()]));
  }
  list(contact.socials).forEach(function (s) {
    if (!has(s.url)) return;
    var a = link(s.url, s.label, "btn btn--ghost");
    a.appendChild(arrow("↗"));
    actions.appendChild(a);
  });
  mount("contact", [el("div", { class: "contact" }, [
    heading("contact", contact.heading || "Contact"),
    has(contact.text) && el("p", { class: "contact__text reveal", text: contact.text }),
    has(contact.email) && el("a", { class: "contact__email reveal", href: "mailto:" + contact.email, text: contact.email }),
    el("div", { class: "reveal" }, [actions]),
  ])]);

  /* ---------- Footer ---------- */
  var footer = C.footer || {};
  document.querySelector('[data-content="footer"]').textContent =
    "© " + new Date().getFullYear() + " " + (footer.text || site.name || "");

  /* ======================================================================
     Interactions
     ====================================================================== */
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Theme toggle ---------- */
  var toggle = document.querySelector(".theme-toggle");
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  function storedTheme() { try { return localStorage.getItem("theme"); } catch (e) { return null; } }
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    var next = theme === "dark" ? "light" : "dark";
    toggle.setAttribute("aria-label", "Switch to " + next + " mode");
  }
  applyTheme(storedTheme() || (systemDark.matches ? "dark" : "light"));

  toggle.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  // Follow the OS setting live, unless the visitor has picked a theme.
  var onSystemChange = function (e) { if (!storedTheme()) applyTheme(e.matches ? "dark" : "light"); };
  if (systemDark.addEventListener) systemDark.addEventListener("change", onSystemChange);
  else if (systemDark.addListener) systemDark.addListener(onSystemChange);

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector(".nav__menu-btn");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    navList.classList.toggle("is-open", open);
  }
  menuBtn.addEventListener("click", function () {
    setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
  });
  navList.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".nav")) setMenu(false);
  });

  /* ---------- Move focus to the target section after in-page navigation ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href").slice(1);
    var target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
    if (history.pushState) history.pushState(null, "", "#" + id);
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });

  /* ---------- Header border on scroll ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Active nav link ---------- */
  var navLinks = Array.prototype.slice.call(navList.querySelectorAll("a"));
  if ("IntersectionObserver" in window && navLinks.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute("href") === "#" + entry.target.id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    reveals.forEach(function (n) { n.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (n) { io.observe(n); });
  }
})();
