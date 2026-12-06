(function () {
  var CTX = "hksarg-hub:context";
  var TICK_PREFIX = "hksarg-hub:ticks:";
  var GAP_KEY = "hksarg-hub:gap-table";
  var QUIZ_PREFIX = "hksarg-hub:quiz:";
  var MAX_FIND = 200;
  var MAX_FROM = 500;
  var MAX_LABEL = 90;

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw || raw.length > 200000) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (err) {
      return fallback;
    }
  }

  function allow(value, pattern) {
    var text = String(value || "");
    return pattern.test(text) ? text : "";
  }

  (function dropTrackParam() {
    var params = new URLSearchParams(location.search);
    if (!params.has("track")) return;
    params.delete("track");
    var query = params.toString();
    history.replaceState(null, "", location.pathname + (query ? "?" + query : "") + location.hash);
  })();

  // Soft-reload when HTML is stuck in a CDN/browser cache with old ?v= asset links.
  // Fetches build-id.txt with cache:no-store; on mismatch, navigates with ?_hub=<id>.
  (function refreshIfStaleBuild() {
    var body = document.body;
    if (!body) return;
    var local = body.getAttribute("data-hub-build") || "";
    if (!/^[0-9a-f]{12}$/.test(local)) return;
    var params = new URLSearchParams(location.search);
    if (params.get("_hub") === local) {
      params.delete("_hub");
      var cleaned = params.toString();
      history.replaceState(null, "", location.pathname + (cleaned ? "?" + cleaned : "") + location.hash);
      return;
    }
    var root = body.getAttribute("data-search-root") || "";
    fetch(root + "build-id.txt?_=" + Date.now(), { cache: "no-store" })
      .then(function (res) { return res.ok ? res.text() : ""; })
      .then(function (remote) {
        remote = String(remote || "").trim();
        if (!/^[0-9a-f]{12}$/.test(remote) || remote === local) return;
        var next = new URL(location.href);
        if (next.searchParams.get("_hub") === remote) return;
        next.searchParams.set("_hub", remote);
        location.replace(next.toString());
      })
      .catch(function () {});
  })();

  function qs() {
    var params = new URLSearchParams(location.search);
    return {
      role: allow(params.get("role"), /^[1-5]$/),
      sdlc: allow(params.get("sdlc"), /^0[1-9]$/),
      need: allow(params.get("need"), /^[a-z][a-z0-9_-]{0,31}$/),
      tier: allow(params.get("tier"), /^[123]$/),
      mod: allow(params.get("mod"), /^(shall|should|may)$/)
    };
  }

  var filters = qs();
  var role = filters.role;

  var roleNames = {
    "1": "Elevated end user",
    "2": "System / LAN administrator",
    "3": "Application developer",
    "4": "IT security administrator / unit",
    "5": "Management support"
  };

  var sdlcNames = {
    "01": "Project initiation",
    "02": "Design",
    "03": "Procurement",
    "04": "Build/Implementation",
    "05": "Testing",
    "06": "Go-live",
    "07": "Operations",
    "08": "Change",
    "09": "Decommissioning"
  };

  function isSourceLink(href) {
    return !!href && href.indexOf("core4/") !== -1;
  }

  function safeInternalHref(href) {
    if (!href) return "";
    var value = String(href).trim();
    if (!value || value.length > MAX_FROM) return "";
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value) || value.indexOf("//") === 0) return "";
    if (value.indexOf("\\") !== -1 || /%2e%2e/i.test(value)) return "";
    try {
      var url = new URL(value, location.href);
      if (url.protocol !== "http:" && url.protocol !== "https:" && url.protocol !== "file:") return "";
      if (url.username || url.password) return "";
      if (!/\.html$/i.test(url.pathname)) return "";
      if (url.protocol === "file:") {
        // file:// origins vary by browser; keep a same-folder relative target only.
        if (/^(?:\.\/|\.\.\/|[A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]+\.html(?:[?#].*)?$/.test(value) ||
            /^\/(?:[A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]+\.html(?:[?#].*)?$/.test(value)) {
          return value;
        }
        return "";
      }
      if (url.origin !== location.origin) return "";
      return url.pathname + url.search + url.hash;
    } catch (err) {
      return "";
    }
  }

  function safeReturn(href) {
    return safeInternalHref(href);
  }

  function placeLabel(item) {
    var heading = document.querySelector("main h1");
    var page = heading ? heading.textContent.replace(/\s+/g, " ").trim() : "previous page";
    if (item) {
      var code = item.querySelector(".id-code");
      if (code && code.textContent.trim()) return (page + " · " + code.textContent.trim()).slice(0, 90);
    }
    if (location.hash) {
      var here = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (here) {
        var clause = here.querySelector("h2, h3");
        if (!clause && /^H[1-6]$/.test(here.tagName)) clause = here;
        if (clause && clause.textContent.trim()) return clause.textContent.replace(/\s+/g, " ").trim().slice(0, 90);
      }
    }
    return page.slice(0, 90);
  }

  document.querySelectorAll("a[href]").forEach(function (anchor) {
    var href = anchor.getAttribute("href");
    if (!isSourceLink(href)) return;
    var item = anchor.closest(".item");
    var retHash = item && item.id ? "#" + item.id : location.hash;
    var ret = location.pathname + location.search + retHash;
    if (!safeReturn(ret)) return;
    try {
      var url = new URL(href, location.href);
      url.searchParams.set("from", ret);
      url.searchParams.set("fromLabel", placeLabel(item));
      anchor.setAttribute("href", url.pathname + url.search + url.hash);
    } catch (err) {}
  });

  document.querySelectorAll("form.launcher").forEach(function (form) {
    if (!role) return;
    var roleInput = form.querySelector('input[name="role"][value="' + role + '"]');
    if (roleInput) roleInput.checked = true;
  });

  var banner = document.querySelector("[data-context-banner]");
  if (banner && (role || filters.sdlc || filters.need)) {
    var bits = [];
    if (role && roleNames[role]) bits.push(roleNames[role]);
    if (filters.sdlc) bits.push(sdlcNames[filters.sdlc] || "Stage " + filters.sdlc);
    if (filters.need) bits.push(filters.need);
    banner.textContent = "Filter in the link: " + bits.join(" · ") + ". Optional ticks on this page are stored only in this browser.";
  }

  document.querySelectorAll(".role-card").forEach(function (card) {
    if (role && card.getAttribute("data-role") === role) card.classList.add("is-selected");
  });

  var roleJump = document.getElementById("role-jump");
  if (roleJump && role) {
    var roleLabel = roleJump.querySelector("span");
    if (roleLabel && roleNames[role]) {
      roleLabel.textContent = roleNames[role] + ". S17, then G3, then App C.";
    }
  }

  var pageId = document.body.getAttribute("data-page-id") || "page";
  var tickKey = TICK_PREFIX + pageId;
  var ticks = readJson(tickKey, {});

  function countTicks() {
    var boxes = document.querySelectorAll("[data-tick]");
    var visible = 0;
    var done = 0;
    boxes.forEach(function (box) {
      var item = box.closest(".item");
      if (item && item.offsetParent === null) return;
      visible += 1;
      if (box.checked) done += 1;
    });
    var readout = document.querySelector("[data-progress-readout]");
    if (readout && boxes.length) {
      readout.textContent = done + " of " + boxes.length + " optional ticks on this page are marked in this browser.";
    }
    return { done: done, visible: visible };
  }

  function persistTicks() {
    try {
      localStorage.setItem(tickKey, JSON.stringify(ticks));
    } catch (err) {}
    countTicks();
  }

  document.querySelectorAll("[data-tick]").forEach(function (box) {
    var id = box.getAttribute("data-tick");
    box.checked = !!ticks[id];
    box.addEventListener("change", function () {
      if (box.checked) ticks[id] = true;
      else delete ticks[id];
      persistTicks();
    });
  });
  countTicks();

  var list = document.querySelector("[data-checklist]");
  document.querySelectorAll("[data-filter]").forEach(function (button) {
    button.addEventListener("click", function () {
      var mode = button.getAttribute("data-filter");
      document.querySelectorAll("[data-filter]").forEach(function (other) {
        other.setAttribute("aria-pressed", other === button ? "true" : "false");
      });
      if (!list) return;
      list.classList.remove("is-filtered-flag", "is-filtered-shall");
      if (mode === "flag") list.classList.add("is-filtered-flag");
      if (mode === "shall") list.classList.add("is-filtered-shall");
      countTicks();
    });
  });

  document.querySelectorAll("[data-action='print']").forEach(function (button) {
    button.addEventListener("click", function () { window.print(); });
  });

  document.querySelectorAll("[data-action='clear-ticks']").forEach(function (button) {
    button.addEventListener("click", function () {
      if (!window.confirm("Clear optional ticks on this page in this browser?")) return;
      ticks = {};
      document.querySelectorAll("[data-tick]").forEach(function (box) { box.checked = false; });
      persistTicks();
    });
  });

  document.querySelectorAll("[data-action='expand']").forEach(function (button) {
    button.addEventListener("click", function () {
      var open = button.getAttribute("data-open") !== "false";
      document.querySelectorAll("main details.day").forEach(function (day) { day.open = open; });
    });
  });

  window.addEventListener("beforeprint", function () {
    document.querySelectorAll("details").forEach(function (details) {
      details.dataset.wasOpen = details.open ? "1" : "0";
      details.open = true;
    });
  });
  window.addEventListener("afterprint", function () {
    document.querySelectorAll("details").forEach(function (details) {
      if (details.dataset.wasOpen === "0") details.open = false;
    });
  });

  var gapBody = document.querySelector("#gap-table tbody");
  function gapRows() {
    if (!gapBody) return [];
    return Array.prototype.map.call(gapBody.querySelectorAll("tr"), function (row) {
      return Array.prototype.map.call(row.querySelectorAll("td"), function (cell) {
        return cell.textContent || "";
      });
    });
  }
  function writeGap(rows) {
    if (!gapBody) return;
    gapBody.innerHTML = "";
    rows.forEach(addGapRow);
  }
  function plainText(value) {
    return String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, 2000);
  }

  function bindGapCell(cell) {
    cell.contentEditable = "true";
    cell.addEventListener("input", function () {
      if (cell.querySelector("*")) cell.textContent = cell.textContent || "";
      saveGap();
    });
    cell.addEventListener("paste", function (event) {
      event.preventDefault();
      var text = "";
      try {
        text = (event.clipboardData || window.clipboardData).getData("text/plain") || "";
      } catch (err) {}
      text = plainText(text);
      if (document.queryCommandSupported && document.queryCommandSupported("insertText")) {
        document.execCommand("insertText", false, text);
      } else {
        cell.textContent = (cell.textContent || "") + text;
      }
      saveGap();
    });
  }

  function addGapRow(values) {
    var row = document.createElement("tr");
    for (var i = 0; i < 5; i += 1) {
      var cell = document.createElement("td");
      cell.textContent = values && values[i] ? plainText(values[i]) : "";
      bindGapCell(cell);
      row.appendChild(cell);
    }
    gapBody.appendChild(row);
  }
  function saveGap() {
    try { localStorage.setItem(GAP_KEY, JSON.stringify(gapRows())); } catch (err) {}
  }
  if (gapBody) {
    var existing = readJson(GAP_KEY, null);
    function bindExisting() {
      gapBody.querySelectorAll("td").forEach(bindGapCell);
    }
    if (Array.isArray(existing) && existing.length) {
      writeGap(existing.filter(Array.isArray).map(function (row) {
        return Array.isArray(row) ? row.slice(0, 5).map(plainText) : [];
      }).slice(0, 100));
    } else if (!gapBody.querySelector("tr")) {
      addGapRow(); addGapRow(); addGapRow(); addGapRow();
    } else {
      bindExisting();
    }
    var addBtn = document.querySelector("[data-action='add-gap']");
    if (addBtn) addBtn.addEventListener("click", function () { addGapRow(); saveGap(); });
    var clearGap = document.querySelector("[data-action='clear-gap']");
    if (clearGap) {
      clearGap.addEventListener("click", function () {
        if (!window.confirm("Clear the gap table stored in this browser?")) return;
        writeGap([[], [], [], []]);
        try { localStorage.removeItem(GAP_KEY); } catch (err) {}
      });
    }
    var csvBtn = document.querySelector("[data-action='csv-gap']");
    if (csvBtn) {
      csvBtn.addEventListener("click", function () {
        function cell(value) {
          var text = String(value || "").replace(/\r?\n/g, " ").trim();
          if (/[",]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
          return text;
        }
        var lines = [["Control", "Evidence", "Gap", "Owner", "Due"].join(",")];
        gapRows().forEach(function (row) {
          lines.push(row.map(cell).join(","));
        });
        var blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
        var link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "gap-table.csv";
        link.click();
        setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
      });
    }
  }

  var matrix = document.getElementById("appc-matrix");
  if (matrix) {
    var sectionFilter = document.getElementById("appc-section");
    function applyMatrix() {
      var mode = document.querySelector("[data-tier-filter][aria-pressed='true']");
      // Tier 3 includes every Tier 2 Appendix C control, then Tier 3-only rows.
      var tier = mode ? mode.getAttribute("data-tier-filter") : "3";
      var section = sectionFilter ? sectionFilter.value : "all";
      // Tier 2 filter: hide the "Tier 3 only" column. Tier 3 filter keeps both.
      matrix.classList.toggle("is-tier2-view", tier === "2");
      matrix.querySelectorAll("tbody tr").forEach(function (row) {
        var show = true;
        var hasTier2 = row.getAttribute("data-tier2") === "1";
        var hasTier3 = row.getAttribute("data-tier3") === "1";
        if (tier === "2" && !hasTier2) show = false;
        if (tier === "3" && !(hasTier2 || hasTier3)) show = false;
        if (section !== "all" && row.getAttribute("data-section") !== section) show = false;
        row.classList.toggle("is-hidden", !show);
      });
    }
    document.querySelectorAll("[data-tier-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        document.querySelectorAll("[data-tier-filter]").forEach(function (other) {
          other.setAttribute("aria-pressed", other === button ? "true" : "false");
        });
        applyMatrix();
      });
    });
    if (sectionFilter) sectionFilter.addEventListener("change", applyMatrix);
    applyMatrix();
  }

  var indexFilter = document.getElementById("page-filter");
  if (indexFilter) {
    indexFilter.addEventListener("input", function () {
      var query = indexFilter.value.trim().toLowerCase();
      document.querySelectorAll("[data-index-item]").forEach(function (item) {
        var hay = (item.textContent || "").toLowerCase();
        item.hidden = query && hay.indexOf(query) === -1;
      });
    });
  }

  if (window.matchMedia("(max-width: 900px)").matches) {
    var drawer = document.querySelector(".sidenav");
    if (drawer && drawer.tagName === "DETAILS") drawer.open = false;
  }

  (function installPageFloat() {
    // 3.1.3 / ISLH-11: floating control to return to the previous page or the top.
    var dock = document.createElement("div");
    dock.className = "page-float return-float no-print";
    dock.setAttribute("role", "navigation");
    dock.setAttribute("aria-label", "Page navigation");

    function prefersReducedMotion() {
      try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (err) {
        return false;
      }
    }

    var topBtn = document.createElement("button");
    topBtn.type = "button";
    topBtn.className = "page-float-btn page-float-top";
    topBtn.setAttribute("aria-label", "Back to top of page");
    topBtn.innerHTML =
      '<span class="page-float-icon" aria-hidden="true">↑</span>' +
      '<span class="page-float-text">Top</span>';
    topBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      try {
        var skip = document.querySelector(".skip, #main, main h1, h1");
        if (skip && skip.focus) skip.focus({ preventScroll: true });
      } catch (err) {}
    });

    function sameOriginReferrer() {
      try {
        if (!document.referrer) return null;
        var ref = new URL(document.referrer);
        if (ref.origin !== location.origin) return null;
        var here = location.pathname + location.search + location.hash;
        var there = ref.pathname + ref.search + ref.hash;
        if (there === here) return null;
        return ref;
      } catch (err) {
        return null;
      }
    }

    var fromParams = new URLSearchParams(location.search);
    var fromHref = safeReturn(fromParams.get("from") || "");
    var backControl = null;

    if (fromHref) {
      var fromLabel = (fromParams.get("fromLabel") || "where you were")
        .replace(/[\u0000-\u001f\u007f]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, MAX_LABEL) || "where you were";
      backControl = document.createElement("a");
      backControl.className = "page-float-btn page-float-back";
      backControl.href = fromHref;
      backControl.setAttribute("aria-label", "Back to " + fromLabel);
      backControl.innerHTML =
        '<span class="page-float-kicker">Back</span>' +
        '<span class="page-float-label"></span>';
      backControl.querySelector(".page-float-label").textContent = fromLabel;
    } else if (sameOriginReferrer()) {
      backControl = document.createElement("button");
      backControl.type = "button";
      backControl.className = "page-float-btn page-float-back";
      backControl.setAttribute("aria-label", "Return to previous page");
      backControl.innerHTML =
        '<span class="page-float-icon" aria-hidden="true">←</span>' +
        '<span class="page-float-text">Back</span>';
      backControl.addEventListener("click", function () { history.back(); });
    }

    // Top sits above Back so Back stays nearest the bottom edge for thumb reach.
    dock.appendChild(topBtn);
    if (backControl) dock.appendChild(backControl);
    document.body.appendChild(dock);

    function syncTopState() {
      var atTop = window.scrollY < 40;
      topBtn.disabled = atTop;
      topBtn.setAttribute("aria-disabled", atTop ? "true" : "false");
      dock.classList.toggle("is-at-top", atTop);
    }
    syncTopState();
    window.addEventListener("scroll", syncTopState, { passive: true });
  })();

  document.querySelectorAll("[data-aid-filter]").forEach(function (button) {
    button.addEventListener("click", function () {
      var mode = button.getAttribute("data-aid-filter");
      var root = document.querySelector("[data-aid-root]");
      document.querySelectorAll("[data-aid-filter]").forEach(function (other) {
        other.setAttribute("aria-pressed", other === button ? "true" : "false");
      });
      if (!root) return;
      root.classList.remove("is-aid-shall", "is-aid-flag");
      if (mode === "shall") root.classList.add("is-aid-shall");
      if (mode === "flag") root.classList.add("is-aid-flag");
    });
  });

  // Checklist pages: Current-staff-style filters for scenario cards and table rows.
  (function checklistFilters() {
    var checklistForm = document.getElementById("checklist-launcher");
    if (!checklistForm && !document.querySelector("[data-checklist-index]") && !document.querySelector(".scenario-page-body")) {
      return;
    }
    if (checklistForm) {
      ["role", "sdlc", "need", "tier", "mod"].forEach(function (name) {
        var field = checklistForm.querySelector('[name="' + name + '"]');
        if (field && filters[name]) field.value = filters[name];
      });
    }

    function listed(values, selected) {
      if (!selected) return true;
      if (!values || !values.length) return false;
      return values.indexOf("all") !== -1 || values.indexOf(selected) !== -1;
    }

    function tokens(value) {
      return String(value || "").trim().split(/\s+/).filter(Boolean);
    }

    function activeFilter() {
      return !!(filters.role || filters.sdlc || filters.need || filters.tier || filters.mod);
    }

    function appendFilters(href) {
      try {
        var url = new URL(href, location.href);
        ["role", "sdlc", "need", "tier", "mod"].forEach(function (name) {
          if (filters[name]) url.searchParams.set(name, filters[name]);
          else url.searchParams.delete(name);
        });
        return url.pathname + url.search + url.hash;
      } catch (err) {
        return href;
      }
    }

    var readout = document.querySelector("[data-checklist-filter-readout]");
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-checklist-index] .checklist-card"));
    if (cards.length) {
      var shown = 0;
      cards.forEach(function (card) {
        var ok = listed(tokens(card.getAttribute("data-roles")), filters.role)
          && listed(tokens(card.getAttribute("data-sdlc")), filters.sdlc)
          && listed(tokens(card.getAttribute("data-needs")), filters.need)
          && listed(tokens(card.getAttribute("data-tiers")), filters.tier);
        if (filters.mod) {
          ok = ok && tokens(card.getAttribute("data-mods")).indexOf(filters.mod) !== -1;
        }
        card.hidden = !ok;
        card.classList.toggle("is-filtered-out", !ok);
        if (ok) {
          shown += 1;
          card.setAttribute("href", appendFilters(card.getAttribute("href")));
        }
      });
      if (readout) {
        readout.textContent = activeFilter()
          ? ("Showing " + shown + " of " + cards.length + " scenarios for this filter.")
          : ("Showing all " + cards.length + " scenarios. Choose filters and Show matches to narrow the list.");
      }
    }

    var checklistRoot = document.querySelector("[data-checklist].scenario-page-body");
    if (checklistRoot) {
      var rows = Array.prototype.slice.call(checklistRoot.querySelectorAll("tr.item"));
      var visible = 0;
      rows.forEach(function (row) {
        var ok = true;
        if (filters.mod && row.getAttribute("data-modality") !== filters.mod) ok = false;
        // Tier 1: hide Appendix C-only extras. Tier 2/3 and unset: keep all rows.
        if (filters.tier === "1" && row.getAttribute("data-flag") === "1") ok = false;
        row.hidden = !ok;
        row.classList.toggle("is-filtered-out", !ok);
        if (ok) visible += 1;
      });
      if (readout) {
        readout.textContent = activeFilter()
          ? ("Showing " + visible + " of " + rows.length + " items for this filter. Tier 1 hides Appendix C extras.")
          : ("Showing all " + rows.length + " items. Choose filters and Show matches to narrow the table.");
      }
      // Hide empty subsection tables when every row is filtered out.
      checklistRoot.querySelectorAll(".checklist-table-wrap").forEach(function (wrap) {
        var any = wrap.querySelector("tr.item:not([hidden])");
        wrap.hidden = !any;
        var section = wrap.closest(".scenario-sub");
        if (section) section.hidden = !any;
      });
    }

    document.querySelectorAll(".scenario-nav a, a[href*='scenario-checklists']").forEach(function (link) {
      var href = link.getAttribute("href");
      if (!href || href.indexOf("scenario-checklists") === -1) return;
      link.setAttribute("href", appendFilters(href));
    });
  })();

  var launcherNode = document.getElementById("launcher-data");
  var launcherRoot = document.getElementById("launcher-results");
  if (launcherNode && launcherRoot) {
    var catalogue = [];
    try {
      var parsedCatalogue = JSON.parse(launcherNode.textContent);
      if (Array.isArray(parsedCatalogue)) catalogue = parsedCatalogue;
    } catch (err) {
      catalogue = [];
    }
    var cssHref = document.querySelector('link[rel="stylesheet"]').getAttribute("href") || "";
    var prefix = cssHref.replace(/assets\/css\/hub\.css.*$/, "");
    document.querySelectorAll("form.launcher").forEach(function (form) {
      ["role", "sdlc", "need", "tier", "mod"].forEach(function (name) {
        var field = form.querySelector('[name="' + name + '"]');
        if (field && filters[name]) field.value = filters[name];
      });
    });
    function listed(values, selected) {
      if (!selected) return true;
      if (!values || !values.length) return false;
      return values.indexOf("all") !== -1 || values.indexOf(selected) !== -1;
    }
    var matched = catalogue.filter(function (row) {
      if (!listed(row.roles, filters.role)) return false;
      if (!listed(row.sdlc, filters.sdlc)) return false;
      if (!listed(row.needs, filters.need)) return false;
      if (!listed(row.tiers, filters.tier)) return false;
      if (filters.mod && row.mod && row.mod !== filters.mod) return false;
      return true;
    });
    var order = ["Decision aid", "SDLC pack", "Enquiry Q&A", "Source"];
    var seen = {};
    launcherRoot.innerHTML = "";
    var heading = document.createElement("h2");
    var active = ["role", "sdlc", "need", "tier", "mod"].some(function (name) { return filters[name]; });
    heading.textContent = active ? "Matches for this filter" : "Cross-section — narrow it with role, stage, or need";
    launcherRoot.appendChild(heading);
    order.forEach(function (kind) {
      var groupRows = [];
      matched.forEach(function (row) {
        if (row.kind !== kind) return;
        var key = kind + "|" + row.href;
        if (seen[key]) return;
        seen[key] = true;
        groupRows.push(row);
      });
      if (!active && kind === "Decision aid") groupRows = groupRows.slice(0, 8);
      if (!active && kind === "Enquiry Q&A") groupRows = groupRows.slice(0, 4);
      if (!active && kind === "Source") groupRows = groupRows.slice(0, 6);
      var block = document.createElement("section");
      block.className = "result-group";
      var title = document.createElement("h3");
      title.textContent = kind;
      block.appendChild(title);
      if (!groupRows.length) {
        var empty = document.createElement("p");
        empty.textContent = "No matches in this group.";
        block.appendChild(empty);
      } else {
        var list = document.createElement("ul");
        list.className = "result-list";
        groupRows.forEach(function (row) {
          var item = document.createElement("li");
          var kindLabel = document.createElement("span");
          kindLabel.className = "result-kind";
          kindLabel.textContent = row.mod ? row.mod : kind;
          var link = document.createElement("a");
          var target = safeInternalHref(prefix + String(row.href || ""));
          if (!target) return;
          link.href = target;
          link.textContent = String(row.title || "");
          item.appendChild(kindLabel);
          item.appendChild(link);
          if (row.detail) {
            item.appendChild(document.createTextNode(" — " + row.detail));
          }
          list.appendChild(item);
        });
        block.appendChild(list);
      }
      launcherRoot.appendChild(block);
    });
  }

  (function highlightFind() {
    var params = new URLSearchParams(location.search);
    var query = (params.get("find") || "").replace(/\s+/g, " ").trim().slice(0, MAX_FIND);
    if (query.length < 2) return;
    var focusOcc = parseInt(params.get("n") || "1", 10);
    if (!isFinite(focusOcc) || focusOcc < 1) focusOcc = 1;
    var root = document.querySelector(".policy-text");
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [];
    var raw = "";
    var current;
    while ((current = walker.nextNode())) {
      nodes.push({ node: current, start: raw.length });
      raw += current.nodeValue;
    }
    var norm = "";
    var map = [];
    var spaced = false;
    for (var i = 0; i < raw.length; i++) {
      if (/\s/.test(raw.charAt(i))) {
        if (!spaced && norm.length) {
          norm += " ";
          map.push(i);
          spaced = true;
        }
        continue;
      }
      spaced = false;
      norm += raw.charAt(i);
      map.push(i);
    }
    var needle = query.toLowerCase();
    var ranges = [];
    if (query.indexOf(" ") === -1) {
      var escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      var re = new RegExp("(^|[^A-Za-z0-9/.])(" + escaped + ")(?![A-Za-z0-9/.])", "gi");
      var match;
      while ((match = re.exec(norm)) !== null) {
        ranges.push({
          at: match.index + match[1].length,
          length: match[2].length
        });
        if (!match[0].length) re.lastIndex += 1;
      }
    } else {
      var from = 0;
      var lower = norm.toLowerCase();
      while (from <= lower.length - needle.length) {
        var at = lower.indexOf(needle, from);
        if (at < 0) break;
        ranges.push({ at: at, length: needle.length });
        from = at + Math.max(1, needle.length);
      }
    }
    if (!ranges.length) return;
    var marks = [];
    for (var r = ranges.length - 1; r >= 0; r -= 1) {
      var span = ranges[r];
      if (span.at + span.length - 1 >= map.length) continue;
      var rawStart = map[span.at];
      var rawEnd = map[span.at + span.length - 1] + 1;
      var created = [];
      nodes.forEach(function (item) {
        if (!item.node.parentNode) return;
        var nodeStart = item.start;
        var nodeEnd = nodeStart + item.node.nodeValue.length;
        if (nodeEnd <= rawStart || nodeStart >= rawEnd) return;
        var localStart = Math.max(0, rawStart - nodeStart);
        var localEnd = Math.min(item.node.nodeValue.length, rawEnd - nodeStart);
        if (localStart >= localEnd) return;
        try {
          var range = document.createRange();
          range.setStart(item.node, localStart);
          range.setEnd(item.node, localEnd);
          var mark = document.createElement("mark");
          mark.className = "find-hit";
          range.surroundContents(mark);
          created.push(mark);
        } catch (err) {}
      });
      if (created.length) marks.unshift(created[0]);
    }
    if (!marks.length) return;
    // Prefer the match inside the hash section so ?find= does not jump to an earlier
    // same-text hit elsewhere on the page (saved-clause links include both).
    var pool = marks;
    var hashId = "";
    try { hashId = decodeURIComponent((location.hash || "").replace(/^#/, "")); } catch (err) {
      hashId = String(location.hash || "").replace(/^#/, "");
    }
    var heading = hashId ? document.getElementById(hashId) : null;
    if (heading && root.contains(heading)) {
      function isPolicySectionHeading(el) {
        return !!(
          el &&
          el.classList &&
          el.classList.contains("policy-h") &&
          !el.classList.contains("policy-clause")
        );
      }
      function markInHashSection(mark) {
        if (!mark) return false;
        if (heading.contains(mark)) return true;
        var cur = heading.nextElementSibling;
        while (cur) {
          if (isPolicySectionHeading(cur)) break;
          if (cur.contains(mark)) return true;
          cur = cur.nextElementSibling;
        }
        return false;
      }
      var scoped = marks.filter(markInHashSection);
      if (scoped.length) {
        // Prefer the passage text over a same-string hit inside the heading itself.
        var bodyMarks = scoped.filter(function (mark) { return !heading.contains(mark); });
        pool = bodyMarks.length ? bodyMarks : scoped;
      }
    }
    var focus = pool[Math.min(focusOcc, pool.length) - 1] || pool[0];
    focus.id = "find-hit";
    // Point the hash at the highlighted sentence so the page does not stick on the section heading.
    // Do not focus the mark — :focus-visible would draw a red outline box Snow asked to remove.
    try {
      var jumpUrl = new URL(location.href);
      jumpUrl.hash = "find-hit";
      history.replaceState(null, "", jumpUrl.pathname + jumpUrl.search + "#find-hit");
    } catch (err) {}
    function scrollToHighlight() {
      focus.scrollIntoView({ block: "center" });
    }
    window.requestAnimationFrame(function () {
      scrollToHighlight();
      window.setTimeout(scrollToHighlight, 0);
      window.setTimeout(scrollToHighlight, 80);
    });
  })();

  (function progressTransfer() {
    var FORMAT = "hksarg-hub-progress";
    var SCHEMA_VERSION = 2;
    var SUPPORTED_SCHEMA = { 1: true, 2: true };
    var MAX_PAYLOAD = 500000;
    var modal = document.getElementById("hub-progress-modal");
    var dialog = modal ? modal.querySelector("[data-progress-dialog]") : null;
    var choices = modal ? modal.querySelector("[data-progress-choices]") : null;
    var emptyNote = modal ? modal.querySelector("[data-progress-empty]") : null;
    var importInput = modal ? modal.querySelector("[data-progress-import]") : null;
    var lastFocus = null;

    function isProgressKey(key) {
      return key === GAP_KEY
        || (key && key.indexOf(TICK_PREFIX) === 0)
        || (key && key.indexOf(QUIZ_PREFIX) === 0);
    }

    function collectProgress() {
      var items = {};
      for (var i = 0; i < localStorage.length; i += 1) {
        var key = localStorage.key(i);
        if (!isProgressKey(key)) continue;
        var raw = localStorage.getItem(key);
        if (raw == null) continue;
        if (raw.length > 200000) continue;
        try {
          items[key] = JSON.parse(raw);
        } catch (err) {
          items[key] = raw;
        }
      }
      return items;
    }

    function countTicks(value) {
      if (!value || typeof value !== "object" || Array.isArray(value)) return 0;
      return Object.keys(value).length;
    }

    function labelForPage(pageId) {
      return String(pageId || "")
        .replace(/^P-/, "")
        .replace(/-/g, " ");
    }

    function ticksByPageFromItems(items) {
      var pages = {};
      Object.keys(items).forEach(function (key) {
        if (key.indexOf(TICK_PREFIX) !== 0) return;
        pages[key.slice(TICK_PREFIX.length)] = items[key];
      });
      return pages;
    }

    function quizResultsFromItems(items) {
      var quizzes = {};
      Object.keys(items).forEach(function (key) {
        if (key.indexOf(QUIZ_PREFIX) !== 0) return;
        quizzes[key.slice(QUIZ_PREFIX.length)] = items[key];
      });
      return quizzes;
    }

    function itemsFromPayload(payload) {
      if (payload.items && typeof payload.items === "object" && !Array.isArray(payload.items)) {
        return payload.items;
      }
      var items = {};
      var ticks = payload.ticksByPage;
      if (ticks && typeof ticks === "object" && !Array.isArray(ticks)) {
        Object.keys(ticks).forEach(function (pageId) {
          if (!/^[A-Za-z0-9._:-]{1,80}$/.test(pageId)) throw new Error("bad page id");
          items[TICK_PREFIX + pageId] = ticks[pageId];
        });
      }
      if (Object.prototype.hasOwnProperty.call(payload, "gapTable") && payload.gapTable != null) {
        items[GAP_KEY] = payload.gapTable;
      }
      var quizzes = payload.quizResults;
      if (quizzes && typeof quizzes === "object" && !Array.isArray(quizzes)) {
        Object.keys(quizzes).forEach(function (quizId) {
          if (!/^[A-Za-z0-9._:-]{1,80}$/.test(quizId)) throw new Error("bad quiz id");
          items[QUIZ_PREFIX + quizId] = quizzes[quizId];
        });
      }
      return items;
    }

    function payloadSchemaVersion(payload) {
      if (!payload || typeof payload !== "object") return null;
      if (typeof payload.schemaVersion === "number") return payload.schemaVersion;
      // Older exports used "version" before schemaVersion.
      if (typeof payload.version === "number") return payload.version;
      return null;
    }

    function stampName() {
      var now = new Date();
      var y = now.getFullYear();
      var m = String(now.getMonth() + 1).padStart(2, "0");
      var d = String(now.getDate()).padStart(2, "0");
      var hh = String(now.getHours()).padStart(2, "0");
      var mm = String(now.getMinutes()).padStart(2, "0");
      var ss = String(now.getSeconds()).padStart(2, "0");
      return "learning-progress-" + y + m + d + "-" + hh + mm + ss + ".json";
    }

    function selectedItems() {
      if (!choices) return {};
      var all = collectProgress();
      var items = {};
      choices.querySelectorAll("input[data-progress-item]:checked").forEach(function (box) {
        var key = box.getAttribute("data-progress-item");
        if (!key || !Object.prototype.hasOwnProperty.call(all, key)) return;
        items[key] = all[key];
      });
      return items;
    }

    function exportProgress(items) {
      if (!items || !Object.keys(items).length) {
        window.alert("Choose at least one item to download.");
        return;
      }
      var payload = {
        format: FORMAT,
        schemaVersion: SCHEMA_VERSION,
        // Kept for older import tooling that only checked "version".
        version: SCHEMA_VERSION,
        kind: "learning-progress",
        exportedAt: new Date().toISOString(),
        ticksByPage: ticksByPageFromItems(items),
        gapTable: Object.prototype.hasOwnProperty.call(items, GAP_KEY) ? items[GAP_KEY] : null,
        quizResults: quizResultsFromItems(items),
        items: items
      };
      var text = JSON.stringify(payload, null, 2);
      if (text.length > MAX_PAYLOAD) {
        window.alert("Progress is too large to export from this browser.");
        return;
      }
      var blob = new Blob([text], { type: "application/json;charset=utf-8" });
      var link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = stampName();
      link.click();
      window.setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
    }

    function clearProgressKeys() {
      var doomed = [];
      for (var i = 0; i < localStorage.length; i += 1) {
        var key = localStorage.key(i);
        if (isProgressKey(key)) doomed.push(key);
      }
      doomed.forEach(function (key) {
        try { localStorage.removeItem(key); } catch (err) {}
      });
    }

    function normalizeItemValue(value) {
      if (typeof value === "string") {
        if (value.length > 200000) return null;
        JSON.parse(value);
        return value;
      }
      var text = JSON.stringify(value);
      if (!text || text.length > 200000) return null;
      return text;
    }

    function applyImport(payload) {
      if (!payload || typeof payload !== "object") throw new Error("bad payload");
      if (payload.format !== FORMAT) throw new Error("bad format");
      var schema = payloadSchemaVersion(payload);
      if (!SUPPORTED_SCHEMA[schema]) throw new Error("bad schema");
      var items = itemsFromPayload(payload);
      if (!items || typeof items !== "object" || Array.isArray(items)) {
        throw new Error("bad items");
      }
      var keys = Object.keys(items);
      if (keys.length > 500) throw new Error("too many keys");
      var prepared = {};
      var total = 0;
      keys.forEach(function (key) {
        if (!isProgressKey(key)) throw new Error("bad key");
        if (key.indexOf(TICK_PREFIX) === 0 && key.length > 120) throw new Error("bad key");
        if (key.indexOf(QUIZ_PREFIX) === 0 && key.length > 120) throw new Error("bad key");
        var stored = normalizeItemValue(items[key]);
        if (stored == null) throw new Error("bad value");
        prepared[key] = stored;
        total += key.length + stored.length;
      });
      if (total > MAX_PAYLOAD) throw new Error("too large");
      clearProgressKeys();
      Object.keys(prepared).forEach(function (key) {
        localStorage.setItem(key, prepared[key]);
      });
    }

    function setChoiceChecked(value) {
      if (!choices) return;
      choices.querySelectorAll("input[data-progress-item]").forEach(function (box) {
        box.checked = value;
      });
    }

    function renderChoices() {
      if (!choices || !emptyNote) return;
      var items = collectProgress();
      var keys = Object.keys(items).sort();
      choices.innerHTML = "";
      if (!keys.length) {
        emptyNote.hidden = false;
        return;
      }
      emptyNote.hidden = true;
      keys.forEach(function (key) {
        var label = document.createElement("label");
        label.className = "hub-progress-choice";
        var input = document.createElement("input");
        input.type = "checkbox";
        input.setAttribute("data-progress-item", key);
        input.checked = true;
        var text = document.createElement("span");
        var detail = document.createElement("small");
        if (key === GAP_KEY) {
          var rows = Array.isArray(items[key]) ? items[key].length : 0;
          text.appendChild(document.createTextNode("Gap table notes"));
          detail.textContent = rows + " row" + (rows === 1 ? "" : "s") + " in this browser";
        } else if (key.indexOf(QUIZ_PREFIX) === 0) {
          var quizId = key.slice(QUIZ_PREFIX.length);
          var quiz = items[key] && typeof items[key] === "object" ? items[key] : {};
          var quizLabel = typeof quiz.title === "string" && quiz.title.trim()
            ? quiz.title.trim()
            : labelForPage(quizId);
          var correct = typeof quiz.correct === "number" ? quiz.correct : "?";
          var totalQ = typeof quiz.total === "number" ? quiz.total : "?";
          text.appendChild(document.createTextNode("Quiz results · " + quizLabel));
          detail.textContent = quizId + " · score " + correct + " of " + totalQ;
        } else {
          var pageId = key.slice(TICK_PREFIX.length);
          var n = countTicks(items[key]);
          text.appendChild(document.createTextNode("Optional ticks · " + labelForPage(pageId)));
          detail.textContent = pageId + " · " + n + " tick" + (n === 1 ? "" : "s");
        }
        text.appendChild(detail);
        label.appendChild(input);
        label.appendChild(text);
        choices.appendChild(label);
      });
    }

    function openModal() {
      if (!modal || !dialog) return;
      lastFocus = document.activeElement;
      renderChoices();
      modal.hidden = false;
      document.documentElement.classList.add("hub-progress-open");
      var first = dialog.querySelector("button, input, [href]");
      if (first) first.focus();
    }

    function closeModal() {
      if (!modal) return;
      modal.hidden = true;
      document.documentElement.classList.remove("hub-progress-open");
      if (lastFocus && typeof lastFocus.focus === "function") {
        try { lastFocus.focus(); } catch (err) {}
      }
    }

    document.querySelectorAll("[data-progress-open]").forEach(function (button) {
      button.addEventListener("click", openModal);
    });
    document.querySelectorAll("[data-progress-close]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (!modal || modal.hidden) return;
      closeModal();
    });

    var selectAll = modal ? modal.querySelector("[data-progress-select-all]") : null;
    var selectNone = modal ? modal.querySelector("[data-progress-select-none]") : null;
    var downloadBtn = modal ? modal.querySelector("[data-progress-download]") : null;
    var importRun = modal ? modal.querySelector("[data-progress-import-run]") : null;

    if (selectAll) selectAll.addEventListener("click", function () { setChoiceChecked(true); });
    if (selectNone) selectNone.addEventListener("click", function () { setChoiceChecked(false); });
    if (downloadBtn) {
      downloadBtn.addEventListener("click", function () {
        try {
          exportProgress(selectedItems());
        } catch (err) {
          window.alert("Could not export progress from this browser.");
        }
      });
    }
    if (importRun && importInput) {
      importRun.addEventListener("click", function () {
        var file = importInput.files && importInput.files[0];
        if (!file) {
          window.alert("Choose a learning-progress JSON file first.");
          return;
        }
        var ok = window.confirm(
          "Importing will clear and replace the optional ticks, gap notes, and quiz results stored in this browser. Continue?"
        );
        if (!ok) return;
        if (file.size > MAX_PAYLOAD) {
          window.alert("That file is too large to import.");
          return;
        }
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var payload = JSON.parse(String(reader.result || ""));
            applyImport(payload);
            location.reload();
          } catch (err) {
            window.alert("Could not import that file. Progress in this browser was not changed.");
          }
        };
        reader.onerror = function () {
          window.alert("Could not read that file. Progress in this browser was not changed.");
        };
        reader.readAsText(file);
      });
    }
  })();
})();


