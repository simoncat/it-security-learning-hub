(function () {
  var dataNode = document.getElementById("quiz-data");
  var root = document.getElementById("quiz-root");
  if (!dataNode || !root) return;

  var NAME_KEY = "hksarg-hub:certificate-name";
  var PASS_PCT = 80;
  var pageId = String(document.body.getAttribute("data-page-id") || "").slice(0, 80);
  if (!/^[A-Za-z0-9._:-]{1,80}$/.test(pageId)) pageId = "";
  var QUIZ_PREFIX = "hksarg-hub:quiz:";
  var quizKey = pageId ? QUIZ_PREFIX + pageId : "";

  var data = {};
  try {
    data = JSON.parse(dataNode.textContent) || {};
  } catch (err) {
    root.textContent = "This self-check could not load.";
    return;
  }
  var questions = Array.isArray(data.questions) ? data.questions : [];
  var quizTitle = cleanName(data.title || pageHeading() || "Self-check", 120) || "Self-check";
  var quizChapter = cleanName(data.chapter || "", 180);
  var selections = {};
  var allowedMod = { shall: true, should: true, may: true, appc: true };
  var lastResult = null;

  function readStored() {
    if (!quizKey) return null;
    try {
      var raw = localStorage.getItem(quizKey);
      if (!raw || raw.length > 200000) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
      return parsed;
    } catch (err) {
      return null;
    }
  }

  function writeStored(record) {
    if (!quizKey) return;
    try {
      localStorage.setItem(quizKey, JSON.stringify(record));
    } catch (err) {}
  }

  function clearStored() {
    if (!quizKey) return;
    try {
      localStorage.removeItem(quizKey);
    } catch (err) {}
  }

  questions.forEach(function (question) {
    if (!question || typeof question !== "object") return;
    var fieldset = document.createElement("fieldset");
    fieldset.className = "q";
    var qid = String(question.id || "").replace(/[^\w.-]/g, "").slice(0, 64);
    if (!qid) return;
    fieldset.dataset.qid = qid;

    var legend = document.createElement("legend");
    if (question.modalityTag && allowedMod[question.modalityTag]) {
      var badge = document.createElement("span");
      badge.className = "badge badge-" + question.modalityTag;
      badge.textContent = question.modalityTag === "appc" ? "App C" : question.modalityTag.charAt(0).toUpperCase() + question.modalityTag.slice(1);
      legend.appendChild(badge);
      legend.appendChild(document.createTextNode(" "));
    }
    legend.appendChild(document.createTextNode(String(question.prompt || "")));
    fieldset.appendChild(legend);

    (Array.isArray(question.choices) ? question.choices : []).forEach(function (choice, index) {
      var label = document.createElement("label");
      var input = document.createElement("input");
      input.type = "radio";
      input.name = qid;
      input.value = String(index);
      input.addEventListener("change", function () { selections[qid] = index; });
      label.appendChild(input);
      label.appendChild(document.createTextNode(" " + String(choice || "")));
      fieldset.appendChild(label);
    });

    var rationale = document.createElement("p");
    rationale.className = "rationale";
    rationale.hidden = true;
    rationale.textContent = String(question.rationale || "");
    fieldset.appendChild(rationale);
    root.appendChild(fieldset);
  });

  var scoreBox = document.createElement("div");
  scoreBox.className = "score-box";
  scoreBox.hidden = true;
  scoreBox.setAttribute("aria-live", "polite");
  var actions = document.createElement("div");
  actions.className = "toolbar no-print";
  var scoreBtn = document.createElement("button");
  scoreBtn.type = "button";
  scoreBtn.className = "btn btn-primary";
  scoreBtn.textContent = "Check score";
  var resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "btn btn-ghost";
  resetBtn.textContent = "Reset";
  actions.appendChild(scoreBtn);
  actions.appendChild(resetBtn);
  root.before(actions);
  root.after(scoreBox);

  function pageHeading() {
    var h1 = document.querySelector("main h1");
    return h1 ? h1.textContent : "";
  }

  function cleanName(value, max) {
    return String(value == null ? "" : value)
      .replace(/[\u0000-\u001f\u007f]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, max || 80);
  }

  function loadStoredName() {
    try {
      return cleanName(localStorage.getItem(NAME_KEY) || "", 80);
    } catch (err) {
      return "";
    }
  }

  function storeName(name) {
    try {
      localStorage.setItem(NAME_KEY, name);
    } catch (err) {}
  }

  function formatCertDate(date) {
    try {
      return new Intl.DateTimeFormat("en-HK", {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "Asia/Hong_Kong"
      }).format(date);
    } catch (err) {
      return date.toISOString().slice(0, 10);
    }
  }

  function stampForFile(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, "0");
    var d = String(date.getDate()).padStart(2, "0");
    return y + m + d;
  }

  function wrapLines(ctx, text, maxWidth) {
    var words = String(text || "").split(/\s+/).filter(Boolean);
    if (!words.length) return [""];
    var lines = [];
    var current = words[0];
    for (var i = 1; i < words.length; i += 1) {
      var trial = current + " " + words[i];
      if (ctx.measureText(trial).width <= maxWidth) current = trial;
      else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    return lines;
  }

  function bytesFromDataUrl(dataUrl) {
    var parts = String(dataUrl || "").split(",");
    if (parts.length < 2) throw new Error("image");
    var binary = atob(parts[1]);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function buildPdfFromJpeg(jpegBytes, widthPx, heightPx) {
    // Fit the canvas into an A4 landscape page in PDF points (1/72").
    var pageW = 841.89;
    var pageH = 595.28;
    var contentStream = "q\n" + pageW + " 0 0 " + pageH + " 0 0 cm\n/Im0 Do\nQ\n";

    function enc(str) {
      return new TextEncoder().encode(str);
    }
    function concat(chunks) {
      var total = 0;
      chunks.forEach(function (c) { total += c.length; });
      var out = new Uint8Array(total);
      var at = 0;
      chunks.forEach(function (c) {
        out.set(c, at);
        at += c.length;
      });
      return out;
    }

    var header = new Uint8Array([
      0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a,
      0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a
    ]);
    var obj1Head = enc(
      "1 0 obj\n<< /Type /XObject /Subtype /Image /Width " + widthPx +
      " /Height " + heightPx +
      " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " +
      jpegBytes.length + " >>\nstream\n"
    );
    var obj1Tail = enc("\nendstream\nendobj\n");
    var obj2 = enc(
      "2 0 obj\n<< /Length " + contentStream.length + " >>\nstream\n" +
      contentStream + "endstream\nendobj\n"
    );
    var obj3 = enc(
      "3 0 obj\n<< /Type /Page /Parent 4 0 R /MediaBox [0 0 " + pageW + " " + pageH +
      "] /Resources << /XObject << /Im0 1 0 R >> >> /Contents 2 0 R >>\nendobj\n"
    );
    var obj4 = enc("4 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");
    var obj5 = enc("5 0 obj\n<< /Type /Catalog /Pages 4 0 R >>\nendobj\n");

    var offsets = [0];
    var pos = 0;
    var built = [];
    function push(chunk, isObjectStart) {
      if (isObjectStart) offsets.push(pos);
      built.push(chunk);
      pos += chunk.length;
    }
    push(header, false);
    push(obj1Head, true);
    push(jpegBytes, false);
    push(obj1Tail, false);
    push(obj2, true);
    push(obj3, true);
    push(obj4, true);
    push(obj5, true);

    var xrefPos = pos;
    var xrefLines = ["xref\n0 6\n", "0000000000 65535 f \n"];
    for (var i = 1; i <= 5; i += 1) {
      xrefLines.push(String(offsets[i]).padStart(10, "0") + " 00000 n \n");
    }
    push(enc(xrefLines.join("")), false);
    push(enc("trailer\n<< /Size 6 /Root 5 0 R >>\nstartxref\n" + xrefPos + "\n%%EOF\n"), false);
    return concat(built);
  }

  function drawCertificate(opts) {
    var width = 1684;
    var height = 1190;
    var canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    var ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");

    ctx.fillStyle = "#f4f7fb";
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "#0e2744";
    ctx.lineWidth = 10;
    ctx.strokeRect(48, 48, width - 96, height - 96);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#2f6fed";
    ctx.strokeRect(72, 72, width - 144, height - 144);

    ctx.fillStyle = "#0e2744";
    ctx.font = "600 36px Georgia, 'Times New Roman', serif";
    ctx.textAlign = "center";
    ctx.fillText("HKSARG IT Security Learning Hub", width / 2, 180);

    ctx.font = "700 64px Georgia, 'Times New Roman', serif";
    ctx.fillText("Certificate of completion", width / 2, 280);

    ctx.fillStyle = "#334155";
    ctx.font = "28px Georgia, 'Times New Roman', serif";
    ctx.fillText("This certifies that", width / 2, 360);

    ctx.fillStyle = "#0e2744";
    ctx.font = "700 56px Georgia, 'Times New Roman', serif";
    var nameLines = wrapLines(ctx, opts.name, width - 280);
    var nameY = 440;
    nameLines.slice(0, 2).forEach(function (line, index) {
      ctx.fillText(line, width / 2, nameY + index * 64);
    });

    ctx.fillStyle = "#334155";
    ctx.font = "28px Georgia, 'Times New Roman', serif";
    ctx.fillText("completed the self-check topic", width / 2, 580);

    ctx.fillStyle = "#0e2744";
    ctx.font = "700 40px Georgia, 'Times New Roman', serif";
    wrapLines(ctx, opts.topic, width - 280).slice(0, 3).forEach(function (line, index) {
      ctx.fillText(line, width / 2, 650 + index * 48);
    });

    ctx.fillStyle = "#334155";
    ctx.font = "26px Georgia, 'Times New Roman', serif";
    var chapterLabel = opts.chapter
      ? "Corresponding chapter / source: " + opts.chapter
      : "Corresponding chapter recorded on the quiz page.";
    wrapLines(ctx, chapterLabel, width - 280).slice(0, 3).forEach(function (line, index) {
      ctx.fillText(line, width / 2, 820 + index * 36);
    });

    ctx.font = "26px Georgia, 'Times New Roman', serif";
    ctx.fillText(
      "Score: " + opts.percent + "% (" + opts.correct + " of " + opts.total + ")  ·  Date: " + opts.dateLabel,
      width / 2,
      960
    );

    ctx.font = "22px Georgia, 'Times New Roman', serif";
    ctx.fillStyle = "#64748b";
    wrapLines(
      ctx,
      "Learning aid only. Not an official qualification, endorsement, or departmental sign-off. Authoritative text remains S17, G3, Security Regulations, and B/D local policies.",
      width - 280
    ).slice(0, 3).forEach(function (line, index) {
      ctx.fillText(line, width / 2, 1030 + index * 30);
    });

    return canvas;
  }

  function downloadCertificate(name) {
    if (!lastResult || lastResult.percent < PASS_PCT) return;
    var now = new Date();
    var canvas = drawCertificate({
      name: name,
      topic: quizTitle,
      chapter: quizChapter,
      percent: lastResult.percent,
      correct: lastResult.correct,
      total: lastResult.total,
      dateLabel: formatCertDate(now)
    });
    var dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    var jpegBytes = bytesFromDataUrl(dataUrl);
    var pdfBytes = buildPdfFromJpeg(jpegBytes, canvas.width, canvas.height);
    var blob = new Blob([pdfBytes], { type: "application/pdf" });
    var link = document.createElement("a");
    var safeTopic = quizTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "quiz";
    link.href = URL.createObjectURL(blob);
    link.download = "hub-certificate-" + safeTopic + "-" + stampForFile(now) + ".pdf";
    link.click();
    window.setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
  }

  function renderCertificatePanel(percent) {
    var panel = document.createElement("div");
    panel.className = "cert-panel no-print";
    var lead = document.createElement("p");
    lead.textContent = "Score " + percent + "% — you can download a completion certificate PDF.";
    panel.appendChild(lead);

    var form = document.createElement("form");
    form.className = "cert-form";
    form.setAttribute("novalidate", "");

    var field = document.createElement("div");
    field.className = "cert-field";
    var label = document.createElement("label");
    label.setAttribute("for", "quiz-cert-name");
    label.textContent = "Name on certificate";
    var input = document.createElement("input");
    input.id = "quiz-cert-name";
    input.name = "certificate-name";
    input.type = "text";
    input.autocomplete = "name";
    input.maxLength = 80;
    input.required = true;
    input.placeholder = "Enter your name";
    input.value = loadStoredName();
    field.appendChild(label);
    field.appendChild(input);

    var button = document.createElement("button");
    button.type = "submit";
    button.className = "btn btn-primary";
    button.textContent = "Download certificate PDF";

    form.appendChild(field);
    form.appendChild(button);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = cleanName(input.value, 80);
      if (!name) {
        input.focus();
        window.alert("Enter the name to show on the certificate.");
        return;
      }
      storeName(name);
      try {
        downloadCertificate(name);
      } catch (err) {
        window.alert("Could not create the certificate PDF in this browser.");
      }
    });
    panel.appendChild(form);

    var note = document.createElement("p");
    note.className = "cert-note";
    note.textContent = "The PDF stays on your device. It is a learning-aid record, not an official qualification.";
    panel.appendChild(note);
    return panel;
  }

  function clearMarks() {
    root.querySelectorAll(".q").forEach(function (fieldset) {
      fieldset.classList.remove("is-scored");
      fieldset.querySelectorAll("label").forEach(function (label) {
        label.classList.remove("is-correct", "is-wrong");
      });
      var rationale = fieldset.querySelector(".rationale");
      if (rationale) rationale.hidden = true;
    });
    scoreBox.hidden = true;
    scoreBox.replaceChildren();
    lastResult = null;
  }

  function applyScore(persist) {
    var correct = 0;
    var answered = 0;
    questions.forEach(function (question) {
      if (!question || typeof question !== "object") return;
      var qid = String(question.id || "").replace(/[^\w.-]/g, "").slice(0, 64);
      if (!qid) return;
      var fieldset = root.querySelector('[data-qid="' + qid + '"]');
      if (!fieldset) return;
      var chosen = Object.prototype.hasOwnProperty.call(selections, qid) ? selections[qid] : null;
      if (chosen !== null) answered += 1;
      if (chosen === question.answerIndex) correct += 1;
      fieldset.classList.add("is-scored");
      fieldset.querySelectorAll("label").forEach(function (label, index) {
        label.classList.toggle("is-correct", index === question.answerIndex);
        label.classList.toggle("is-wrong", chosen === index && index !== question.answerIndex);
      });
      fieldset.querySelector(".rationale").hidden = false;
    });
    var total = questions.length;
    var percent = total ? Math.round((correct / total) * 100) : 0;
    lastResult = { correct: correct, answered: answered, total: total, percent: percent };

    scoreBox.hidden = false;
    scoreBox.replaceChildren();
    var title = document.createElement("p");
    title.textContent = "Score: " + correct + " of " + total + " (" + percent + "%).";
    var detail = document.createElement("p");
    detail.textContent = "Answered " + answered + " of " + total + ". Unanswered questions count as not correct. Nothing is submitted.";
    scoreBox.appendChild(title);
    scoreBox.appendChild(detail);
    if (percent >= PASS_PCT) {
      scoreBox.appendChild(renderCertificatePanel(percent));
      var nameInput = scoreBox.querySelector("#quiz-cert-name");
      if (nameInput && !nameInput.value) nameInput.focus();
    } else {
      var need = document.createElement("p");
      need.textContent = "Score " + PASS_PCT + "% or higher to download a completion certificate for this topic.";
      scoreBox.appendChild(need);
    }

    if (persist && quizKey) {
      var cleanSelections = {};
      Object.keys(selections).forEach(function (qid) {
        var value = selections[qid];
        if (typeof value !== "number" || !isFinite(value)) return;
        cleanSelections[qid] = value;
      });
      writeStored({
        quizId: pageId,
        title: quizTitle,
        scoredAt: new Date().toISOString(),
        correct: correct,
        answered: answered,
        total: questions.length,
        percent: percent,
        selections: cleanSelections
      });
    }
  }

  function restoreFromStorage() {
    var stored = readStored();
    if (!stored) return;
    var saved = stored.selections;
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return;
    Object.keys(saved).forEach(function (qid) {
      var index = saved[qid];
      if (typeof index !== "number" || !isFinite(index)) return;
      var input = root.querySelector('input[name="' + qid + '"][value="' + String(index) + '"]');
      if (!input) return;
      input.checked = true;
      selections[qid] = index;
    });
    if (Object.keys(selections).length || typeof stored.correct === "number") {
      applyScore(false);
    }
  }

  scoreBtn.addEventListener("click", function () {
    applyScore(true);
  });

  resetBtn.addEventListener("click", function () {
    selections = {};
    root.querySelectorAll("input[type='radio']").forEach(function (input) { input.checked = false; });
    clearMarks();
    clearStored();
  });

  restoreFromStorage();
})();
