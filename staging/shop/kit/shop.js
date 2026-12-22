/* =====================================================================
   CONTOUR shop (staging preview) · shared script for collection,
   product and bag pages. Preview only: no payment provider, nothing is
   charged, nothing is sent anywhere. The bag lives in localStorage.
   ===================================================================== */
(function () {
  "use strict";

  /* ---- PRICE: the one place to change it (€, incl. VAT, launch price) ---- */
  var PRICE = 59;
  /* ---- SHIPPING: placeholder rates — to confirm ---- */
  var FREE_OVER = 150, STD = 6.95, EXP = 12.95;
  var KEY = "contour-shop-bag-v2";

  var d = document, W = window, B = d.body;
  var SHOP = B.getAttribute("data-shop") || "./";          /* path to staging/shop/ */
  var ASSETS = SHOP + "../../assets/";
  var IMG = SHOP + "img/";
  var RM = W.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(id) { return d.getElementById(id); }
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function eur(n) { return "€" + n.toFixed(2).replace(".", ","); }
  function eurShort(n) { return n % 1 ? eur(n) : "€" + n; }

  /* ---------- catalogue ---------- */
  var CW = {
    cw01: { id: "cw01", slug: "bone-topo", code: "CW01", name: "Bone Topo",
      sw: "#EFE9DC", sub: "CW01 · Bone, cobalt sleeve text · working name",
      desc: "Bone, kept clean up front: a small Contour 01 chest mark and Elevation · Pace · Distance down the sleeve. The back print is in revision.",
      fabric: "Polyester/elastane 92/8 · 150 g/m²", back: false,
      det: [["cw01-d-sleeve", "Sleeve", "Sleeve lettering, close-up"], ["cw01-d-cuff", "Cuff", "Cuff with thumb hole, close-up"]] },
    cw02: { id: "cw02", slug: "field-manual", code: "CW02", name: "Field Manual",
      sw: "#151515", sub: "CW02 · Black, bone-white blueprint",
      desc: "Black with a bone-white blueprint on the back: terrain, elevation profile, compass and Every city has a summit. Up front, a contour chest mark and coordinates down the sleeve.",
      fabric: "Polyester/elastane 90/10 · 130 g/m²", back: true,
      det: [["cw02-d-print", "Back print", "Back print, close-up"], ["cw02-d-sleeve", "Sleeve", "Sleeve coordinates, close-up"], ["cw02-d-chest", "Chest", "Contour chest mark, close-up"]] },
    cw03: { id: "cw03", slug: "first-light", code: "CW03", name: "First Light",
      sw: "linear-gradient(180deg,#2C3A5C 0 50%,#F08A3C 100%)", sub: "CW03 · Night navy fading to orange",
      desc: "Night navy dissolving into orange at the hem and cuffs. The front carries Every city has a summit; the back is one clean contour ring over First Light.",
      fabric: "Gradient technical knit", back: true,
      det: [["cw03-d-print", "Back print", "Back print, close-up"], ["cw03-d-chest", "Chest", "Chest print, close-up"], ["cw03-d-cuff", "Cuff", "Cuff with thumb hole, close-up"]] }
  };
  var ORDER = ["cw01", "cw02", "cw03"];
  var SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
  /* provisional size chart (garment, cm) */
  var CHART = { XS: [98, 69, 85], S: [103, 71, 87], M: [108, 73, 89], L: [116, 75, 91], XL: [126, 77, 93], XXL: [136, 78.5, 94.5] };
  function bySlug(s) { for (var k in CW) if (CW[k].slug === s) return CW[k]; return null; }

  /* prices come from PRICE */
  $$("[data-price]").forEach(function (el) { el.textContent = eurShort(PRICE); });
  if ($("pShip")) $("pShip").textContent = "Standard " + eur(STD) + " · Express " + eur(EXP) + " · free standard from " + eurShort(FREE_OVER);

  /* ---------- bag store (shared by every page) ---------- */
  function load() {
    try { var a = JSON.parse(localStorage.getItem(KEY) || "[]"); if (Array.isArray(a)) return a.filter(function (i) { return i && CW[i.id] && SIZES.indexOf(i.size) > -1 && i.qty > 0; }); } catch (e) {}
    return [];
  }
  var cart = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} paintCount(); }
  function count() { return cart.reduce(function (a, i) { return a + i.qty; }, 0); }
  function paintCount(bump) {
    var n = count();
    $$("[data-bag-count]").forEach(function (el) { el.textContent = n; });
    $$(".bagl").forEach(function (a) {
      a.setAttribute("aria-label", "Bag, " + n + " item" + (n === 1 ? "" : "s"));
      if (bump) { a.classList.remove("bump"); void a.offsetWidth; a.classList.add("bump"); }
    });
  }
  W.addEventListener("storage", function (e) { if (e.key === KEY) { cart = load(); paintCount(); if (page === "bag") renderBag(); } });

  var toastT = 0;
  function toast(t) { var el = $("toast"); if (!el) return; el.textContent = t; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove("show"); }, 2600); }

  /* ---------- hanger: a small damped pendulum ---------- */
  function Pendulum(el) {
    var a = 0, v = 0, raf = 0, last = 0, k = 38, c = 2.4;
    function frame(t) {
      var dt = Math.min(.034, (t - last) / 1000 || .016); last = t;
      v += (-k * a - c * v) * dt; a += v * dt;
      if (Math.abs(a) < .004 && Math.abs(v) < .01) { a = 0; v = 0; raf = 0; el.style.setProperty("--a", 0); return; }
      el.style.setProperty("--a", a.toFixed(3));
      raf = requestAnimationFrame(frame);
    }
    function kick(dv) {
      if (RM) return;
      v = Math.max(-26, Math.min(26, v + dv));
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }
    var px = null;
    el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { px = e.clientX; kick(4); } });
    el.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      if (px !== null) kick(Math.max(-3, Math.min(3, (e.clientX - px) * .12)));
      px = e.clientX;
    });
    el.addEventListener("pointerleave", function () { px = null; });
    return { kick: kick };
  }

  var page = B.getAttribute("data-page");
  paintCount();

  /* ================= COLLECTION ================= */
  if (page === "collection") {
    $$(".card .hang").forEach(function (h) { Pendulum(h); });
    $$(".st-strip img").forEach(function (img) {
      img.addEventListener("click", function () {
        if (RM) return;
        img.animate([{ transform: "rotate(var(--r)) scale(1)" }, { transform: "rotate(calc(var(--r) - 8deg)) scale(1.08)" }, { transform: "rotate(calc(var(--r) + 5deg)) scale(1.03)" }, { transform: "rotate(var(--r)) scale(1)" }], { duration: 520, easing: "ease-out" });
      });
    });
  }

  /* ================= PRODUCT ================= */
  if (page === "product") {
    var cur = CW[B.getAttribute("data-cw")];
    var hang = $("hang"), pend = Pendulum(hang), flipped = false, size = null, qty = 1;
    var fF = $("faceF"), fB = $("faceB"), det = $("det");

    function setFlip(on) {
      if (on && !cur.back) return;
      flipped = on; hang.classList.toggle("flipped", on); hang.classList.remove("showdet");
      $("vSide").textContent = on ? "Back" : "Front";
      pend.kick(on ? 9 : -9);
      paintThumbs();
    }
    function showDet(i) {
      var x = cur.det[i];
      det.innerHTML = '<img src="' + ASSETS + x[0] + '.webp" alt="' + esc(cur.name + ": " + x[2]) + '">';
      hang.classList.add("showdet"); $("vSide").textContent = x[1];
      paintThumbs(i);
    }
    function paintThumbs(di) {
      $$("#thumbs button").forEach(function (b) {
        var v = b.getAttribute("data-v"), on;
        if (di != null) on = v === "d" + di;
        else on = (v === "front" && !flipped) || (v === "back" && flipped);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    function thumbsHTML(c) {
      var h = '<li><button type="button" class="hb" data-v="front" aria-pressed="true"><img src="' + IMG + 'hang-' + c.id + '-front-720.webp" alt=""><span class="vh">Front view</span></button><span class="cap">Front</span></li>';
      h += c.back
        ? '<li><button type="button" class="hb" data-v="back" aria-pressed="false"><img src="' + IMG + 'hang-' + c.id + '-back-720.webp" alt=""><span class="vh">Back view</span></button><span class="cap">Back</span></li>'
        : '<li><button type="button" disabled aria-label="Back view, print in revision"><span class="ph">Back print in revision</span></button><span class="cap">Back</span></li>';
      c.det.forEach(function (x, i) {
        h += '<li><button type="button" data-v="d' + i + '" aria-pressed="false"><img src="' + ASSETS + x[0] + '.webp" alt="" loading="lazy"><span class="vh">' + esc(x[2]) + '</span></button><span class="cap">' + esc(x[1]) + '</span></li>';
      });
      return h;
    }
    function faceHTML(c, side) {
      return HOOK + '<img src="' + IMG + "hang-" + c.id + "-" + side + '-1200.webp" srcset="' + IMG + "hang-" + c.id + "-" + side + "-720.webp 720w, " + IMG + "hang-" + c.id + "-" + side + '-1200.webp 1200w" sizes="(max-width: 1000px) 92vw, 680px" width="1200" height="920" alt="' + esc(c.name + " long sleeve on a hanger, " + side) + '" draggable="false">';
    }
    var HOOK = fF.querySelector(".hook").outerHTML;
    function swapTo(c, push) {
      if (c === cur) return;
      var dir = ORDER.indexOf(c.id) > ORDER.indexOf(cur.id) ? 1 : -1;
      cur = c; B.setAttribute("data-cw", c.id);
      if (push && history.pushState) history.pushState({ cw: c.id }, "", SHOP + "p/" + c.slug + "/");
      d.title = c.name + " — Contour Long Sleeve · CONTOUR shop preview";
      $("pTitle").textContent = c.name; $("pSub").textContent = c.sub; $("pDesc").textContent = c.desc;
      $("pFabric").textContent = c.fabric; $("crumbName").textContent = c.name; $("vCode").textContent = c.code + " · " + c.name;
      $$("#cws a").forEach(function (a) { a.setAttribute("aria-current", a.getAttribute("data-cw") === c.id ? "true" : "false"); });
      $("flipBtn").disabled = !c.back;
      $("flipBtn").title = c.back ? "" : "Back print in revision";
      $("backNote").hidden = c.back;
      var go = function () {
        fF.innerHTML = faceHTML(c, "front");
        fB.innerHTML = c.back ? faceHTML(c, "back") : "";
        $("thumbs").innerHTML = thumbsHTML(c);
        flipped = false; hang.classList.add("nofl"); hang.classList.remove("flipped", "showdet"); void hang.offsetWidth; hang.classList.remove("nofl"); $("vSide").textContent = "Front";
        requestAnimationFrame(function () { hang.classList.remove("swapping"); pend.kick(16 * dir); });
      };
      if (RM) go(); else { hang.classList.add("swapping"); setTimeout(go, 260); }
      hideAdded();
    }
    $$("#cws a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault(); swapTo(CW[a.getAttribute("data-cw")], true);
      });
    });
    W.addEventListener("popstate", function () {
      var m = location.pathname.match(/\/p\/([a-z-]+)\/?$/), c = m && bySlug(m[1]);
      if (c) swapTo(c, false);
    });
    $("thumbs").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled) return;
      var v = b.getAttribute("data-v");
      if (v === "front" || v === "back") { hang.classList.remove("showdet"); if ((v === "back") !== flipped) setFlip(v === "back"); else { $("vSide").textContent = flipped ? "Back" : "Front"; paintThumbs(); } }
      else showDet(+v.slice(1));
    });
    $("flipBtn").addEventListener("click", function () { setFlip(!flipped); });
    hang.addEventListener("click", function () { if (hang.classList.contains("showdet")) { hang.classList.remove("showdet"); $("vSide").textContent = flipped ? "Back" : "Front"; paintThumbs(); } else if (cur.back) setFlip(!flipped); else pend.kick(10); });
    hang.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hang.click(); } });
    if (!RM) setTimeout(function () { pend.kick(12); }, 250);

    /* sizes + qty */
    var sizes = $("sizes");
    function pickSize(s) {
      size = s;
      $$("button", sizes).forEach(function (o) { o.setAttribute("aria-pressed", o.textContent === s ? "true" : "false"); });
      var n = $("sizeNote"); n.classList.remove("warn");
      n.textContent = "Size " + s + " · garment chest " + CHART[s][0] + " cm · sleeve " + CHART[s][2] + " cm.";
    }
    $$("button", sizes).forEach(function (b) { b.addEventListener("click", function () { pickSize(b.textContent); }); });
    function syncQty() { $("qVal").textContent = qty; $("addBtn").innerHTML = "Add to bag — " + eurShort(PRICE * qty); }
    $("qMinus").addEventListener("click", function () { qty = Math.max(1, qty - 1); syncQty(); });
    $("qPlus").addEventListener("click", function () { qty = Math.min(9, qty + 1); syncQty(); });
    function hideAdded() { $("added").classList.remove("on"); }
    $("addBtn").addEventListener("click", function () {
      if (!size) {
        var n = $("sizeNote"); n.classList.add("warn"); n.textContent = "Pick a size first, XS to XXL. Not sure? Open the size guide.";
        sizes.classList.remove("shake"); void sizes.offsetWidth; sizes.classList.add("shake"); sizes.querySelector("button").focus(); return;
      }
      cart = load();
      var f = null; cart.forEach(function (i) { if (i.id === cur.id && i.size === size) f = i; });
      if (f) f.qty = Math.min(9, f.qty + qty); else cart.push({ id: cur.id, size: size, qty: qty });
      save(); paintCount(true);
      $("addedTxt").textContent = "Added · " + cur.name + " · " + size + (qty > 1 ? " × " + qty : "");
      $("added").classList.add("on");
      pend.kick(7);
    });
    syncQty();

    /* size guide drawer: chart + fit finder */
    var dr = $("sdraw"), scrim = $("scrim"), opener = null;
    var outside = [$("hud"), d.querySelector("main"), $("foot")];
    function openDr(tab) {
      opener = d.activeElement; dr.classList.add("open"); scrim.classList.add("open"); dr.setAttribute("aria-hidden", "false");
      outside.forEach(function (el) { if (el) el.inert = true; }); B.style.overflow = "hidden";
      setTab(tab || "chart"); $("sdClose").focus();
    }
    function closeDr() {
      if (!dr.classList.contains("open")) return;
      dr.classList.remove("open"); scrim.classList.remove("open"); dr.setAttribute("aria-hidden", "true");
      outside.forEach(function (el) { if (el) el.inert = false; }); B.style.overflow = "";
      if (opener && opener.focus) opener.focus();
    }
    function setTab(t) {
      $$(".tabs button", dr).forEach(function (b) { var on = b.getAttribute("data-tab") === t; b.setAttribute("aria-selected", on ? "true" : "false"); });
      $("tabChart").hidden = t !== "chart"; $("tabFit").hidden = t !== "fit";
    }
    $$(".tabs button", dr).forEach(function (b) { b.addEventListener("click", function () { setTab(b.getAttribute("data-tab")); }); });
    $("sgBtn").addEventListener("click", function () { openDr("chart"); });
    $("ffBtn").addEventListener("click", function () { openDr("fit"); });
    $("sdClose").addEventListener("click", closeDr); scrim.addEventListener("click", closeDr);
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDr(); });
    var ease = 8, rec = null, ffChest = $("ffChest"), ffOut = $("ffOut"), ffUse = $("ffUse"), ffScale = $("ffScale");
    $$("#ffEase button").forEach(function (b) {
      b.addEventListener("click", function () { ease = +b.getAttribute("data-ease"); $$("#ffEase button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); ffCalc(); });
    });
    function ffCalc() {
      var v = parseFloat(String(ffChest.value).replace(",", "."));
      var spans = $$("span", ffScale);
      $$("button", sizes).forEach(function (o) { o.classList.remove("rec"); });
      $$(".chart tbody tr").forEach(function (r) { r.classList.remove("rec"); });
      if (!v || v < 70 || v > 150) {
        rec = null; ffUse.hidden = true; ffScale.classList.remove("has"); spans.forEach(function (s) { s.classList.remove("on"); });
        ffOut.textContent = v ? "Enter a chest between 70 and 150 cm." : "Enter your chest and we’ll read it against the garment chart.";
        return;
      }
      var want = v + ease, pick = null;
      for (var k = 0; k < SIZES.length; k++) if (CHART[SIZES[k]][0] >= want) { pick = SIZES[k]; break; }
      var over = !pick; if (over) pick = "XXL";
      rec = pick; var idx = SIZES.indexOf(pick);
      spans.forEach(function (s, j) { s.classList.toggle("on", j === idx); });
      ffScale.querySelector("i").style.left = ((idx + .5) / SIZES.length * 100) + "%"; ffScale.classList.add("has");
      $$("button", sizes)[idx].classList.add("rec");
      $$(".chart tbody tr")[idx].classList.add("rec");
      var room = CHART[pick][0] - v;
      ffOut.innerHTML = over
        ? "Above our chart: <b>XXL</b> is the largest size (garment chest 136 cm), it will sit closer than you asked."
        : "<b>Size " + pick + "</b> · garment chest " + CHART[pick][0] + " cm, about " + (Math.round(room * 2) / 2) + " cm of room on your " + v + " cm. Sleeve on " + pick + ": " + CHART[pick][2] + " cm.";
      ffUse.hidden = false; ffUse.textContent = "Use size " + pick;
    }
    ffChest.addEventListener("input", ffCalc);
    ffUse.addEventListener("click", function () { if (rec) { pickSize(rec); closeDr(); $("addBtn").focus(); } });
  }

  /* ================= BAG + CHECKOUT ================= */
  var state = { step: 1, ship: "standard", promo: false };
  function totals() {
    var sub = cart.reduce(function (a, i) { return a + i.qty * PRICE; }, 0), disc = state.promo ? Math.round(sub * 10) / 100 : 0;
    var ship = !cart.length ? 0 : state.ship === "express" ? EXP : (sub - disc >= FREE_OVER ? 0 : STD);
    return { sub: sub, disc: disc, ship: ship, total: sub - disc + ship };
  }
  function itemRow(it, idx, edit) {
    var c = CW[it.id];
    return '<div class="item"><a class="th" href="' + SHOP + 'p/' + c.slug + '/" tabindex="-1" aria-hidden="true"><img src="' + ASSETS + c.id + '-t-front.webp" alt=""></a><div style="flex:1;min-width:0"><div class="n"><a href="' + SHOP + 'p/' + c.slug + '/">' + esc(c.name) + '</a></div><div class="m cap">Contour LS · ' + c.code + ' · Size ' + it.size + (edit ? "" : " · Qty " + it.qty) + '</div>'
      + (edit ? '<div class="ctl"><span class="miniqty"><button type="button" data-dec="' + idx + '" aria-label="Decrease quantity">−</button><span>' + it.qty + '</span><button type="button" data-inc="' + idx + '" aria-label="Increase quantity">+</button></span><button class="remove" type="button" data-rem="' + idx + '">Remove</button></div>' : "")
      + '</div><div class="p">' + eur(it.qty * PRICE) + '</div></div>';
  }
  function renderBag() {
    if (page !== "bag") return;
    $("bagList").innerHTML = cart.length ? cart.map(function (it, i) { return itemRow(it, i, true); }).join("")
      : '<div class="empty"><div class="t">Bag’s empty</div><p>No summit yet. Pick a colourway and a size and it’ll show up here.</p><a class="go" href="' + SHOP + 'collection/">Shop Expedition 01 <span aria-hidden="true">→</span></a></div>';
    $("bagExtras").hidden = !cart.length;
    var t = totals(), eff = t.sub - t.disc;
    $("sumSub").textContent = eur(t.sub);
    $("sumDiscRow").hidden = !state.promo || !cart.length;
    $("sumDisc").textContent = "−" + eur(t.disc);
    $("sumShip").textContent = !cart.length ? "—" : (t.ship === 0 ? "Free" : eur(t.ship));
    $("sumTotal").textContent = eur(t.total);
    $("shipFill").style.width = Math.min(100, eff / FREE_OVER * 100) + "%";
    $("shipMsg").textContent = eff >= FREE_OVER ? "Free standard shipping unlocked" : eur(FREE_OVER - eff) + " away from free standard shipping (rates to confirm)";
    $("stdPrice").textContent = eff >= FREE_OVER ? "Free" : eur(STD);
    $("expPrice").textContent = eur(EXP);
    $("stdNote").textContent = "Free over " + eurShort(FREE_OVER) + " · rate to confirm";
    var cta = $("dCta"), s = state.step;
    cta.disabled = s === 1 && !cart.length;
    cta.textContent = s === 1 ? (cart.length ? "Checkout — " + eur(t.total) : "Your bag is empty") : s === 2 ? "Continue to payment" : "Pay " + eur(t.total) + " (test)";
    $("sumN").textContent = count() + " item" + (count() === 1 ? "" : "s");
  }
  if (page === "bag") {
    var WPX = [50, 150, 250, 350], WPY = [42, 30, 18, 6];
    var climb = function (n) {
      d.querySelector("#elevClip rect").setAttribute("width", WPX[n - 1]);
      var me = $("elevMe"); me.style.left = (WPX[n - 1] / 4) + "%"; me.style.top = (WPY[n - 1] / 56 * 100) + "%";
      $$(".elev .wp").forEach(function (w, i) { w.classList.toggle("done", i < n); });
      $$("#steps li").forEach(function (li, i) { li.classList.toggle("done", i < n - 1); if (i === n - 1) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
    };
    var goStep = function (n, focus) {
      state.step = n;
      var tt = $("toast"); if (tt) tt.classList.remove("show");
      [1, 2, 3, 4].forEach(function (i) { $("p" + i).hidden = i !== n; });
      $("sumc").hidden = n === 4;
      $("bagG").classList.toggle("solo", n === 4);
      $("dBack").hidden = !(n === 2 || n === 3);
      climb(n); renderBag();
      if (focus) { var h = $("p" + n).querySelector("h2,.big"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } W.scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }); }
    };
    var valid = function (form) {
      var ok = true, first = null;
      $$(".field", form).forEach(function (f) {
        var inp = f.querySelector("input"), bad = false; if (!inp) return;
        var val = inp.value.trim();
        if (f.hasAttribute("data-req") && !val) bad = true;
        if (f.hasAttribute("data-email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) bad = true;
        if (f.hasAttribute("data-card") && val.replace(/\D/g, "") !== "4242424242424242") bad = true;
        if (f.hasAttribute("data-cvc") && !/^\d{3,4}$/.test(val)) bad = true;
        if (f.hasAttribute("data-exp")) {
          var m = val.replace(/\D/g, "");
          if (m.length !== 4) bad = true;
          else { var mm = +m.slice(0, 2), yy = 2000 + +m.slice(2), now = new Date(); if (mm < 1 || mm > 12 || yy < now.getFullYear() || (yy === now.getFullYear() && mm < now.getMonth() + 1)) bad = true; }
        }
        f.classList.toggle("bad", bad); inp.setAttribute("aria-invalid", bad ? "true" : "false");
        if (bad) { ok = false; if (!first) first = inp; }
      });
      if (first) first.focus();
      return ok;
    };
    $("bagList").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.inc != null) { var i = cart[+b.dataset.inc]; i.qty = Math.min(9, i.qty + 1); }
      else if (b.dataset.dec != null) { var j = +b.dataset.dec; if (--cart[j].qty < 1) cart.splice(j, 1); }
      else if (b.dataset.rem != null) cart.splice(+b.dataset.rem, 1);
      save(); renderBag();
    });
    $("promoBtn").addEventListener("click", function () {
      var val = $("promoInput").value.trim().toUpperCase(), m = $("promoMsg");
      if (val === "SUMMIT10") { state.promo = true; m.className = "msg good"; m.textContent = "SUMMIT10 applied — 10% off."; }
      else { state.promo = false; m.className = "msg"; m.textContent = val ? "That code isn’t on the route map. Try SUMMIT10." : "Type a code first."; }
      renderBag();
    });
    $("promoInput").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("promoBtn").click(); } });
    $$('input[name="ship"]').forEach(function (r) {
      r.addEventListener("change", function () {
        state.ship = r.value;
        $$(".radio").forEach(function (c) { c.classList.toggle("sel", c.querySelector("input").checked); });
        renderBag();
      });
    });
    $$("form").forEach(function (f) { f.addEventListener("submit", function (e) { e.preventDefault(); $("dCta").click(); }); });
    $("dBack").addEventListener("click", function () { goStep(Math.max(1, state.step - 1), true); });
    var seq = 1042;
    $("dCta").addEventListener("click", function () {
      if (state.step === 1) { if (!cart.length) return; goStep(2, true); }
      else if (state.step === 2) { if (valid($("detailsForm"))) goStep(3, true); else toast("A few fields need fixing"); }
      else if (state.step === 3) {
        if (!valid($("payForm"))) { toast("Use the test card 4242 4242 4242 4242"); return; }
        seq++;
        $("orderNo").textContent = "Order CTR-" + seq + " · preview";
        var nm = $("fName").value.trim();
        $("confirmText").textContent = (nm ? "Thanks, " + nm.split(" ")[0] + ". " : "") + "In the real shop, the confirmation and tracking would land in your inbox from here. This was a preview order: nothing was charged and nothing was sent.";
        $("confirmItems").innerHTML = cart.map(function (it, i) { return itemRow(it, i, false); }).join("") + '<div class="sum total"><span class="cap">Paid (test)</span><b>' + eur(totals().total) + "</b></div>";
        cart = []; state.promo = false; $("promoInput").value = ""; $("promoMsg").textContent = ""; save();
        goStep(4, true);
      }
    });
    $("pNum").addEventListener("input", function () {
      var v = this.value.replace(/\D/g, "").slice(0, 16);
      this.value = v.replace(/(.{4})/g, "$1 ").trim();
      $("cbNum").textContent = this.value || "•••• •••• •••• ••••";
    });
    $("pExp").addEventListener("input", function () {
      var v = this.value.replace(/\D/g, "").slice(0, 4);
      this.value = v.length > 2 ? v.slice(0, 2) + " / " + v.slice(2) : v;
      $("cbExp").textContent = this.value || "MM / YY";
    });
    $("pName").addEventListener("input", function () { $("cbName").textContent = this.value.trim().toUpperCase() || "—"; });
    goStep(1, false);
  }
})();