(function () {
  var KEY = "hksarg-hub:saved-cart";
  var SIZE_KEY = "hksarg-hub:saved-cart-size";
  var SORT_KEY = "hksarg-hub:saved-cart-sort";
  var MAX_ITEMS = 80;
  var CSV_MAX_BYTES = 500000;
  var CSV_MAGIC = "HKSARG-HUB-SAVED-CLAUSES";
  var CSV_VERSION = "v1";
  var CSV_HEADERS = [
    "Order",
    "Document",
    "Section",
    "Clause",
    "Title",
    "Highlight",
    "Snippet",
    "Clause text",
    "Search",
    "Link"
  ];
  var CSV_MIME_OK = {
    "": true,
    "text/csv": true,
    "application/csv": true,
    "text/plain": true,
    "application/vnd.ms-excel": true
  };
  var HREF_OK = /^core4\/(?:s17|g3)\/(?:index|appendix-c|s\d{2})\.html$/;
  var items = [];

  function cleanText(value, max) {
    return String(value == null ? "" : value)
      .replace(/[\u0000-\u001f\u007f]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, max);
  }

  function cleanItem(raw) {
    if (!raw || typeof raw !== "object") return null;
    var href = String(raw.href || "");
    if (!HREF_OK.test(href)) return null;
    var find = cleanText(raw.find, 200);
    var query = cleanText(raw.query, 200);
    var title = cleanText(raw.title, 180);
    var snippet = cleanText(raw.snippet, 700);
    var clauseText = cleanText(raw.clauseText, 1500);
    var clause = cleanText(raw.clause, 24);
    if (clause && !/^[0-9A-Za-z().]+$/.test(clause)) clause = "";
    var anchor = String(raw.anchor || "");
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(anchor)) anchor = "";
    var docRaw = cleanText(raw.doc, 8).toUpperCase();
    var doc = docRaw === "G3" ? "G3" : (docRaw === "S17" ? "S17" : "");
    if (!doc || !title) return null;
    var number = cleanText(raw.number, 8);
    if (number && !/^\d{1,2}$/.test(number)) number = "";
    var n = String(raw.n || "");
    if (n && !/^\d{1,3}$/.test(n)) n = "";
    var sectionName = cleanText(raw.sectionName, 120);
    var addedAt = Number(raw.addedAt);
    if (!(addedAt > 0)) addedAt = 0;
    return {
      id: [
        href,
        find.toLowerCase(),
        n,
        clause.toLowerCase(),
        anchor,
        String(snippet.length)
      ].join("\u001f"),
      href: href,
      find: find,
      n: n,
      title: title,
      snippet: snippet,
      query: query,
      clause: clause,
      clauseText: clauseText,
      anchor: anchor,
      doc: doc,
      number: number,
      sectionName: sectionName,
      addedAt: addedAt
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw || raw.length > 500000) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      var out = [];
      var seen = {};
      var base = Date.now() - parsed.length * 1000;
      parsed.slice(0, MAX_ITEMS).forEach(function (row, index) {
        var item = cleanItem(row);
        if (!item || seen[item.id]) return;
        seen[item.id] = true;
        if (!(item.addedAt > 0)) item.addedAt = base + index * 1000;
        out.push(item);
      });
      return out;
    } catch (err) {
      return [];
    }
  }

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch (err) {}
  }

  function hubRoot() {
    var script = document.querySelector("script[src*='assets/js/hub.js']");
    if (!script) return "";
    var src = script.getAttribute("src") || "";
    var at = src.indexOf("assets/js/hub.js");
    return at >= 0 ? src.slice(0, at) : "";
  }

  function itemUrl(item) {
    var url = hubRoot() + item.href;
    var params = [];
    if (item.find) params.push("find=" + encodeURIComponent(item.find));
    if (item.n) params.push("n=" + encodeURIComponent(item.n));
    if (params.length) url += "?" + params.join("&");
    if (item.anchor) url += "#" + item.anchor;
    return url;
  }

  function absoluteUrl(item) {
    try {
      return new URL(itemUrl(item), location.href).href;
    } catch (err) {
      return itemUrl(item);
    }
  }

  items = load();

  var root = document.createElement("div");
  root.className = "saved-cart no-print";
  root.innerHTML =
    '<section class="saved-cart-panel" id="saved-cart-panel" hidden aria-labelledby="saved-cart-title">' +
      '<div class="saved-cart-panel-scroll">' +
        '<div class="saved-cart-print-head">' +
          '<h1>Saved clauses</h1>' +
          '<p>HKSARG IT Security Learning Hub. Learning aid only. Authoritative text remains S17, G3, Security Regulations, and B/D local policies.</p>' +
        '</div>' +
        '<div class="saved-cart-head">' +
          '<h2 id="saved-cart-title">Saved clauses</h2>' +
          '<button type="button" class="btn btn-ghost" data-cart-close>Close</button>' +
        '</div>' +
        '<p class="fine">This list stays in this browser. Export CSV, then import it on another computer, browser, or user account.</p>' +
        '<p class="visually-hidden" data-cart-status aria-live="polite"></p>' +
        '<p class="saved-cart-empty" data-cart-empty>Nothing saved yet. Save a search result, or highlight source text and right-click.</p>' +
        '<div class="saved-cart-toolbar">' +
          '<div class="saved-cart-sort-group">' +
            '<label class="saved-cart-sort-label" for="saved-cart-sort">Arrange by</label>' +
            '<select id="saved-cart-sort" class="saved-cart-sort" data-cart-sort>' +
              '<option value="section">Section number</option>' +
              '<option value="added">Time added (latest → oldest)</option>' +
            '</select>' +
          '</div>' +
          '<button type="button" class="saved-cart-clear" data-cart-clear>' +
            '<svg class="saved-cart-clear-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
              '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4.5 7.2h15M9.2 7.2V5.6A1.4 1.4 0 0 1 10.6 4.2h2.8a1.4 1.4 0 0 1 1.4 1.4v1.6M8.4 10.2v7.2M12 10.2v7.2M15.6 10.2v7.2M6.6 7.2l.7 12.1a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4l.7-12.1"/>' +
            '</svg>' +
            '<span>Remove all</span>' +
          '</button>' +
        '</div>' +
        '<ol class="saved-cart-list" data-cart-list></ol>' +
        '<div class="saved-cart-actions">' +
          '<button type="button" class="btn btn-primary" data-cart-pdf>Print PDF</button>' +
          '<button type="button" class="btn btn-ghost" data-cart-csv>Download CSV</button>' +
          '<button type="button" class="btn btn-ghost" data-cart-import>Import CSV</button>' +
        '</div>' +
        '<input type="file" accept=".csv,text/csv" data-cart-import-file hidden>' +
        '<p class="fine saved-cart-export-note">Print opens the browser print dialog. Import CSV only accepts a .csv this cart exported.</p>' +
      '</div>' +
      '<button type="button" class="saved-cart-resize" data-cart-resize aria-label="Resize saved clauses panel" title="Drag to resize"></button>' +
    '</section>' +
    '<button type="button" class="saved-cart-toggle" aria-expanded="false" aria-controls="saved-cart-panel">' +
      '<svg class="saved-cart-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
        '<rect x="5" y="3.5" width="14" height="17" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
        '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M9 3.5v2.4M12 3.5v2.4M15 3.5v2.4M8.2 11h7.6M8.2 14.2h7.6M8.2 17.4h4.6"/>' +
      '</svg>' +
      '<span class="saved-cart-count" data-cart-count>0</span>' +
    '</button>';
  document.body.appendChild(root);

  var selectMenu = document.createElement("div");
  selectMenu.className = "cart-select-menu no-print";
  selectMenu.hidden = true;
  selectMenu.setAttribute("role", "menu");
  selectMenu.innerHTML =
    '<button type="button" class="btn btn-primary" role="menuitem" data-cart-add-selection>Add highlight to cart</button>' +
    '<p class="fine" data-cart-selection-note></p>';
  document.body.appendChild(selectMenu);

  var panel = root.querySelector(".saved-cart-panel");
  var toggle = root.querySelector(".saved-cart-toggle");
  var resizeHandle = root.querySelector("[data-cart-resize]");
  var list = root.querySelector("[data-cart-list]");
  var empty = root.querySelector("[data-cart-empty]");
  var count = root.querySelector("[data-cart-count]");
  var status = root.querySelector("[data-cart-status]");
  var closeBtn = root.querySelector("[data-cart-close]");
  var pdfBtn = root.querySelector("[data-cart-pdf]");
  var csvBtn = root.querySelector("[data-cart-csv]");
  var importBtn = root.querySelector("[data-cart-import]");
  var clearBtn = root.querySelector("[data-cart-clear]");
  var toolbar = root.querySelector(".saved-cart-toolbar");
  var sortSelect = root.querySelector("[data-cart-sort]");
  var importInput = root.querySelector("[data-cart-import-file]");
  var selectAdd = selectMenu.querySelector("[data-cart-add-selection]");
  var selectNote = selectMenu.querySelector("[data-cart-selection-note]");
  var dragFrom = -1;
  var pendingSelection = null;
  var suspendMenuDismiss = false;
  var resizeState = null;
  var sortMode = "added";

  function loadSortMode() {
    try {
      var raw = localStorage.getItem(SORT_KEY);
      return raw === "section" ? "section" : "added";
    } catch (err) {
      return "added";
    }
  }

  function persistSortMode() {
    try { localStorage.setItem(SORT_KEY, sortMode); } catch (err) {}
  }

  function compareByAdded(a, b) {
    // Latest → oldest
    return (b.addedAt || 0) - (a.addedAt || 0);
  }

  function compareBySection(a, b) {
    var docOrder = { S17: 0, G3: 1 };
    var da = Object.prototype.hasOwnProperty.call(docOrder, a.doc) ? docOrder[a.doc] : 9;
    var db = Object.prototype.hasOwnProperty.call(docOrder, b.doc) ? docOrder[b.doc] : 9;
    if (da !== db) return da - db;
    var na = parseInt(a.number, 10);
    var nb = parseInt(b.number, 10);
    if (!isFinite(na)) na = 999;
    if (!isFinite(nb)) nb = 999;
    if (na !== nb) return na - nb;
    var ta = String(a.title || "");
    var tb = String(b.title || "");
    if (ta < tb) return -1;
    if (ta > tb) return 1;
    return (a.addedAt || 0) - (b.addedAt || 0);
  }

  function applySortMode(announceSort) {
    if (sortMode === "section") items.sort(compareBySection);
    else items.sort(compareByAdded);
    persist();
    render();
    if (announceSort) {
      announce(
        sortMode === "section"
          ? "Arranged by section number."
          : "Arranged by time added, latest to oldest."
      );
    }
  }

  sortMode = loadSortMode();
  if (sortSelect) {
    sortSelect.value = sortMode;
    sortSelect.addEventListener("change", function () {
      sortMode = sortSelect.value === "section" ? "section" : "added";
      persistSortMode();
      applySortMode(true);
    });
  }

  function sizeLimits() {
    var styles = window.getComputedStyle(panel);
    var minW = parseFloat(styles.minWidth) || 256;
    var minH = parseFloat(styles.minHeight) || 192;
    var maxW = Math.min(window.innerWidth * 0.9, 48 * 16, window.innerWidth - 24);
    var maxH = Math.min(window.innerHeight * 0.9, window.innerHeight - 120);
    if (!(maxW > minW)) maxW = Math.max(minW, window.innerWidth - 24);
    if (!(maxH > minH)) maxH = Math.max(minH, window.innerHeight - 120);
    return { minW: minW, minH: minH, maxW: maxW, maxH: maxH };
  }

  function clampSize(width, height) {
    var limits = sizeLimits();
    return {
      width: Math.round(Math.min(limits.maxW, Math.max(limits.minW, width))),
      height: Math.round(Math.min(limits.maxH, Math.max(limits.minH, height)))
    };
  }

  function applyPanelSize(size, persistSize) {
    if (!size || !(size.width > 0) || !(size.height > 0)) return;
    var next = clampSize(size.width, size.height);
    panel.style.width = next.width + "px";
    panel.style.height = next.height + "px";
    panel.style.maxHeight = "none";
    if (persistSize) {
      try { localStorage.setItem(SIZE_KEY, JSON.stringify(next)); } catch (err) {}
    }
  }

  function loadPanelSize() {
    try {
      var raw = localStorage.getItem(SIZE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      var width = Number(parsed.width);
      var height = Number(parsed.height);
      if (!(width > 0) || !(height > 0)) return null;
      return clampSize(width, height);
    } catch (err) {
      return null;
    }
  }

  function stopResize(event) {
    if (!resizeState) return;
    if (event && resizeState.pointerId != null) {
      try { resizeHandle.releasePointerCapture(resizeState.pointerId); } catch (err) {}
    }
    var finalSize = {
      width: panel.getBoundingClientRect().width,
      height: panel.getBoundingClientRect().height
    };
    applyPanelSize(finalSize, true);
    panel.classList.remove("is-resizing");
    resizeState = null;
  }

  function onResizeMove(event) {
    if (!resizeState) return;
    // Bottom-left handle on a bottom-docked panel: drag left/up expands into the page.
    var width = resizeState.startW + (resizeState.startX - event.clientX);
    var height = resizeState.startH + (resizeState.startY - event.clientY);
    applyPanelSize({ width: width, height: height }, false);
  }

  if (resizeHandle) {
    resizeHandle.addEventListener("pointerdown", function (event) {
      if (event.button != null && event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      var rect = panel.getBoundingClientRect();
      resizeState = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startW: rect.width,
        startH: rect.height
      };
      panel.classList.add("is-resizing");
      try { resizeHandle.setPointerCapture(event.pointerId); } catch (err) {}
    });
    resizeHandle.addEventListener("pointermove", onResizeMove);
    resizeHandle.addEventListener("pointerup", stopResize);
    resizeHandle.addEventListener("pointercancel", stopResize);
    resizeHandle.addEventListener("lostpointercapture", function () {
      if (resizeState) stopResize();
    });
  }

  applyPanelSize(loadPanelSize(), false);

  function indexOf(id) {
    for (var i = 0; i < items.length; i += 1) {
      if (items[i].id === id) return i;
    }
    return -1;
  }

  function announce(text) {
    status.textContent = "";
    window.setTimeout(function () { status.textContent = text; }, 30);
  }

  function changed() {
    document.dispatchEvent(new Event("hub-cart-change"));
  }

  function syncChrome() {
    count.textContent = String(items.length);
    var noun = items.length === 1 ? "item" : "items";
    var action = panel.hidden ? "Show" : "Hide";
    toggle.setAttribute("aria-expanded", panel.hidden ? "false" : "true");
    toggle.setAttribute("aria-label", action + " saved clauses cart, " + items.length + " " + noun);
    pdfBtn.disabled = items.length === 0;
    csvBtn.disabled = items.length === 0;
    clearBtn.disabled = items.length === 0;
    if (toolbar) toolbar.hidden = items.length === 0;
    if (sortSelect) sortSelect.disabled = items.length < 2;
    empty.hidden = items.length !== 0;
  }

  function focusRow(index) {
    var row = list.querySelector('[data-cart-index="' + index + '"]');
    if (!row) return;
    var target = row.querySelector(".saved-cart-up:not(:disabled)") ||
      row.querySelector(".saved-cart-down:not(:disabled)") ||
      row.querySelector(".saved-cart-remove");
    if (target) target.focus();
  }

  function move(from, to) {
    if (from < 0 || to < 0 || from >= items.length || to >= items.length || from === to) return;
    var next = items.slice();
    var row = next.splice(from, 1)[0];
    next.splice(to, 0, row);
    items = next;
    persist();
    render();
    changed();
    announce("Moved “" + row.title + "” to position " + (to + 1) + " of " + items.length + ".");
    focusRow(to);
  }

  function highlightText(parent, text, needles) {
    var source = String(text || "");
    var ranges = [];
    needles.forEach(function (needle) {
      var key = String(needle || "").trim();
      if (key.length < 2) return;
      var lower = source.toLowerCase();
      var look = key.toLowerCase();
      var from = 0;
      while (from <= lower.length - look.length) {
        var at = lower.indexOf(look, from);
        if (at < 0) break;
        ranges.push([at, at + key.length]);
        from = at + look.length;
      }
    });
    ranges.sort(function (a, b) { return a[0] - b[0] || b[1] - a[1]; });
    var merged = [];
    ranges.forEach(function (range) {
      var last = merged[merged.length - 1];
      if (!last || range[0] > last[1]) merged.push([range[0], range[1]]);
      else if (range[1] > last[1]) last[1] = range[1];
    });
    var cursor = 0;
    merged.forEach(function (range) {
      if (range[0] > cursor) parent.appendChild(document.createTextNode(source.slice(cursor, range[0])));
      var mark = document.createElement("mark");
      mark.className = "find-hit";
      mark.textContent = source.slice(range[0], range[1]);
      parent.appendChild(mark);
      cursor = range[1];
    });
    if (cursor < source.length) parent.appendChild(document.createTextNode(source.slice(cursor)));
  }

  function render() {
    list.replaceChildren();
    items.forEach(function (item, index) {
      var li = document.createElement("li");
      li.className = "saved-cart-item";
      li.setAttribute("data-cart-index", String(index));

      var handle = document.createElement("button");
      handle.type = "button";
      handle.className = "saved-cart-handle";
      handle.draggable = true;
      handle.setAttribute("aria-label", "Drag to reorder “" + cartTitle(item) + "”");
      handle.textContent = "↕";

      var body = document.createElement("div");
      body.className = "saved-cart-body";
      var kicker = document.createElement("p");
      kicker.className = "saved-cart-kicker";
      var parentLabel = parentSectionLabel(item);
      kicker.textContent = String(index + 1) + "." + (parentLabel ? " " + parentLabel : "");
      var link = document.createElement("a");
      link.href = itemUrl(item);
      var titleText = cartTitle(item);
      highlightText(link, titleText, [item.find, item.query]);
      body.appendChild(kicker);
      body.appendChild(link);
      var secondary = displaySnippet(item);
      if (secondary) {
        var snippet = document.createElement("p");
        snippet.className = "saved-cart-snippet is-quote";
        // Keep the saved highlight visually marked inside the sentence/context.
        highlightText(snippet, secondary, [item.find, item.query]);
        body.appendChild(snippet);
      }

      var actions = document.createElement("div");
      actions.className = "saved-cart-item-actions";
      var up = document.createElement("button");
      up.type = "button";
      up.className = "btn btn-ghost saved-cart-up";
      up.textContent = "Up";
      up.disabled = index === 0;
      up.setAttribute("aria-label", "Move “" + titleText + "” up");
      var down = document.createElement("button");
      down.type = "button";
      down.className = "btn btn-ghost saved-cart-down";
      down.textContent = "Down";
      down.disabled = index === items.length - 1;
      down.setAttribute("aria-label", "Move “" + titleText + "” down");
      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "btn btn-ghost saved-cart-remove";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", "Remove “" + titleText + "”");
      actions.append(up, down, remove);

      up.addEventListener("click", function () { move(index, index - 1); });
      down.addEventListener("click", function () { move(index, index + 1); });
      remove.addEventListener("click", function () {
        var title = titleText;
        items = items.filter(function (row) { return row.id !== item.id; });
        persist();
        render();
        changed();
        announce("Removed “" + title + "”.");
        if (!items.length) closeBtn.focus();
        else focusRow(Math.min(index, items.length - 1));
      });

      handle.addEventListener("dragstart", function (event) {
        dragFrom = index;
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = "move";
          try { event.dataTransfer.setData("text/plain", String(index)); } catch (err) {}
        }
        li.classList.add("is-dragging");
      });
      handle.addEventListener("dragend", function () {
        li.classList.remove("is-dragging");
        dragFrom = -1;
      });
      li.addEventListener("dragover", function (event) {
        if (dragFrom < 0) return;
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
      });
      li.addEventListener("drop", function (event) {
        event.preventDefault();
        var from = dragFrom;
        dragFrom = -1;
        move(from, index);
      });

      li.append(handle, body, actions);
      list.appendChild(li);
    });
    syncChrome();
  }

  function openPanel() {
    panel.hidden = false;
    syncChrome();
    closeBtn.focus();
    queuePlaceAddFloat();
  }

  function closePanel() {
    if (panel.hidden) return;
    panel.hidden = true;
    syncChrome();
    toggle.focus();
    queuePlaceAddFloat();
  }

  function add(raw) {
    var item = cleanItem(raw);
    if (!item) return false;
    if (indexOf(item.id) >= 0) {
      announce("“" + item.title + "” is already in the cart.");
      return false;
    }
    if (items.length >= MAX_ITEMS) {
      window.alert("The cart holds " + MAX_ITEMS + " results. Remove one before saving another.");
      return false;
    }
    if (!(item.addedAt > 0)) item.addedAt = Date.now();
    if (!item.sectionName) {
      item.sectionName = sectionNameFromIndex(item) || pageSectionLabel() || "";
    }
    items.push(item);
    if (sortMode === "section") items.sort(compareBySection);
    persist();
    render();
    changed();
    announce("Saved “" + item.title + "”.");
    return true;
  }

  function remove(id) {
    var at = indexOf(id);
    if (at < 0) return false;
    var title = items[at].title;
    items.splice(at, 1);
    persist();
    render();
    changed();
    announce("Removed “" + title + "”.");
    return true;
  }

  function clearAll() {
    if (!items.length) return false;
    var n = items.length;
    var noun = n === 1 ? "saved clause" : "saved clauses";
    if (!window.confirm("Remove all " + n + " " + noun + " stored in this browser?")) {
      return false;
    }
    items = [];
    persist();
    render();
    changed();
    announce("Removed all saved clauses.");
    closeBtn.focus();
    return true;
  }

  function csvCell(value) {
    var text = String(value == null ? "" : value);
    if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  }

  function downloadCsv() {
    if (!items.length) return;
    var lines = [
      [CSV_MAGIC, CSV_VERSION].map(csvCell).join(","),
      CSV_HEADERS.map(csvCell).join(",")
    ];
    items.forEach(function (item, index) {
      lines.push([
        String(index + 1),
        item.doc,
        item.number ? "§" + item.number : "",
        item.clause || "",
        cartTitle(item),
        item.find,
        item.snippet,
        item.clauseText || "",
        item.query,
        absoluteUrl(item)
      ].map(csvCell).join(","));
    });
    var now = new Date();
    var stamp = now.getFullYear() +
      String(now.getMonth() + 1).padStart(2, "0") +
      String(now.getDate()).padStart(2, "0");
    var blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "hub-saved-clauses-" + stamp + ".csv";
    link.click();
    window.setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
  }

  function printPdf() {
    if (!items.length) return;
    var wasHidden = panel.hidden;
    panel.hidden = false;
    document.body.classList.add("is-cart-print");
    function cleanup() {
      document.body.classList.remove("is-cart-print");
      panel.hidden = wasHidden;
      syncChrome();
      window.removeEventListener("afterprint", cleanup);
    }
    window.addEventListener("afterprint", cleanup);
    window.print();
  }

  function parseCsv(text) {
    var source = String(text || "").replace(/^\uFEFF/, "");
    if (/\u0000/.test(source)) throw new Error("binary");
    var rows = [];
    var row = [];
    var cell = "";
    var quoted = false;
    for (var i = 0; i < source.length; i += 1) {
      var ch = source.charAt(i);
      if (quoted) {
        if (ch === '"') {
          if (source.charAt(i + 1) === '"') {
            cell += '"';
            i += 1;
          } else {
            quoted = false;
          }
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        quoted = true;
      } else if (ch === ",") {
        row.push(cell);
        cell = "";
      } else if (ch === "\n") {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      } else if (ch !== "\r") {
        cell += ch;
      }
    }
    if (quoted) throw new Error("parse");
    if (cell.length || row.length) {
      row.push(cell);
      rows.push(row);
    }
    return rows.filter(function (entry) {
      return entry.some(function (value) { return String(value || "").trim() !== ""; });
    });
  }

  function csvValue(map, row, names) {
    for (var i = 0; i < names.length; i += 1) {
      var at = map[names[i]];
      if (at == null || at >= row.length) continue;
      return row[at];
    }
    return "";
  }

  function unguardCsv(value) {
    var text = String(value == null ? "" : value).trim();
    if (text.charAt(0) === "'" && /^[=+\-@]/.test(text.charAt(1))) return text.slice(1);
    return text;
  }

  function sectionNumber(value) {
    var match = String(value || "").match(/(\d{1,2})/);
    return match ? String(parseInt(match[1], 10)) : "";
  }

  function fromCsvLink(link) {
    var text = unguardCsv(link);
    if (!text) return null;
    try {
      var url = new URL(text, location.href);
      if (url.protocol !== "http:" && url.protocol !== "https:") return null;
      var path = decodeURIComponent(url.pathname).replace(/\\/g, "/");
      var match = path.match(/(core4\/(?:s17|g3)\/(?:index|appendix-c|s(\d{2}))\.html)$/i);
      if (!match) return null;
      var hash = (url.hash || "").replace(/^#/, "");
      try { hash = decodeURIComponent(hash); } catch (err) {}
      if (hash && !/^[A-Za-z0-9_-]{1,64}$/.test(hash)) hash = "";
      return {
        href: match[1].toLowerCase(),
        find: url.searchParams.get("find") || "",
        n: url.searchParams.get("n") || "",
        anchor: hash,
        number: match[2] ? String(parseInt(match[2], 10)) : "",
        doc: /\/g3\//i.test(match[1]) ? "G3" : "S17"
      };
    } catch (err) {
      return null;
    }
  }

  function isCsvFile(file) {
    if (!file || !file.name) return false;
    if (!/\.csv$/i.test(file.name)) return false;
    var mime = String(file.type || "").trim().toLowerCase();
    if (mime.indexOf(";") >= 0) mime = mime.slice(0, mime.indexOf(";")).trim();
    return !!CSV_MIME_OK[mime];
  }

  function importRejectMessage(code) {
    if (code === "extension" || code === "mime") {
      return "Only a .csv file exported from this hub can be imported. The cart was not changed.";
    }
    if (code === "size") {
      return "That file is too large to import. The cart was not changed.";
    }
    if (code === "binary") {
      return "That file is not plain CSV text. The cart was not changed.";
    }
    if (code === "parse") {
      return "That CSV could not be read safely (broken quotes or unexpected structure). The cart was not changed.";
    }
    if (code === "magic" || code === "header" || code === "columns" || code === "rows") {
      return "That CSV does not look like a saved-clauses export from this hub. The cart was not changed.";
    }
    return "Could not import that CSV. The cart was not changed.";
  }

  function assertHubCsvShape(rows) {
    if (!rows.length) throw new Error("magic");
    var magic = rows[0];
    if (String(magic[0] || "").trim() !== CSV_MAGIC) throw new Error("magic");
    if (String(magic[1] || "").trim() !== CSV_VERSION) throw new Error("magic");
    for (var i = 2; i < magic.length; i += 1) {
      if (String(magic[i] || "").trim()) throw new Error("magic");
    }
    if (rows.length < 2) throw new Error("header");
    var header = rows[1];
    if (header.length !== CSV_HEADERS.length) throw new Error("header");
    for (var h = 0; h < CSV_HEADERS.length; h += 1) {
      if (String(header[h] || "").trim().toLowerCase() !== CSV_HEADERS[h].toLowerCase()) {
        throw new Error("header");
      }
    }
    var dataRows = rows.slice(2);
    if (dataRows.length > MAX_ITEMS) throw new Error("rows");
    dataRows.forEach(function (row) {
      if (row.length > CSV_HEADERS.length) throw new Error("columns");
    });
    return dataRows;
  }

  function importCsvText(text) {
    var rows = parseCsv(text);
    var dataRows = assertHubCsvShape(rows);
    if (!dataRows.length) return { added: 0, duplicate: 0, skipped: 0, empty: true };
    var map = {};
    CSV_HEADERS.forEach(function (header, index) {
      map[header.toLowerCase()] = index;
    });
    var added = 0;
    var duplicate = 0;
    var skipped = 0;
    dataRows.forEach(function (row) {
      while (row.length < CSV_HEADERS.length) row.push("");
      var linked = fromCsvLink(csvValue(map, row, ["link"]));
      if (!linked) {
        skipped += 1;
        return;
      }
      var highlight = unguardCsv(csvValue(map, row, ["highlight"]));
      var search = unguardCsv(csvValue(map, row, ["search"]));
      var snippet = unguardCsv(csvValue(map, row, ["snippet"]));
      var clause = unguardCsv(csvValue(map, row, ["clause"]));
      var clauseText = unguardCsv(csvValue(map, row, ["clause text"]));
      var title = unguardCsv(csvValue(map, row, ["title"]));
      var doc = unguardCsv(csvValue(map, row, ["document"])) || linked.doc;
      var number = sectionNumber(csvValue(map, row, ["section"])) || linked.number;
      if (!title) {
        title = [doc, number ? "§" + number : "", clause].filter(Boolean).join(" ");
      }
      var item = cleanItem({
        href: linked.href,
        find: highlight || linked.find || search,
        n: linked.n,
        anchor: linked.anchor,
        title: title,
        snippet: snippet || highlight || clauseText,
        query: search,
        clause: clause,
        clauseText: clauseText,
        doc: doc,
        number: number
      });
      if (!item) {
        skipped += 1;
        return;
      }
      if (indexOf(item.id) >= 0) {
        duplicate += 1;
        return;
      }
      if (items.length >= MAX_ITEMS) {
        skipped += 1;
        return;
      }
      items.push(item);
      added += 1;
    });
    if (added) {
      persist();
      render();
      changed();
    }
    return { added: added, duplicate: duplicate, skipped: skipped, empty: false };
  }

  function reportImport(result) {
    if (result.empty) {
      window.alert("That CSV has no clauses to import. The cart was not changed.");
      return;
    }
    var parts = [];
    if (result.added) {
      parts.push("Imported " + result.added + (result.added === 1 ? " clause." : " clauses."));
    }
    if (result.duplicate) {
      parts.push(result.duplicate + (result.duplicate === 1 ? " was" : " were") + " already in the cart.");
    }
    if (result.skipped) {
      parts.push(result.skipped + (result.skipped === 1 ? " row was" : " rows were") + " skipped.");
    }
    if (!parts.length) parts.push("Nothing in that CSV could be added. The cart was not changed.");
    if (result.added) openPanel();
    window.alert(parts.join(" "));
  }

  function plainText(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function elementOf(node) {
    if (!node) return null;
    return node.nodeType === 1 ? node : node.parentElement;
  }

  function directChild(el, className) {
    if (!el || !el.children) return null;
    for (var i = 0; i < el.children.length; i += 1) {
      if (el.children[i].classList.contains(className)) return el.children[i];
    }
    return null;
  }

  function clauseNoOf(el) {
    if (!el) return "";
    var no = directChild(el, "clause-no");
    if (no) {
      var text = plainText(no.textContent).replace(/\.$/, "");
      if (!text || text === "•" || text === "-" || text === "–") return "";
      return /^[0-9A-Za-z().]+$/.test(text) ? text : "";
    }
    if (el.classList.contains("policy-h")) {
      var match = plainText(el.textContent).match(/^(\d+(?:\.\d+)*)\b/);
      return match ? match[1] : "";
    }
    return "";
  }

  function clauseTextOf(el) {
    if (!el) return "";
    var body = directChild(el, "clause-body");
    return plainText((body || el).textContent);
  }

  function previousPassage(el) {
    var prev = el ? el.previousElementSibling : null;
    while (prev) {
      if (prev.classList.contains("policy-clause") || prev.classList.contains("policy-h")) return prev;
      prev = prev.previousElementSibling;
    }
    return null;
  }

  function anchorOf(el, policy) {
    var cur = el;
    while (cur && cur !== policy) {
      if (cur.id && /^[A-Za-z0-9_-]{1,64}$/.test(cur.id)) return cur.id;
      cur = cur.previousElementSibling;
    }
    return "";
  }

  function pageIdentity() {
    var path = "";
    try { path = decodeURIComponent(location.pathname); } catch (err) { path = location.pathname; }
    path = String(path || "").replace(/\\/g, "/").replace(/\/+$/, "");
    var match = path.match(/(core4\/(s17|g3)\/(?:index|appendix-c|s(\d{2})))(?:\.html)?$/i);
    if (!match) return null;
    var href = match[1].toLowerCase();
    if (!/\.html$/i.test(href)) href += ".html";
    return {
      href: href,
      doc: match[2].toLowerCase() === "g3" ? "G3" : "S17",
      number: match[3] ? String(parseInt(match[3], 10)) : ""
    };
  }

  function passageFor(block, policy) {
    var own = clauseNoOf(block);
    var number = own;
    var previous = previousPassage(block);
    var guard = 0;
    while (!number && previous && guard < 12) {
      number = clauseNoOf(previous);
      if (number) break;
      previous = previousPassage(previous);
      guard += 1;
    }
    var anchor = anchorOf(block, policy);
    if (!anchor && previous) anchor = anchorOf(previous, policy);
    return {
      number: own || number,
      text: clauseTextOf(block),
      anchor: anchor
    };
  }

  function isSectionHeading(el) {
    return !!(
      el &&
      el.classList &&
      el.classList.contains("policy-h") &&
      !el.classList.contains("policy-clause")
    );
  }

  function sectionHeadingFor(block, policy) {
    var cur = block;
    var guard = 0;
    while (cur && policy.contains(cur) && guard < 500) {
      if (isSectionHeading(cur)) return cur;
      cur = cur.previousElementSibling;
      guard += 1;
    }
    return null;
  }

  function pageSectionLabel() {
    var pageHeading =
      document.querySelector(".source-head h1") ||
      document.querySelector("main h1");
    if (!pageHeading) return "";
    var pageTitle = plainText(pageHeading.textContent);
    // "S17 §5 — Organisation" → "Organisation"
    return pageTitle.replace(/^(?:S17|G3)\s*§\s*\d+\s*[—–-]?\s*/i, "").trim() || pageTitle;
  }

  function sectionTitleFor(block, policy) {
    // Main cart title = nearest subsection heading, e.g. "8.1 Management Direction for IT Security".
    var heading = sectionHeadingFor(block, policy);
    if (heading) {
      var title = plainText(heading.textContent);
      if (title) return title;
    }
    var pageName = pageSectionLabel();
    var page = pageIdentity();
    if (page && page.doc && page.number && pageName) {
      return page.number + ". " + pageName;
    }
    var pageHeading =
      document.querySelector(".source-head h1") ||
      document.querySelector("main h1");
    return pageHeading ? plainText(pageHeading.textContent) : pageName;
  }

  function sectionNameFromIndex(item) {
    var rows = window.SOURCE_INDEX;
    if (!Array.isArray(rows) || !item) return "";
    var doc = String(item.doc || "").toUpperCase();
    var number = String(item.number || "");
    var href = String(item.href || "").replace(/^\.\//, "").toLowerCase();
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (!row) continue;
      if (doc && number && String(row.doc || "").toUpperCase() === doc && String(row.number) === number) {
        return String(row.title || "").trim();
      }
      if (href && String(row.href || "").toLowerCase() === href) {
        return String(row.title || "").trim();
      }
    }
    return "";
  }

  function parentSectionLabel(item) {
    var doc = item && item.doc ? String(item.doc) : "";
    var num = item && item.number ? String(item.number) : "";
    var name = cleanText((item && item.sectionName) || "", 120);
    if (!name) name = sectionNameFromIndex(item);
    if (!name) {
      var stored = String((item && item.title) || "").trim()
        .replace(/\s*\(match\s+\d+\s+of\s+\d+\)\s*$/i, "")
        .trim();
      if (/^(?:S17|G3)\s*§\s*\d+/i.test(stored)) {
        name = stored.replace(/^(?:S17|G3)\s*§\s*\d+\s*[.—–-]?\s*/i, "").trim();
      } else if (/^\d+\.\s+\S/.test(stored)) {
        // "8. IT SECURITY POLICIES" → page-level name fallback when index is not ready yet
        name = stored.replace(/^\d+\.\s+/, "").trim();
      }
    }
    if (doc && num && name) return doc + " §" + num + ". " + name;
    if (doc && num) return doc + " §" + num;
    return name;
  }

  function enrichSectionNames() {
    var updated = false;
    items.forEach(function (item) {
      if (item.sectionName) return;
      var name = sectionNameFromIndex(item);
      if (!name) return;
      item.sectionName = name;
      updated = true;
    });
    if (updated) persist();
    render();
  }

  function whenSourceIndexReady(done) {
    if (window.SOURCE_INDEX) {
      done();
      return;
    }
    var tries = 0;
    var timer = window.setInterval(function () {
      tries += 1;
      if (window.SOURCE_INDEX || tries > 60) {
        window.clearInterval(timer);
        done();
      }
    }, 50);
  }

  function cartTitle(item) {
    // Bold link = subsection title (not the parent G3/S17 § label).
    var title = String((item && item.title) || "").trim()
      .replace(/\s*\(match\s+\d+\s+of\s+\d+\)\s*$/i, "")
      .trim();
    if (/^(?:S17|G3)\s*§\s*\d+/i.test(title)) {
      return title.replace(/^(?:S17|G3)\s*§\s*\d+\s*[.—–-]?\s*/i, "").trim() || title;
    }
    return title || parentSectionLabel(item);
  }

  function sectionAnchorFor(block, policy) {
    var cur = block;
    var guard = 0;
    while (cur && policy.contains(cur) && guard < 500) {
      if (
        isSectionHeading(cur) &&
        cur.id &&
        /^[A-Za-z0-9_-]{1,64}$/.test(cur.id)
      ) {
        return cur.id;
      }
      cur = cur.previousElementSibling;
      guard += 1;
    }
    return anchorOf(block, policy);
  }

  function selectionOccurrence(heading, policy, needle, range) {
    if (!policy || !needle || !range) return "";
    var roots = [];
    if (heading && policy.contains(heading)) {
      var startEl = elementOf(range.startContainer);
      var inHeading = !!(startEl && heading.contains(startEl));
      if (inHeading) {
        roots.push(heading);
      } else {
        var sib = heading.nextElementSibling;
        while (sib && policy.contains(sib) && !isSectionHeading(sib)) {
          roots.push(sib);
          sib = sib.nextElementSibling;
        }
      }
    } else {
      roots.push(policy);
    }
    var occ = 0;
    for (var r = 0; r < roots.length; r += 1) {
      var walker = document.createTreeWalker(roots[r], NodeFilter.SHOW_TEXT);
      var node;
      while ((node = walker.nextNode())) {
        var value = String(node.nodeValue || "");
        var lower = value.toLowerCase();
        var from = 0;
        var want = needle.toLowerCase();
        while (from <= lower.length - want.length) {
          var at = lower.indexOf(want, from);
          if (at < 0) break;
          occ += 1;
          try {
            var probe = document.createRange();
            probe.setStart(node, at);
            probe.setEnd(node, at + needle.length);
            if (
              range.compareBoundaryPoints(Range.END_TO_START, probe) > 0 &&
              range.compareBoundaryPoints(Range.START_TO_END, probe) < 0
            ) {
              return String(occ);
            }
          } catch (err) {}
          from = at + Math.max(1, want.length);
        }
      }
    }
    return occ ? "1" : "";
  }

  function sentenceBounds(hay, at, end) {
    var start = 0;
    var i;
    for (i = at - 1; i >= 0; i -= 1) {
      var ch = hay.charAt(i);
      if (
        (ch === "." || ch === "!" || ch === "?" || ch === "\u3002") &&
        (i + 1 >= hay.length || /\s/.test(hay.charAt(i + 1)))
      ) {
        start = i + 1;
        while (start < at && /\s/.test(hay.charAt(start))) start += 1;
        break;
      }
      if (ch === "\n") {
        start = i + 1;
        while (start < at && /\s/.test(hay.charAt(start))) start += 1;
        break;
      }
    }
    var sentEnd = hay.length;
    for (i = Math.max(end - 1, 0); i < hay.length; i += 1) {
      var c = hay.charAt(i);
      if (
        (c === "." || c === "!" || c === "?" || c === "\u3002") &&
        (i + 1 >= hay.length || /\s/.test(hay.charAt(i + 1)))
      ) {
        sentEnd = i + 1;
        break;
      }
      if (c === "\n") {
        sentEnd = i;
        break;
      }
    }
    if (sentEnd < end) sentEnd = end;
    return { start: start, end: sentEnd };
  }

  function contextSnippet(source, highlight, beforeCount, afterCount) {
    var hay = plainText(source);
    var needle = plainText(highlight);
    if (!needle) return hay;
    if (!hay) return needle;
    var at = hay.toLowerCase().indexOf(needle.toLowerCase());
    if (at < 0) return needle;
    var end = at + needle.length;
    // Full sentence that contains the highlight, plus a little surrounding text.
    var bounds = sentenceBounds(hay, at, end);
    var sentence = hay.slice(bounds.start, bounds.end).replace(/\s+/g, " ").trim();
    var beforeWords = hay.slice(0, bounds.start).trim().split(/\s+/).filter(Boolean);
    var afterWords = hay.slice(bounds.end).trim().split(/\s+/).filter(Boolean);
    var headCount = beforeCount == null ? 8 : beforeCount;
    var tailCount = afterCount == null ? 8 : afterCount;
    var head = beforeWords.slice(Math.max(0, beforeWords.length - headCount)).join(" ");
    var tail = afterWords.slice(0, tailCount).join(" ");
    var out = "";
    if (beforeWords.length > headCount) out += "\u2026";
    if (head) out += head + " ";
    out += sentence;
    if (tail) out += " " + tail;
    if (afterWords.length > tailCount) out += "\u2026";
    return out.replace(/\s+/g, " ").trim();
  }

  function displaySnippet(item) {
    if (item && item.clauseText && item.find) {
      return contextSnippet(item.clauseText, item.find, 8, 8);
    }
    return String((item && (item.snippet || item.find)) || "");
  }

  function selectedPassage() {
    var policy = document.querySelector(".policy-text");
    var page = pageIdentity();
    if (!policy || !page) return null;
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount || sel.isCollapsed) return null;
    var range = sel.getRangeAt(0);
    if (!policy.contains(range.startContainer) || !policy.contains(range.endContainer)) return null;
    var text = plainText(sel.toString());
    if (text.length < 2) return null;
    var startEl = elementOf(range.startContainer);
    var block = startEl && startEl.closest ? startEl.closest("p") : null;
    if (!block || !policy.contains(block)) return null;
    var passage = passageFor(block, policy);
    if (!passage.text) return null;
    var heading = sectionHeadingFor(block, policy);
    var title = sectionTitleFor(block, policy);
    if (!title) return null;
    var anchor = sectionAnchorFor(block, policy) || passage.anchor;
    var n = selectionOccurrence(heading, policy, text, range);
    return cleanItem({
      href: page.href,
      find: text,
      n: n,
      title: title,
      snippet: contextSnippet(passage.text, text, 8, 8),
      clause: passage.number,
      clauseText: passage.text,
      anchor: anchor,
      doc: page.doc,
      number: page.number,
      sectionName: sectionNameFromIndex(page) || pageSectionLabel() || "",
      addedAt: Date.now()
    });
  }

  function hideSelectMenu() {
    selectMenu.hidden = true;
    pendingSelection = null;
  }

  function showSelectMenu(event, item) {
    pendingSelection = item;
    var saved = indexOf(item.id) >= 0;
    selectAdd.textContent = saved ? "Already in the cart" : "Add highlight to cart";
    selectAdd.disabled = saved;
    selectNote.textContent = "Saves the highlight under this section title.";
    selectMenu.hidden = false;
    selectMenu.style.left = "0px";
    selectMenu.style.top = "0px";
    var rect = selectMenu.getBoundingClientRect();
    var x = Math.max(8, Math.min(event.clientX, window.innerWidth - rect.width - 8));
    var y = Math.max(8, Math.min(event.clientY, window.innerHeight - rect.height - 8));
    selectMenu.style.left = x + "px";
    selectMenu.style.top = y + "px";
    suspendMenuDismiss = true;
    try { selectAdd.focus({ preventScroll: true }); } catch (err) { selectAdd.focus(); }
    window.setTimeout(function () { suspendMenuDismiss = false; }, 200);
  }

  function bindSourceHint() {
    var policy = document.querySelector(".policy-text");
    if (!policy || !pageIdentity() || document.querySelector(".cart-select-hint")) return;
    var hint = document.createElement("p");
    hint.className = "fine cart-select-hint no-print";
    hint.textContent = "Select words or a sentence with the cursor. Highlight and add to cart appears beside the selection and saves the clause with those words highlighted.";
    policy.parentNode.insertBefore(hint, policy);
  }

  var GUIDE_KEY = "hksarg-hub:source-cart-guide";

  function bindSourceGuide() {
    var policy = document.querySelector(".policy-text");
    var sidenav = document.querySelector(".shell > .sidenav");
    if (!policy || !pageIdentity() || !sidenav || document.querySelector(".source-rail")) return;
    var rail = document.createElement("div");
    rail.className = "source-rail";
    sidenav.parentNode.insertBefore(rail, sidenav);
    rail.appendChild(sidenav);
    var dismissed = false;
    try { dismissed = localStorage.getItem(GUIDE_KEY) === "closed"; } catch (err) {}
    if (dismissed) return;
    var guide = document.createElement("aside");
    guide.className = "source-cart-guide no-print";
    guide.setAttribute("role", "note");
    var text = document.createElement("p");
    text.textContent = "Highlight words in the source with the cursor, then click Highlight and add to cart. The clause is kept in the notepad for later reference.";
    var close = document.createElement("button");
    close.type = "button";
    close.className = "source-cart-guide-close";
    close.setAttribute("aria-label", "Close reminder");
    close.textContent = "\u00d7";
    close.addEventListener("click", function () {
      try { localStorage.setItem(GUIDE_KEY, "closed"); } catch (err) {}
      guide.remove();
    });
    guide.append(text, close);
    rail.appendChild(guide);
  }

  var addFloat = null;
  var pendingHighlight = null;
  var skipAddClick = false;
  var addFloatTimer = 0;
  var addFloatPlaceQueued = false;
  var ADD_FLOAT_LABEL = "Highlight and add to cart";

  function paintAddFloatLabel(added) {
    if (!addFloat) return;
    addFloat.classList.toggle("is-added", !!added);
    addFloat.replaceChildren();
    if (added) {
      addFloat.textContent = "Added";
      return;
    }
    addFloat.append("Highlight and", document.createElement("br"), "add to cart");
  }

  function syncAddFloat() {
    if (!addFloat) return;
    var item = selectedPassage();
    pendingHighlight = item;
    if (!item) {
      paintAddFloatLabel(false);
      addFloat.hidden = true;
      addFloat.classList.remove("is-ready");
      addFloat.classList.remove("is-following");
      addFloat.setAttribute("aria-pressed", "false");
      addFloat.setAttribute("aria-label", "Select words in the source with the cursor, then add the highlight to the cart");
      return;
    }
    var saved = indexOf(item.id) >= 0;
    paintAddFloatLabel(saved);
    addFloat.hidden = false;
    addFloat.classList.toggle("is-ready", !saved);
    addFloat.classList.add("is-following");
    addFloat.setAttribute("aria-pressed", saved ? "true" : "false");
    addFloat.setAttribute("title", saved ? "Added" : ADD_FLOAT_LABEL);
    addFloat.setAttribute("aria-label", saved
      ? "Added to the cart under “" + item.title + "”"
      : "Highlight and add to cart under “" + item.title + "”");
    queuePlaceAddFloat();
  }

  function playAdded() {
    function kick(el, cls) {
      if (!el) return;
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
    }
    kick(addFloat, "is-pop");
    kick(toggle, "is-bump");
    if (!toggle) return;
    var reduce = false;
    try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (err) {}
    if (reduce) return;
    var pop = document.createElement("span");
    pop.className = "saved-cart-pop";
    pop.setAttribute("aria-hidden", "true");
    pop.textContent = "+1";
    toggle.appendChild(pop);
    window.setTimeout(function () {
      if (pop.parentNode) pop.parentNode.removeChild(pop);
    }, 800);
  }

  function obstacleRects() {
    var rects = [];
    var cart = document.querySelector(".saved-cart");
    if (cart) {
      rects.push(cart.getBoundingClientRect());
      var cartPanel = cart.querySelector(".saved-cart-panel");
      if (cartPanel && !cartPanel.hidden) rects.push(cartPanel.getBoundingClientRect());
    }
    var back = document.querySelector(".page-float, .return-float");
    if (back) rects.push(back.getBoundingClientRect());
    var guide = document.querySelector(".source-cart-guide");
    if (guide) rects.push(guide.getBoundingClientRect());
    return rects;
  }

  function rectsOverlap(a, b, gap) {
    return a.left < b.right + gap && a.right > b.left - gap &&
      a.top < b.bottom + gap && a.bottom > b.top - gap;
  }

  function selectionAnchor() {
    var policy = document.querySelector(".policy-text");
    var sel = window.getSelection();
    if (!policy || !sel || !sel.rangeCount || sel.isCollapsed) return null;
    var range = sel.getRangeAt(0);
    if (!policy.contains(range.startContainer) || !policy.contains(range.endContainer)) return null;
    var list = range.getClientRects();
    var viewTop = 8;
    var viewBottom = window.innerHeight - 8;
    for (var i = 0; i < list.length; i += 1) {
      var rect = list[i];
      if (rect.width < 1 && rect.height < 1) continue;
      if (rect.bottom > viewTop && rect.top < viewBottom) return rect;
    }
    return null;
  }

  function placeAddFloat() {
    if (!addFloat) return;
    var anchor = pendingHighlight ? selectionAnchor() : null;
    if (!anchor) {
      addFloat.hidden = true;
      return;
    }
    addFloat.hidden = false;
    var gap = 8;
    var margin = 8;
    var width = addFloat.offsetWidth;
    var height = addFloat.offsetHeight;
    if (!width || !height) return;
    var maxX = Math.max(margin, window.innerWidth - width - margin);
    var maxY = Math.max(margin, window.innerHeight - height - margin);
    function clamp(x, y) {
      return {
        x: Math.max(margin, Math.min(x, maxX)),
        y: Math.max(margin, Math.min(y, maxY))
      };
    }
    function boxOf(point) {
      return {
        left: point.x,
        top: point.y,
        right: point.x + width,
        bottom: point.y + height
      };
    }
    var policy = document.querySelector(".policy-text");
    var policyBox = policy ? policy.getBoundingClientRect() : null;
    var textBoxes = [];
    if (policy) {
      var blocks = policy.querySelectorAll("p");
      for (var b = 0; b < blocks.length; b += 1) textBoxes.push(blocks[b].getBoundingClientRect());
    }
    textBoxes.push(anchor);
    var obstacles = obstacleRects();
    var sideRoom = false;
    if (policyBox) {
      sideRoom = policyBox.left - margin >= width + gap ||
        window.innerWidth - margin - policyBox.right >= width + gap;
    }
    if (sideRoom && policyBox) obstacles.push(policyBox);
    else obstacles = obstacles.concat(textBoxes);
    var chrome = document.querySelectorAll(".mast, .topnav, .version, .crumb, .sidenav");
    for (var h = 0; h < chrome.length; h += 1) obstacles.push(chrome[h].getBoundingClientRect());
    var midY = anchor.top + (anchor.height - height) / 2;
    var candidates = [];
    if (policyBox) {
      candidates.push({ x: policyBox.left - width - gap, y: midY });
      candidates.push({ x: policyBox.right + gap, y: midY });
    }
    candidates.push({ x: anchor.left - width - gap, y: midY });
    candidates.push({ x: anchor.right + gap, y: midY });
    candidates.push({ x: margin, y: midY });
    function clearOf(point) {
      var box = boxOf(point);
      for (var i = 0; i < obstacles.length; i += 1) {
        if (rectsOverlap(box, obstacles[i], 4)) return false;
      }
      return true;
    }
    var chosen = null;
    for (var c = 0; c < candidates.length; c += 1) {
      var base = candidates[c];
      for (var step = 0; step < 28; step += 1) {
        var dy = step === 0 ? 0 : (step % 2 ? 1 : -1) * Math.ceil(step / 2) * 14;
        var point = clamp(base.x, base.y + dy);
        if (clearOf(point)) {
          chosen = point;
          break;
        }
      }
      if (chosen) break;
    }
    if (!chosen) {
      var park = clamp(margin, maxY);
      var cartBox = document.querySelector(".saved-cart");
      if (cartBox && rectsOverlap(boxOf(park), cartBox.getBoundingClientRect(), gap)) {
        park = clamp(margin, cartBox.getBoundingClientRect().top - height - gap);
      }
      if (rectsOverlap(boxOf(park), anchor, 2)) {
        park = clamp(margin, anchor.top - height - gap);
      }
      chosen = park;
    }
    addFloat.style.left = Math.round(chosen.x) + "px";
    addFloat.style.top = Math.round(chosen.y) + "px";
    addFloat.style.right = "auto";
    addFloat.style.bottom = "auto";
  }

  function queuePlaceAddFloat() {
    if (!addFloat || addFloatPlaceQueued) return;
    addFloatPlaceQueued = true;
    window.requestAnimationFrame(function () {
      addFloatPlaceQueued = false;
      placeAddFloat();
    });
  }

  function commitHighlight() {
    var item = pendingHighlight || selectedPassage();
    if (!item) {
      if (!addFloat) return;
      addFloat.hidden = true;
      return;
    }
    var added = add(item);
    if (added || indexOf(item.id) >= 0) playAdded();
    syncAddFloat();
  }

  function bindAddFloat() {
    var policy = document.querySelector(".policy-text");
    if (!policy || !pageIdentity() || document.querySelector(".cart-add-float")) return;
    addFloat = document.createElement("button");
    addFloat.type = "button";
    addFloat.className = "cart-add-float no-print";
    addFloat.hidden = true;
    paintAddFloatLabel(false);
    document.body.appendChild(addFloat);
    syncAddFloat();
    document.addEventListener("selectionchange", syncAddFloat);
    window.addEventListener("scroll", queuePlaceAddFloat, true);
    window.addEventListener("resize", queuePlaceAddFloat);
    addFloat.addEventListener("pointerdown", function (event) {
      if (event.button !== 0) return;
      event.preventDefault();
      pendingHighlight = selectedPassage();
    });
    addFloat.addEventListener("pointerup", function (event) {
      if (event.button !== 0) return;
      var rect = addFloat.getBoundingClientRect();
      var inside = event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) return;
      skipAddClick = true;
      commitHighlight();
      window.setTimeout(function () { skipAddClick = false; }, 0);
    });
    addFloat.addEventListener("pointercancel", function () {
      skipAddClick = true;
    });
    addFloat.addEventListener("click", function () {
      if (skipAddClick) {
        skipAddClick = false;
        return;
      }
      commitHighlight();
    });
  }

  importBtn.addEventListener("click", function () {
    importInput.click();
  });
  importInput.addEventListener("change", function () {
    var file = importInput.files && importInput.files[0];
    importInput.value = "";
    if (!file) return;
    if (!/\.csv$/i.test(file.name || "")) {
      window.alert(importRejectMessage("extension"));
      return;
    }
    if (!isCsvFile(file)) {
      window.alert(importRejectMessage("mime"));
      return;
    }
    if (file.size > CSV_MAX_BYTES) {
      window.alert(importRejectMessage("size"));
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      try {
        reportImport(importCsvText(String(reader.result || "")));
      } catch (err) {
        window.alert(importRejectMessage(err && err.message));
      }
    };
    reader.onerror = function () {
      window.alert("Could not read that file. The cart was not changed.");
    };
    reader.readAsText(file);
  });
  selectAdd.addEventListener("click", function () {
    var item = pendingSelection;
    hideSelectMenu();
    if (!item) return;
    if (add(item)) openPanel();
  });
  document.addEventListener("contextmenu", function (event) {
    if (selectMenu.contains(event.target)) return;
    var item = selectedPassage();
    if (!item) {
      hideSelectMenu();
      return;
    }
    event.preventDefault();
    showSelectMenu(event, item);
  });
  document.addEventListener("pointerdown", function (event) {
    if (selectMenu.hidden || selectMenu.contains(event.target)) return;
    hideSelectMenu();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !selectMenu.hidden) hideSelectMenu();
  });
  window.addEventListener("scroll", function () {
    if (!suspendMenuDismiss) hideSelectMenu();
  }, true);
  window.addEventListener("resize", function () {
    if (!suspendMenuDismiss) hideSelectMenu();
  });
  bindSourceHint();
  bindSourceGuide();
  bindAddFloat();

  toggle.addEventListener("click", function () {
    if (panel.hidden) openPanel();
    else closePanel();
  });
  closeBtn.addEventListener("click", closePanel);
  pdfBtn.addEventListener("click", printPdf);
  csvBtn.addEventListener("click", downloadCsv);
  clearBtn.addEventListener("click", clearAll);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !panel.hidden && selectMenu.hidden) closePanel();
  });
  document.addEventListener("pointerdown", function (event) {
    if (panel.hidden || root.contains(event.target)) return;
    if (event.target.closest && event.target.closest("[data-cart-save], .source-search, .topnav-search-panel, .cart-select-menu, .cart-add-float")) return;
    panel.hidden = true;
    syncChrome();
  });

  window.HubCart = {
    key: function (raw) {
      var item = cleanItem(raw);
      return item ? item.id : "";
    },
    has: function (id) { return indexOf(id) >= 0; },
    add: add,
    remove: remove,
    reload: reloadFromStorage
  };

  function cartFingerprint(list) {
    return list.map(function (item) {
      return [
        item.id,
        item.addedAt || 0,
        item.sectionName || "",
        item.title || ""
      ].join("\u0001");
    }).join("\u0002");
  }

  function reloadFromStorage() {
    var next = load();
    if (sortMode === "section") next.sort(compareBySection);
    else next.sort(compareByAdded);
    if (cartFingerprint(next) === cartFingerprint(items)) return false;
    items = next;
    render();
    syncChrome();
    changed();
    return true;
  }

  function onCartPageResume() {
    reloadFromStorage();
  }

  // bfcache / Back restore keeps the old in-memory cart; re-read storage when the page returns.
  window.addEventListener("pageshow", onCartPageResume);
  window.addEventListener("popstate", onCartPageResume);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") onCartPageResume();
  });
  window.addEventListener("storage", function (event) {
    if (event.key === KEY || event.key === null) onCartPageResume();
  });

  if (sortMode === "section") items.sort(compareBySection);
  render();
  whenSourceIndexReady(enrichSectionNames);
})();
