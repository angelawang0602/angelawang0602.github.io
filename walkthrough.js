/* ==========================================================================
   walkthrough.js — interactive 3D "How it works" walkthrough for the
   Candy Color Sorter.

   - Text comes from content.js            (window.SITE_CONTENT.howItWorks)
   - Cameras / part groups per step from   models/candy-sorter-groups.js
   - The GLB model (base64) from           models/candy-sorter-model.js
   - three.js is loaded from a CDN with import() (see the importmap in
     index.html). Nothing local is fetched, so file:// works.

   If WebGL, the CDN or the model is unavailable, a photo is shown instead and
   the step list keeps working.
   ========================================================================== */
(function () {
  "use strict";

  var C = window.SITE_CONTENT && window.SITE_CONTENT.howItWorks;
  var section = document.getElementById("how-it-works");
  if (!C || !section) return;

  var DATA = window.CANDY_SORTER_GROUPS || null;
  var L = C.labels || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Look & feel tunables ---------- */
  var LOOK = {
    ghostOpacity: 0.15,  // "ghost" groups (e.g. the outer shell)
    dimOpacity: 0.3,     // everything not mentioned in a step
    glow: 0.35,          // emissive intensity of highlighted groups
  };
  var TWEEN_MS = 1100;          // camera + fade duration between steps
  var AUTO_ROTATE_SPEED = 0.6;  // overview spin (OrbitControls units)
  var CDN_TIMEOUT_MS = 20000;   // give up on the CDN after this long

  /* ---------- Small DOM helper (textContent only, like main.js) ---------- */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      var val = attrs[key];
      if (val == null || val === false) return;
      if (key === "class") node.className = val;
      else if (key === "text") node.textContent = val;
      else node.setAttribute(key, val);
    });
    (children || []).forEach(function (child) {
      if (!child) return;
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }
  function has(str) { return typeof str === "string" && str.trim() !== ""; }
  function fmt(str, vars) {
    return String(str || "").replace(/\{(\w+)\}/g, function (_, k) { return vars[k] != null ? vars[k] : ""; });
  }

  /* ======================================================================
     Steps: merge the text in content.js with the view data in groups.js
     ====================================================================== */
  var dataSteps = (DATA && DATA.steps) || [];
  var steps = (C.steps || []).map(function (s, i) {
    var n = s.step || i + 1;
    var view = dataSteps.filter(function (d) { return d.step === n; })[0] || dataSteps[i] || null;
    return {
      title: s.title,
      text: s.text,
      view: view,
    };
  });
  var overview = C.overview || {};
  // State 0 = overview, 1..n = steps
  var states = [{ title: overview.title || "Overview", text: overview.text || "", view: null }].concat(steps);
  var current = 0;

  /* ======================================================================
     Markup
     ====================================================================== */
  var hintId = "hiw-hint";
  var canvasHost = el("div", { class: "hiw__canvas" });
  var status = el("p", { class: "hiw__status", text: L.loading || "Loading…" });
  var photo = (C.images || [])[0];
  var fallback = el("div", { class: "hiw__fallback", hidden: "" }, [
    photo && el("img", { src: photo.src, alt: photo.alt || "" }),
    el("p", { text: L.fallback || "" }),
  ]);
  var hint = el("p", { class: "hiw__hint", id: hintId, "aria-hidden": "true", text: L.hint || "" });

  var stage = el("div", {
    class: "hiw__stage",
    role: "group",
    "aria-roledescription": "3D viewer",
    "aria-label": L.viewer || "3D model",
    "aria-describedby": hintId + "-sr",
    tabindex: "0",
  }, [canvasHost, status, fallback, hint]);

  var prevBtn = el("button", { class: "hiw__btn", type: "button" }, [
    el("span", { "aria-hidden": "true", text: "←" }), " " + (L.previous || "Previous"),
  ]);
  var nextBtn = el("button", { class: "hiw__btn", type: "button" }, [
    (L.next || "Next") + " ", el("span", { "aria-hidden": "true", text: "→" }),
  ]);
  var counter = el("span", { class: "hiw__counter", "aria-hidden": "true" });
  var playLabel = el("span", { text: L.play || "Play all" });
  var playIcon = el("span", { "aria-hidden": "true", text: "▶" });
  var playBtn = el("button", { class: "hiw__btn hiw__btn--play", type: "button", "aria-pressed": "false" }, [playIcon, " ", playLabel]);

  var explodeId = "hiw-explode";
  var explodeInput = el("input", {
    id: explodeId, type: "range", min: "0", max: "100", step: "1", value: "0",
    disabled: "", "aria-valuetext": "0%",
  });
  var explode = el("div", { class: "hiw__explode" }, [
    el("label", { for: explodeId, text: L.explode || "Explode" }),
    explodeInput,
  ]);

  var toolbar = el("div", { class: "hiw__toolbar" }, [
    el("div", { class: "hiw__nav" }, [prevBtn, counter, nextBtn, playBtn]),
    explode,
  ]);

  // Thumbnails (click to enlarge in a <dialog>)
  var lightboxImg = el("img", { alt: "" });
  var lightboxCaption = el("p", { class: "hiw-lightbox__caption" });
  var lightboxClose = el("button", { class: "hiw-lightbox__close", type: "button", "aria-label": L.close || "Close" }, [
    el("span", { "aria-hidden": "true", text: "×" }),
  ]);
  var lightbox = el("dialog", { class: "hiw-lightbox", "aria-label": L.enlarge || "Image" }, [
    lightboxClose, lightboxImg, lightboxCaption,
  ]);
  var thumbs = (C.images || []).length ? el("ul", { class: "hiw__media", role: "list" }, C.images.map(function (img) {
    var btn = el("button", { class: "hiw__thumb", type: "button", "aria-label": (L.enlarge || "Enlarge image") + ": " + (img.caption || img.alt || "") }, [
      el("img", { src: img.src, alt: "", loading: "lazy" }),
      has(img.caption) && el("span", { text: img.caption }),
    ]);
    btn.addEventListener("click", function () { openLightbox(img); });
    return el("li", null, [btn]);
  })) : null;

  var stageCol = el("div", { class: "hiw__stage-col" }, [
    stage,
    toolbar,
    thumbs,
  ]);

  // Step list: overview button, then the numbered steps
  var items = [];
  function stepItem(state, index) {
    var isOverview = index === 0;
    var btn = el("button", { class: "hiw__step-btn", type: "button" }, [
      el("span", { class: "hiw__num", "aria-hidden": "true", text: isOverview ? "◎" : String(index) }),
      el("span", { class: "hiw__step-title" }, [
        isOverview ? null : el("span", { class: "visually-hidden", text: fmt(L.stepCounter || "Step {n}", { n: index, total: steps.length }) + ": " }),
        state.title,
      ]),
    ]);
    var li = el(isOverview ? "div" : "li", { class: "hiw__step" + (isOverview ? " hiw__step--overview" : "") }, [
      btn,
      has(state.text) && el("p", { class: "hiw__step-text", text: state.text }),
    ]);
    // Clicking anywhere on the card (not just the button) selects it
    li.addEventListener("click", function () { select(index, { reveal: true }); });
    items.push({ li: li, btn: btn });
    return li;
  }
  var overviewItem = stepItem(states[0], 0);
  var stepList = el("ol", { class: "hiw__steps", "aria-label": L.stepsList || "Steps" },
    steps.map(function (s, i) { return stepItem(s, i + 1); }));

  // Screen-reader-only: keyboard hint + live announcement of the current step
  var srHint = el("p", { class: "visually-hidden", id: hintId + "-sr", text: [L.hint, L.keyboardHint].filter(has).join(". ") });
  var live = el("p", { class: "visually-hidden", "aria-live": "polite" });

  var root = el("div", { class: "hiw" }, [
    stageCol,
    el("div", { class: "hiw__steps-col" }, [overviewItem, stepList]),
  ]);

  var container = section.querySelector(".container") || section;
  [
    el("h2", { class: "section__heading", id: "how-it-works-heading", text: C.heading || "How it works" }),
    has(C.intro) && el("p", { class: "section__intro", text: C.intro }),
    root, srHint, live, lightbox,
  ].forEach(function (n) { if (n) container.appendChild(n); });

  /* ======================================================================
     Step selection (works with or without the 3D viewer)
     ====================================================================== */
  var viewer = null;

  function select(index, opts) {
    opts = opts || {};
    if (!opts.fromPlay) stopPlay();
    index = Math.max(0, Math.min(states.length - 1, index));
    var changed = index !== current;
    current = index;

    items.forEach(function (item, k) {
      var on = k === index;
      item.li.classList.toggle("is-active", on);
      if (on) item.btn.setAttribute("aria-current", "step");
      else item.btn.removeAttribute("aria-current");
    });
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === states.length - 1;

    var label = index === 0 ? states[0].title : fmt(L.stepCounter || "Step {n} of {total}", { n: index, total: steps.length });
    counter.textContent = label;
    if (changed || opts.announce) {
      live.textContent = (index === 0 ? "" : label + ": ") + states[index].title + ". " + states[index].text;
    }

    if (viewer) viewer.show(states[index], !opts.instant && !reduceMotion.matches);
    if (opts.reveal) revealStage();
  }

  // On stacked (mobile) layouts the viewer may be scrolled away from the list.
  function revealStage() {
    var r = stage.getBoundingClientRect();
    var visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
    if (visible < r.height * 0.5) {
      stage.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "center" });
    }
  }

  /* ---------- Play all: run the whole cycle, one step after another ---------- */
  var playing = false, playTimer = 0;
  function setPlayUi() {
    playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    playIcon.textContent = playing ? "■" : "▶";
    playLabel.textContent = playing ? (L.stop || "Stop") : (L.play || "Play all");
  }
  function stopPlay() {
    if (!playing) return;
    playing = false;
    clearTimeout(playTimer);
    setPlayUi();
  }
  function playNext() {
    if (!playing) return;
    if (current >= states.length - 1) { stopPlay(); return; }
    select(current + 1, { fromPlay: true, reveal: true });
    var dwell = reduceMotion.matches ? 2600 : 1300;
    var wait = function () { playTimer = setTimeout(playNext, dwell); };
    if (viewer) viewer.whenStepDone(wait); else wait();
  }
  playBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (playing) { stopPlay(); return; }
    playing = true;
    setPlayUi();
    // Always start from the overview so the candy is poured in fresh
    select(0, { fromPlay: true, reveal: true });
    playTimer = setTimeout(playNext, reduceMotion.matches ? 600 : 1200);
  });

  prevBtn.addEventListener("click", function () { select(current - 1); });
  nextBtn.addEventListener("click", function () { select(current + 1); });

  // Arrow keys / Home / End anywhere inside the walkthrough (except the slider,
  // which uses the arrow keys itself).
  root.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest("input, select, textarea")) return;
    var next;
    switch (e.key) {
      case "ArrowRight": case "ArrowDown": next = current + 1; break;
      case "ArrowLeft": case "ArrowUp": next = current - 1; break;
      case "Home": next = 0; break;
      case "End": next = states.length - 1; break;
      default: return;
    }
    e.preventDefault();
    select(next);
    // Keep keyboard focus in sync when moving through the list
    if (e.target.closest(".hiw__step-btn")) items[current].btn.focus();
  });

  explodeInput.addEventListener("input", function () {
    var v = Number(explodeInput.value) / 100;
    explodeInput.setAttribute("aria-valuetext", Math.round(v * 100) + "%");
    if (viewer) viewer.setExplode(v);
  });

  /* ---------- Lightbox ---------- */
  function openLightbox(img) {
    if (typeof lightbox.showModal !== "function") { window.open(img.src, "_blank", "noopener"); return; }
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt || "";
    lightboxCaption.textContent = img.caption || "";
    lightbox.showModal();
  }
  lightboxClose.addEventListener("click", function () { lightbox.close(); });
  // Click on the dark backdrop (outside the content box) closes it
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) lightbox.close(); });

  select(0, { instant: true });

  /* ======================================================================
     3D viewer — loaded lazily when the section comes near the viewport
     ====================================================================== */
  function hasWebGL() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch (e) { return false; }
  }

  function loadLibs() {
    var timeout = new Promise(function (_, reject) {
      setTimeout(function () { reject(new Error("Timed out loading three.js from the CDN")); }, CDN_TIMEOUT_MS);
    });
    // Bare specifiers are resolved by the importmap in index.html.
    var libs = Promise.all([
      import("three"),
      import("three/addons/loaders/GLTFLoader.js"),
      import("three/addons/controls/OrbitControls.js"),
      import("three/addons/libs/meshopt_decoder.module.js"),
    ]).then(function (m) {
      return { THREE: m[0], GLTFLoader: m[1].GLTFLoader, OrbitControls: m[2].OrbitControls, MeshoptDecoder: m[3].MeshoptDecoder };
    });
    return Promise.race([libs, timeout]);
  }

  function base64ToArrayBuffer(b64) {
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  function parseModel(lib) {
    return new Promise(function (resolve, reject) {
      var loader = new lib.GLTFLoader();
      loader.setMeshoptDecoder(lib.MeshoptDecoder); // required: the GLB is meshopt-compressed
      loader.parse(base64ToArrayBuffer(window.CANDY_SORTER_GLB_BASE64), "", resolve, reject);
    });
  }

  function showFallback(reason) {
    if (reason) console.warn("[How it works] 3D viewer unavailable:", reason);
    stage.classList.add("is-fallback");
    status.hidden = true;
    hint.hidden = true;
    fallback.hidden = false;
    explode.hidden = true;
    canvasHost.textContent = "";
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    if (!hasWebGL()) return showFallback("WebGL is not available");
    if (!window.CANDY_SORTER_GLB_BASE64 || !DATA) return showFallback("model files did not load");

    loadLibs()
      .then(function (lib) {
        return parseModel(lib).then(function (gltf) {
          window.CANDY_SORTER_GLB_BASE64 = null; // free ~1.5 MB of string memory
          viewer = createViewer(lib, gltf);
          status.hidden = true;
          stage.classList.add("is-ready");
          explodeInput.disabled = false;
          viewer.setExplode(Number(explodeInput.value) / 100);
          select(current, { instant: true });
        });
      })
      .catch(showFallback);
  }

  if ("IntersectionObserver" in window) {
    var lazy = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { lazy.disconnect(); start(); }
    }, { rootMargin: "400px 0px" });
    lazy.observe(stage);
  } else {
    start();
  }

  /* ----------------------------------------------------------------------
     createViewer: scene, camera, controls, per-step looks, explode, loop
     ---------------------------------------------------------------------- */
  function createViewer(lib, gltf) {
    var THREE = lib.THREE;
    var V3 = THREE.Vector3;

    /* Renderer — transparent, so the CSS background (theme-aware) shows through */
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute("aria-hidden", "true");
    canvasHost.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(35, 4 / 3, 0.005, 10);

    /* Lighting: soft sky/ground fill + a key light and a cooler rim light */
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8d8a99, 1.9));
    var keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(0.45, 0.9, 0.6);
    scene.add(keyLight);
    var rimLight = new THREE.DirectionalLight(0xdfe6ff, 0.9);
    rimLight.position.set(-0.6, 0.35, -0.6);
    scene.add(rimLight);

    var model = gltf.scene;
    scene.add(model);
    model.updateMatrixWorld(true);
    var modelRoot = model.getObjectByName("candy_sorter") || model;

    // Bounding sphere of the assembled model (for the overview camera)
    var sphere = new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere());

    /* Groups: named parent nodes + their explode offsets (world → parent-local) */
    var groups = {};
    Object.keys(DATA.groups || {}).forEach(function (name) {
      var node = modelRoot.getObjectByName(name);
      if (!node) return;
      var worldOffset = new V3().fromArray(DATA.groups[name].explode_offset || [0, 0, 0]);
      var wp = node.getWorldPosition(new V3());
      var a = node.parent.worldToLocal(wp.clone());
      var b = node.parent.worldToLocal(wp.clone().add(worldOffset));
      groups[name] = { node: node, basePos: node.position.clone(), localOffset: b.sub(a), worldOffset: worldOffset };
      node.userData.hiwGroup = name;
    });

    /* Meshes: clone materials so each mesh can fade / glow independently */
    var meshes = [];
    model.traverse(function (obj) {
      if (!obj.isMesh) return;
      var group = null;
      for (var p = obj; p; p = p.parent) { if (p.userData.hiwGroup) { group = p.userData.hiwGroup; break; } }
      var isArray = Array.isArray(obj.material);
      var mats = (isArray ? obj.material : [obj.material]).map(function (m) {
        var c = m.clone();
        c.userData.base = {
          opacity: m.opacity,
          transparent: m.transparent,
          depthWrite: m.depthWrite,
          emissive: m.emissive ? m.emissive.clone() : null,
          emissiveIntensity: m.emissiveIntensity,
        };
        return c;
      });
      obj.material = isArray ? mats : mats[0];
      meshes.push({ mesh: obj, group: group, mats: mats, alpha: 1, glow: 0, from: null, to: null });
    });


    /* ==================================================================
       M&M candy that follows the real path through the machine
       ================================================================== */
    var CANDY = DATA.candy || null;
    var candySys = CANDY ? createCandy() : null;

    function createCandy() {
      var D = CANDY, deg = THREE.MathUtils.degToRad;
      var mm = function (v) { return v / 1000; };
      var Y = function (zMm) { return mm(zMm - D.modelZOffsetMm); };
      // CAD top-view angle θ (deg) + radius (mm) -> model-space x/z (model z = -CAD y)
      function polar(thetaDeg, rMm, y) {
        var t = deg(thetaDeg);
        return new V3(mm(rMm) * Math.cos(t), y, -mm(rMm) * Math.sin(t));
      }
      var halfT = D.size.thicknessMm / 2;
      function surfaceZ(rMm) {
        var p = D.topDisk.surfaceProfileMm;
        if (rMm <= p[0][0]) return p[0][1];
        for (var i = 1; i < p.length; i++) {
          if (rMm <= p[i][0]) { var a = p[i - 1], b = p[i]; return a[1] + (b[1] - a[1]) * (rMm - a[0]) / (b[0] - a[0]); }
        }
        return p[p.length - 1][1];
      }

      /* Rotating parts: group name -> node (rotation about the shaft = node rotation.y) */
      var rotNames = Object.keys(D.rotationsDeg);
      var rot = {};
      rotNames.forEach(function (n) { rot[n] = { node: groups[n] && groups[n].node, value: 0 }; });
      function setRot(name, valueDeg) {
        var r = rot[name]; if (!r || !r.node) return;
        r.value = valueDeg; r.node.rotation.y = deg(valueDeg);
      }

      /* Candy mesh: glossy oblate spheroid + tiny white "m" + an x-ray copy that
         shows through any part in front of it */
      var candyGeo = new THREE.SphereGeometry(1, 40, 20);
      function mLabelTexture() {
        var c = document.createElement("canvas"); c.width = c.height = 128;
        var g = c.getContext("2d");
        g.fillStyle = "#ffffff"; g.font = "bold 92px Georgia, 'Times New Roman', serif";
        g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("m", 64, 58);
        var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
      }
      var mTex = mLabelTexture();
      function makeCandy(color, opts) {
        opts = opts || {};
        var g = new THREE.Group();
        var mat = new THREE.MeshPhysicalMaterial({
          color: color, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12,
          emissive: new THREE.Color(color), emissiveIntensity: opts.emissive || 0,
        });
        var body = new THREE.Mesh(candyGeo, mat);
        body.scale.set(mm(D.size.diameterMm / 2), mm(halfT), mm(D.size.diameterMm / 2));
        g.add(body);
        var label = new THREE.Mesh(new THREE.CircleGeometry(mm(3.2), 24), new THREE.MeshBasicMaterial({
          map: mTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
        }));
        label.rotation.x = -Math.PI / 2;
        label.position.y = mm(halfT) * 0.985;
        g.add(label);
        g.userData.body = body; g.userData.mat = mat;
        if (opts.xray) {
          var xr = new THREE.Mesh(candyGeo, new THREE.MeshBasicMaterial({
            color: color, transparent: true, opacity: 0.7, depthTest: false, depthWrite: false,
          }));
          xr.scale.copy(body.scale); xr.renderOrder = 20;
          g.add(xr); g.userData.xray = xr;
        }
        return g;
      }

      /* The hero candy lives in the scene; its position is computed every frame
         from a "host" group + a point in that group's local frame, so it rides
         along with disk rotations and the Explode slider. */
      var candy = makeCandy(D.color, { xray: true, emissive: 0.12 });
      candy.visible = false;
      scene.add(candy);

      /* Poured M&Ms resting on the top disk (children of the top disk group) */
      var pourHost = groups.top_hole_disk && groups.top_hole_disk.node;
      var poured = new THREE.Group();
      if (pourHost) pourHost.add(poured);
      var COLORS = ["#d62f2f", "#f6c624", "#2fa34a", "#f07c1f", "#6b3a1e", "#1f73d6", "#d62f2f", "#f6c624", "#2fa34a", "#f07c1f", "#6b3a1e", "#f6c624", "#2fa34a", "#d62f2f"];
      var spots = [[52, -20], [58, 10], [55, 35], [61, 62], [50, 100], [57, 128], [62, 150], [53, 170], [59, 200], [55, 228], [60, 250], [51, 290], [58, 318], [64, -35]];
      spots.forEach(function (s, i) {
        var c = makeCandy(COLORS[i % COLORS.length]);
        c.position.copy(polar(s[1], s[0], Y(surfaceZ(s[0]) + halfT)));
        c.rotation.set((i % 3 - 1) * 0.12, i * 0.9, (i % 2 ? 1 : -1) * 0.1);
        poured.add(c);
      });
      poured.visible = false;

      /* Sensor light: a soft cone from the color sensor down onto the candy */
      var sensorHost = groups.color_sensor && groups.color_sensor.node;
      var beamH = mm(D.sensor.bottomZMm - (D.secondaryDisk.supportTopZMm + D.size.thicknessMm));
      var beam = new THREE.Mesh(
        new THREE.CylinderGeometry(mm(2), mm(6.5), Math.max(beamH, mm(4)), 32, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, side: THREE.DoubleSide })
      );
      beam.renderOrder = 21;
      var beamPos = polar(D.sensor.angleDeg, D.sensor.radiusMm, Y(D.sensor.bottomZMm) - Math.max(beamH, mm(4)) / 2);
      beam.position.copy(beamPos);
      (sensorHost || scene).add(beam);

      /* Key points on the path (host group + local position) */
      var yHole = Y(D.topDisk.floorTopZMm + halfT);
      var ySec = Y(D.secondaryDisk.supportTopZMm + halfT);
      var yBin = Y(D.bin.floorTopZMm + halfT);
      var holeLocal = polar(D.topDisk.captureHoleDeg, D.topDisk.holeRadiusMm, yHole);
      var P = {
        above:    { host: "top_hole_disk", p: polar(D.topDisk.startAngleDeg, 40, Y(surfaceZ(40) + 60)) },
        surface:  { host: "top_hole_disk", p: polar(D.topDisk.startAngleDeg, D.topDisk.holeRadiusMm, Y(surfaceZ(D.topDisk.holeRadiusMm) + halfT)) },
        holeTop:  { host: "top_hole_disk", p: holeLocal.clone().setY(Y(surfaceZ(D.topDisk.holeRadiusMm) + halfT)) },
        hole:     { host: "top_hole_disk", p: holeLocal },
        pocket:   { host: "secondary_hole_disk", p: polar(D.secondaryDisk.pocketAngleDeg, D.secondaryDisk.radiusMm, ySec) },
        binTop:   { host: "holding_cells", p: polar(D.bin.angleDeg, D.bin.radiusMm, ySec - mm(8)) },
        bin:      { host: "holding_cells", p: polar(D.bin.angleDeg, D.bin.radiusMm, yBin) },
      };
      // the drop tube: straight down from the hopper drop hole
      var tubeBottom = { host: "secondary_hole_disk", p: polar(D.dropHole.angleDeg, D.dropHole.radiusMm, ySec + mm(9)) };
      // the pocket rotated under the chute hole (bin angle) — in the secondary disk's own frame it is the pocket
      function worldOf(k) {
        var g = groups[k.host];
        if (!g) return k.p.clone();
        g.node.updateWorldMatrix(true, false);
        return g.node.localToWorld(k.p.clone());
      }

      /* Timelines: each step animates from the previous step's end state.
         seg: [t0, t1, fn(u)] with u in 0..1 (eased inside). */
      var R = D.rotationsDeg;
      function rotSeg(name, a, b) { return function (u) { setRot(name, a + (b - a) * u); }; }
      function moveSeg(from, to, mode) {
        return function (u) {
          var e = mode === "fall" ? u * u : mode === "lin" ? u : ease(u);
          var a = worldOf(from), b = worldOf(to);
          candy.position.lerpVectors(a, b, e);
          if (mode === "hop") candy.position.y += Math.sin(Math.PI * u) * mm(3);
          candyHost = e < 0.5 ? from.host : to.host;
        };
      }
      function ride(k) { return function () { candy.position.copy(worldOf(k)); }; }
      function spinCandy(name) { return function () { if (rot[name]) candy.rotation.y = deg(rot[name].value); }; }
      function chain() { var fs = arguments; return function (u) { for (var i = 0; i < fs.length; i++) fs[i](u); }; }
      function pulse(u) { var s = Math.sin(u * Math.PI); beamLevel = Math.max(beamLevel, s); }

      var candyHost = null, beamLevel = 0;
      var TL = {
        1: [[0, 1, chain(function (u) { candyScale = Math.min(1, u * 4); pouredLevel = Math.min(1, u * 2.5); }, moveSeg(P.above, P.surface, "fall"))]],
        2: [[0, 0.35, moveSeg(P.surface, P.holeTop, "hop")],
            [0.35, 0.5, moveSeg(P.holeTop, P.hole, "lin")],
            [0.5, 1, chain(rotSeg("top_hole_disk", R.top_hole_disk[1], R.top_hole_disk[2]), ride(P.hole), spinCandy("top_hole_disk"))]],
        3: [[0, 0.3, chain(rotSeg("top_hole_disk", R.top_hole_disk[2], R.top_hole_disk[3]), ride(P.hole), spinCandy("top_hole_disk"))],
            [0.3, 0.8, moveSeg(P.hole, tubeBottom, "fall")],
            [0.8, 1, moveSeg(tubeBottom, P.pocket, "lin")]],
        4: [[0, 0.7, chain(rotSeg("secondary_hole_disk", R.secondary_hole_disk[3], R.secondary_hole_disk[4]), ride(P.pocket), spinCandy("secondary_hole_disk"))],
            [0.72, 1, pulse]],
        5: [[0, 0.4, chain(pulse, ride(P.pocket))],
            [0.4, 1, rotSeg("chute_arm", R.chute_arm[4], R.chute_arm[5])]],
        6: [[0, 0.6, chain(rotSeg("secondary_hole_disk", R.secondary_hole_disk[5], R.secondary_hole_disk[6]), ride(P.pocket), spinCandy("secondary_hole_disk"))],
            [0.6, 0.78, moveSeg(P.pocket, P.binTop, "fall")],
            [0.78, 1, moveSeg(P.binTop, P.bin, "fall")]],
      };
      // Where the candy rests at the end of each step
      var REST = { 1: P.surface, 2: P.hole, 3: P.pocket, 4: P.pocket, 5: P.pocket, 6: P.bin };
      var REST_SPIN = { 2: "top_hole_disk", 3: null, 4: "secondary_hole_disk", 5: "secondary_hole_disk", 6: null };

      var candyScale = 0, pouredLevel = 0, idleBeam = false;
      var anim = null, stateIdx = 0;

      function applyEndState(idx) {
        rotNames.forEach(function (n) { setRot(n, R[n][idx] || 0); });
        candyScale = idx > 0 ? 1 : 0;
        pouredLevel = idx > 0 ? 1 : 0;
        if (idx > 0) {
          candy.position.copy(worldOf(REST[idx]));
          candy.rotation.y = REST_SPIN[idx] ? deg(rot[REST_SPIN[idx]].value) : 0;
          candyHost = REST[idx].host;
        }
      }

      function goTo(idx, animate) {
        var from = stateIdx;
        stateIdx = idx;
        anim = null;
        idleBeam = idx === 4 || idx === 5;
        if (animate && idx === from + 1 && TL[idx]) {
          applyEndState(from);
          anim = { idx: idx, start: performance.now(), dur: D.stepMs || 2400 };
        } else {
          applyEndState(idx);
          if (animate && idx > 0) { candyScale = 0; anim = { pop: true, start: performance.now(), dur: 450 }; }
        }
        updateVisuals(0);
      }

      function updateVisuals(now) {
        candy.visible = candyScale > 0.001;
        candy.scale.setScalar(Math.max(candyScale, 0.001));
        poured.visible = pouredLevel > 0.001 && !pouredHidden;
        poured.children.forEach(function (c) { c.scale.setScalar(Math.max(pouredLevel, 0.001)); });
        var idle = idleBeam && !anim ? 0.55 + 0.45 * Math.sin((now || 0) / 260) : 0;
        var b = Math.max(beamLevel, idle * 0.8);
        beam.material.opacity = 0.55 * b;
        beam.visible = b > 0.01;
        candy.userData.mat.emissiveIntensity = 0.12 + 0.35 * b;
      }

      function tick(now) {
        beamLevel = 0;
        if (anim) {
          var t = Math.min(1, (now - anim.start) / anim.dur);
          if (anim.pop) {
            candyScale = ease(t);
          } else {
            TL[anim.idx].forEach(function (seg) {
              if (t >= seg[0]) seg[2](Math.min(1, (t - seg[0]) / (seg[1] - seg[0])));
            });
          }
          if (t >= 1) { anim = null; if (onDone) { var f = onDone; onDone = null; f(); } }
        } else if (stateIdx > 0) {
          // keep riding (Explode slider may move the host)
          candy.position.copy(worldOf(REST[stateIdx]));
        }
        updateVisuals(now);
      }
      var onDone = null, pouredHidden = false;
      return {
        setPouredHidden: function (h) { pouredHidden = h; },
        goTo: goTo, tick: tick,
        busy: function () { return !!anim; },
        whenDone: function (f) { if (anim) onDone = f; else f(); },
      };
    }

    /* Theme-aware highlight colour = the site's --accent */
    var glowColor = new THREE.Color();
    function readAccent() {
      var accent = getComputedStyle(section).getPropertyValue("--accent").trim();
      try { glowColor.set(accent || "#4f46e5"); } catch (e) { glowColor.set("#4f46e5"); }
    }
    readAccent();

    function applyLook(entry, alpha, glow) {
      entry.alpha = alpha;
      entry.glow = glow;
      entry.mesh.visible = alpha > 0.005;
      entry.mats.forEach(function (m) {
        var base = m.userData.base;
        var opacity = base.opacity * alpha;
        var transparent = base.transparent || opacity < 0.999;
        if (m.transparent !== transparent) { m.transparent = transparent; m.needsUpdate = true; }
        m.opacity = opacity;
        m.depthWrite = opacity >= 0.999 ? base.depthWrite : false;
        if (m.emissive) {
          if (glow > 0.001) { m.emissive.copy(glowColor); m.emissiveIntensity = glow * LOOK.glow; }
          else { m.emissive.copy(base.emissive); m.emissiveIntensity = base.emissiveIntensity; }
        }
      });
    }

    function inList(list, name) { return Array.isArray(list) && list.indexOf(name) !== -1; }

    // Target look for a group in a step (null view = overview: everything normal)
    function lookFor(group, view) {
      if (!view) return { alpha: group === "housing" ? 1 - explodeAmount * (1 - LOOK.ghostOpacity) : 1, glow: 0 };
      if (inList(view.highlight, group)) return { alpha: 1, glow: 1 };
      if (inList(view.context, group)) return { alpha: 1, glow: 0 };
      if (inList(view.ghost, group)) return { alpha: LOOK.ghostOpacity, glow: 0 };
      if (inList(view.hide, group)) return { alpha: 0, glow: 0 };
      return { alpha: LOOK.dimOpacity, glow: 0 };
    }

    /* Controls */
    var controls = new lib.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 0.12;
    controls.maxDistance = 1.4;
    controls.autoRotateSpeed = AUTO_ROTATE_SPEED;

    var userInteracted = false;
    var wantAutoRotate = false;
    controls.addEventListener("start", function () {
      userInteracted = true;
      controls.autoRotate = false;
      stage.classList.add("is-touched");
      if (tween) finishTween(false); // the user grabbed the model: stop flying, keep the looks
    });

    /* Cameras */
    var explodeAmount = 0;

    function fitDistance(radius, fovDeg) {
      var v = THREE.MathUtils.degToRad(fovDeg) / 2;
      var h = Math.atan(Math.tan(v) * camera.aspect);
      return (radius / Math.sin(Math.min(v, h))) * 0.92;
    }

    function overviewCamera() {
      var fov = (DATA && DATA.camera_fov_deg) || 35;
      // Fit the model as it is now (the Explode slider makes it taller)
      var s = explodeAmount > 0 ? new THREE.Box3().setFromObject(modelRoot).getBoundingSphere(new THREE.Sphere()) : sphere;
      var target = s.center.clone();
      var dir = new V3(0.85, 0.5, 1.2).normalize();
      var dist = fitDistance(s.radius, fov);
      return { target: target, position: target.clone().addScaledVector(dir, dist), fov: fov };
    }

    function stepCamera(view) {
      var c = view.camera || {};
      if (!c.position || !c.target) return overviewCamera();
      var target = new V3().fromArray(c.target);
      var offset = new V3().fromArray(c.position).sub(target);
      // Narrow (portrait) viewers need to back off a little to fit the same parts
      if (camera.aspect < 1) offset.multiplyScalar(Math.min(1 / camera.aspect, 1.6));
      // Follow the highlighted parts if the model is exploded
      var shift = new V3(), n = 0;
      (view.highlight || []).forEach(function (g) { if (groups[g]) { shift.add(groups[g].worldOffset); n++; } });
      if (n) target.addScaledVector(shift, explodeAmount / n);
      return { target: target, position: target.clone().add(offset), fov: c.fov || 35 };
    }

    /* Tween: camera orbits (spherical interpolation) while parts fade */
    var tween = null;
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function lerp(a, b, t) { return a + (b - a) * t; }

    function startTween(cam, duration) {
      var fromTarget = controls.target.clone();
      var from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(fromTarget));
      var to = new THREE.Spherical().setFromVector3(cam.position.clone().sub(cam.target));
      var dTheta = to.theta - from.theta;
      dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta)); // shortest way round
      tween = {
        start: performance.now(), duration: duration,
        fromTarget: fromTarget, toTarget: cam.target,
        from: from, to: to, dTheta: dTheta,
        fromFov: camera.fov, toFov: cam.fov,
      };
      if (!duration) stepTween(performance.now());
    }

    var tmpTarget = new V3(), tmpSph = new THREE.Spherical();
    function stepTween(now) {
      var tw = tween;
      var t = tw.duration ? Math.min(1, Math.max(0, (now - tw.start) / tw.duration)) : 1;
      var e = ease(t);
      tmpTarget.lerpVectors(tw.fromTarget, tw.toTarget, e);
      tmpSph.set(lerp(tw.from.radius, tw.to.radius, e), lerp(tw.from.phi, tw.to.phi, e), tw.from.theta + tw.dTheta * e);
      tmpSph.makeSafe();
      camera.position.setFromSpherical(tmpSph).add(tmpTarget);
      controls.target.copy(tmpTarget);
      camera.lookAt(tmpTarget);
      if (camera.fov !== tw.toFov) { camera.fov = lerp(tw.fromFov, tw.toFov, e); camera.updateProjectionMatrix(); }
      meshes.forEach(function (m) {
        applyLook(m, lerp(m.from.alpha, m.to.alpha, e), lerp(m.from.glow, m.to.glow, e));
      });
      if (t >= 1) finishTween(true);
    }

    function finishTween(reachedEnd) {
      if (!reachedEnd) meshes.forEach(function (m) { applyLook(m, m.to.alpha, m.to.glow); });
      tween = null;
      controls.autoRotate = wantAutoRotate && !userInteracted && !reduceMotion.matches;
      controls.update();
    }

    var currentView = null;
    function show(state, animate) {
      var view = state.view;
      currentView = view;
      if (candySys) {
        candySys.goTo(states.indexOf(state), animate);
        // poured M&Ms sit on the top disk: only show them when that disk is solid
        var tl = lookFor("top_hole_disk", view);
        candySys.setPouredHidden(tl.alpha < 0.99);
      }
      meshes.forEach(function (m) {
        m.from = { alpha: m.alpha, glow: m.glow };
        m.to = lookFor(m.group, view);
      });
      wantAutoRotate = !view;
      if (!view) userInteracted = false; // choosing Overview restarts the slow spin
      controls.autoRotate = false;       // re-enabled when the camera arrives
      startTween(view ? stepCamera(view) : overviewCamera(), animate ? TWEEN_MS : 0);
      wake();
    }

    function setExplode(v) {
      explodeAmount = v;
      Object.keys(groups).forEach(function (name) {
        var g = groups[name];
        g.node.position.copy(g.basePos).addScaledVector(g.localOffset, v);
      });
      if (!currentView && !tween) {
        // Overview: fade the shell as the layers come apart, and keep it all in frame
        meshes.forEach(function (m) { if (m.group === "housing") { m.to = lookFor(m.group, null); applyLook(m, m.to.alpha, 0); } });
        if (!userInteracted) {
          var cam = overviewCamera();
          var dir = camera.position.clone().sub(controls.target).normalize();
          controls.target.copy(cam.target);
          camera.position.copy(cam.target).addScaledVector(dir, cam.position.distanceTo(cam.target));
        }
      }
      wake();
    }

    /* Sizing */
    function resize() {
      var w = canvasHost.clientWidth, h = canvasHost.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      wake();
    }
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvasHost);
    else window.addEventListener("resize", resize);
    resize();

    /* Theme changes: update the glow colour */
    new MutationObserver(function () {
      readAccent();
      meshes.forEach(function (m) { if (m.glow > 0.001) applyLook(m, m.alpha, m.glow); });
      wake();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    var onMotionChange = function () {
      controls.autoRotate = wantAutoRotate && !userInteracted && !reduceMotion.matches;
    };
    if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", onMotionChange);
    else if (reduceMotion.addListener) reduceMotion.addListener(onMotionChange);

    /* Render loop — runs only while the viewer is on screen */
    var onScreen = true, rafId = 0;
    function frame(now) {
      rafId = 0;
      if (!onScreen) return;
      if (tween) stepTween(now);
      else controls.update();
      if (candySys) candySys.tick(now);
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(frame);
    }
    function wake() { if (onScreen && !rafId) rafId = requestAnimationFrame(frame); }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[entries.length - 1].isIntersecting;
        wake();
      }).observe(stage);
    }
    wake();

    return {
      show: show, setExplode: setExplode,
      whenStepDone: function (f) { if (candySys) candySys.whenDone(f); else f(); },
    };
  }
})();
