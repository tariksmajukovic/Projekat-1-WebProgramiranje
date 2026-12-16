document.addEventListener("DOMContentLoaded", function () {
  // Navigacija i padajući meni
  var dropdown = document.querySelector(".dropdown");
  var toggle = document.getElementById("funZoneToggle");
  var buttons = document.querySelectorAll("[data-section]");
  var sections = document.querySelectorAll(".view-section");

  function openSection(id) {
    if (!id) return;
    for (var i = 0; i < sections.length; i++) {
      sections[i].classList.toggle("active", sections[i].id === "section-" + id);
    }
    for (var j = 0; j < buttons.length; j++) {
      buttons[j].classList.toggle("active", buttons[j].getAttribute("data-section") === id);
    }
    if (dropdown) {
      dropdown.classList.remove("open");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (toggle && dropdown) {
    toggle.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      dropdown.classList.toggle("open");
    });

    document.addEventListener("click", function (e) {
      if (!dropdown.contains(e.target)) {
        dropdown.classList.remove("open");
      }
    });
  }

  for (var k = 0; k < buttons.length; k++) {
    buttons[k].addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      openSection(this.getAttribute("data-section"));
    });
  }

  // Pomoćne funkcije za PNG i PDF izvoz
  function canvasToDownload(canvas, fileName) {
    var link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = fileName;
    link.click();
  }

  function exportElementToPng(elementId, fileName) {
    var area = document.getElementById(elementId);
    if (!area || typeof html2canvas === "undefined") {
      alert("Biblioteka za snimanje nije učitana.");
      return;
    }
    html2canvas(area, { scale: 2, useCORS: true, backgroundColor: "#ffffff" }).then(function (canvas) {
      canvasToDownload(canvas, fileName);
    });
  }

  function exportCanvasToPdf(canvas, fileName, orientation) {
    if (!canvas || !window.jspdf) {
      alert("PDF biblioteka nije učitana.");
      return;
    }
    var imgData = canvas.toDataURL("image/png");
    var jsPDF = window.jspdf.jsPDF;
    var pdf = new jsPDF(orientation || "l", "mm", "a4");
    var pageW = pdf.internal.pageSize.getWidth() - 20;
    var pageH = pdf.internal.pageSize.getHeight() - 20;
    var ratio = Math.min(pageW / canvas.width, pageH / canvas.height);
    var w = canvas.width * ratio;
    var h = canvas.height * ratio;
    pdf.addImage(imgData, "PNG", 10, 10, w, h);
    pdf.save(fileName);
  }

  function exportElementToPdf(elementId, fileName, orientation) {
    var area = document.getElementById(elementId);
    if (!area || typeof html2canvas === "undefined" || !window.jspdf) {
      alert("PDF biblioteka nije učitana.");
      return;
    }
    html2canvas(area, { scale: 2, useCORS: true, backgroundColor: "#ffffff" }).then(function (canvas) {
      exportCanvasToPdf(canvas, fileName, orientation);
    });
  }

  // Zajednički mailto pop-up
  var mailModal = document.getElementById("mailModal");
  var mailModalTitle = document.getElementById("mailModalTitle");
  var mailRecipientInput = document.getElementById("mailRecipientInput");
  var mailSubjectInput = document.getElementById("mailSubjectInput");
  var mailBodyInput = document.getElementById("mailBodyInput");
  var mailSendBtn = document.getElementById("mailSendBtn");
  var mailCancelBtn = document.getElementById("mailCancelBtn");

  var mailTriggers = document.querySelectorAll(".btn-mail");
  for (var m = 0; m < mailTriggers.length; m++) {
    mailTriggers[m].addEventListener("click", function () {
      var boardName = this.getAttribute("data-board-name") || "Board";
      mailModalTitle.textContent = "Pošalji mailom — " + boardName;
      mailRecipientInput.value = "";
      mailSubjectInput.value = "Izvoz: " + boardName;
      mailBodyInput.value = "Poštovani,\n\nŠaljem sadržaj sekcije " + boardName + " iz projekta Web programiranje.";
      mailModal.classList.add("open");
      mailRecipientInput.focus();
    });
  }

  if (mailCancelBtn) {
    mailCancelBtn.addEventListener("click", function () {
      mailRecipientInput.value = "";
      mailSubjectInput.value = "";
      mailBodyInput.value = "";
      mailModal.classList.remove("open");
    });
  }

  if (mailSendBtn) {
    mailSendBtn.addEventListener("click", function () {
      var email = mailRecipientInput.value.trim();
      if (!email) {
        alert("Unesite e-mail adresu primaoca.");
        return;
      }
      var subject = encodeURIComponent(mailSubjectInput.value.trim() || "Izvoz ploče");
      var body = encodeURIComponent(mailBodyInput.value.trim() || "");
      window.location.href = "mailto:" + encodeURIComponent(email) + "?subject=" + subject + "&body=" + body;
      mailRecipientInput.value = "";
      mailModal.classList.remove("open");
    });
  }

  // BINGO
  var rows = document.querySelectorAll("#bingo-table tr");
  var cells = document.querySelectorAll("#bingo-table td:not(.free-space)");
  var bingoCounter = document.getElementById("bingo-counter");
  var bingoWinBanner = document.getElementById("bingo-win-banner");

  function checkBingoStatus() {
    var grid = [];
    var markedCount = 0;
    for (var r = 0; r < rows.length; r++) {
      var tds = rows[r].querySelectorAll("td");
      var rowArr = [];
      for (var c = 0; c < tds.length; c++) {
        var isMarked = tds[c].classList.contains("marked");
        if (isMarked) markedCount++;
        rowArr.push(isMarked);
      }
      grid.push(rowArr);
    }

    if (bingoCounter) {
      bingoCounter.textContent = "Označeno: " + markedCount + " / 25";
    }

    var hasBingo = false;
    for (var i = 0; i < 5; i++) {
      if (grid[i][0] && grid[i][1] && grid[i][2] && grid[i][3] && grid[i][4]) hasBingo = true;
      if (grid[0][i] && grid[1][i] && grid[2][i] && grid[3][i] && grid[4][i]) hasBingo = true;
    }
    if (grid[0][0] && grid[1][1] && grid[2][2] && grid[3][3] && grid[4][4]) hasBingo = true;
    if (grid[0][4] && grid[1][3] && grid[2][2] && grid[3][1] && grid[4][0]) hasBingo = true;

    if (bingoWinBanner) {
      bingoWinBanner.classList.toggle("visible", hasBingo);
    }
  }

  for (var b = 0; b < cells.length; b++) {
    cells[b].addEventListener("click", function () {
      this.classList.toggle("marked");
      checkBingoStatus();
    });
  }

  var resetBingo = document.getElementById("btn-bingo-reset");
  if (resetBingo) {
    resetBingo.addEventListener("click", function () {
      for (var r = 0; r < cells.length; r++) {
        cells[r].classList.remove("marked");
      }
      checkBingoStatus();
    });
  }

  var pngBingo = document.getElementById("btn-bingo-png");
  if (pngBingo) {
    pngBingo.addEventListener("click", function () {
      exportElementToPng("bingo-export-area", "bingo-challenge.png");
    });
  }

  var pdfBingo = document.getElementById("btn-bingo-pdf");
  if (pdfBingo) {
    pdfBingo.addEventListener("click", function () {
      exportElementToPdf("bingo-export-area", "bingo-challenge.pdf", "p");
    });
  }

  checkBingoStatus();

  // KVIZ (10 pitanja)
  var checkQuiz = document.getElementById("btn-check-quiz");
  var quizForm = document.getElementById("quiz-form");
  var quizResult = document.getElementById("quiz-result");

  function sameArray(a, b) {
    if (a.length !== b.length) return false;
    var sa = a.slice().sort();
    var sb = b.slice().sort();
    for (var i = 0; i < sa.length; i++) {
      if (sa[i] !== sb[i]) return false;
    }
    return true;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  if (checkQuiz && quizForm && quizResult) {
    checkQuiz.addEventListener("click", function () {
      var fd = new FormData(quizForm);
      var score = 0;
      var checks = [
        { q: "Pitanje 1", ok: fd.get("q1") === "a", tip: "Cascading Style Sheets" },
        { q: "Pitanje 2", ok: fd.get("q2") === "color", tip: "color" },
        { q: "Pitanje 3", ok: sameArray(fd.getAll("q3"), ["var", "let", "const"]), tip: "var, let i const" },
        { q: "Pitanje 4", ok: fd.get("q4") === "hash", tip: "# (taraba)" },
        { q: "Pitanje 5", ok: fd.get("q5") === "script", tip: '<script src="app.js"></script>' },
        { q: "Pitanje 6", ok: sameArray(fd.getAll("q6"), ["relative", "absolute", "fixed"]), tip: "relative, absolute i fixed" },
        { q: "Pitanje 7", ok: fd.get("q7") === "getId", tip: 'document.getElementById("naslov")' },
        { q: "Pitanje 8", ok: fd.get("q8") === "border-radius", tip: "border-radius" },
        { q: "Pitanje 9", ok: sameArray(fd.getAll("q9"), ["get", "post"]), tip: "GET i POST" },
        { q: "Pitanje 10", ok: fd.get("q10") === "strict", tip: "===" }
      ];

      var itemsHtml = "";
      for (var i = 0; i < checks.length; i++) {
        if (checks[i].ok) score++;
        itemsHtml += "<li><strong>" + escapeHtml(checks[i].q) + ":</strong> " +
          (checks[i].ok ? "Tačno" : "Netačno (tačno: " + escapeHtml(checks[i].tip) + ")") + "</li>";
      }

      var total = checks.length;
      var pct = Math.round((score / total) * 100);
      quizResult.innerHTML =
        "<div><strong>Rezultat: " + score + " / " + total + " (" + pct + "%)</strong></div>" +
        "<ul class='quiz-breakdown'>" + itemsHtml + "</ul>";
      quizResult.classList.add("visible");
    });

    quizForm.addEventListener("reset", function () {
      quizResult.innerHTML = "";
      quizResult.classList.remove("visible");
    });
  }

  // 1. INTERAKTIVNI WHITEBOARD
  var wbCanvas = document.getElementById("wb-canvas");
  if (wbCanvas) {
    var wbCtx = wbCanvas.getContext("2d");
    wbCtx.fillStyle = "#ffffff";
    wbCtx.fillRect(0, 0, wbCanvas.width, wbCanvas.height);

    var wbColor = document.getElementById("wb-color");
    var wbSize = document.getElementById("wb-size");
    var wbSizeLabel = document.getElementById("wb-size-label");
    var wbEraserBtn = document.getElementById("wb-eraser-btn");
    var wbClearBtn = document.getElementById("wb-clear-btn");
    var wbPngBtn = document.getElementById("wb-png-btn");
    var wbPdfBtn = document.getElementById("wb-pdf-btn");
    var swatches = document.querySelectorAll(".swatch");

    var wbDrawing = false;
    var wbErasing = false;

    function getWbCoords(e) {
      var rect = wbCanvas.getBoundingClientRect();
      var clientX = e.clientX || (e.touches && e.touches[0] && e.touches[0].clientX);
      var clientY = e.clientY || (e.touches && e.touches[0] && e.touches[0].clientY);
      return {
        x: (clientX - rect.left) * (wbCanvas.width / rect.width),
        y: (clientY - rect.top) * (wbCanvas.height / rect.height)
      };
    }

    function startWbDraw(e) {
      wbDrawing = true;
      var pos = getWbCoords(e);
      wbCtx.beginPath();
      wbCtx.moveTo(pos.x, pos.y);
    }

    function drawWb(e) {
      if (!wbDrawing) return;
      var pos = getWbCoords(e);
      wbCtx.lineWidth = wbSize.value;
      wbCtx.lineCap = "round";
      wbCtx.strokeStyle = wbErasing ? "#ffffff" : wbColor.value;
      wbCtx.lineTo(pos.x, pos.y);
      wbCtx.stroke();
      wbCtx.beginPath();
      wbCtx.moveTo(pos.x, pos.y);
    }

    function stopWbDraw() {
      wbDrawing = false;
      wbCtx.beginPath();
    }

    wbCanvas.addEventListener("mousedown", startWbDraw);
    wbCanvas.addEventListener("mousemove", drawWb);
    window.addEventListener("mouseup", stopWbDraw);

    wbCanvas.addEventListener("touchstart", function (e) {
      e.preventDefault();
      startWbDraw(e);
    });
    wbCanvas.addEventListener("touchmove", function (e) {
      e.preventDefault();
      drawWb(e);
    });
    wbCanvas.addEventListener("touchend", stopWbDraw);

    if (wbSize && wbSizeLabel) {
      wbSize.addEventListener("input", function () {
        wbSizeLabel.textContent = wbSize.value + "px";
      });
    }

    if (wbColor) {
      wbColor.addEventListener("input", function () {
        wbErasing = false;
        if (wbEraserBtn) wbEraserBtn.textContent = "Briši";
      });
    }

    for (var s = 0; s < swatches.length; s++) {
      swatches[s].addEventListener("click", function () {
        var col = this.getAttribute("data-color");
        if (wbColor) wbColor.value = col;
        wbErasing = false;
        if (wbEraserBtn) wbEraserBtn.textContent = "Briši";
      });
    }

    if (wbEraserBtn) {
      wbEraserBtn.addEventListener("click", function () {
        wbErasing = !wbErasing;
        wbEraserBtn.textContent = wbErasing ? "Piši" : "Briši";
      });
    }

    if (wbClearBtn) {
      wbClearBtn.addEventListener("click", function () {
        wbCtx.fillStyle = "#ffffff";
        wbCtx.fillRect(0, 0, wbCanvas.width, wbCanvas.height);
      });
    }

    if (wbPngBtn) {
      wbPngBtn.addEventListener("click", function () {
        canvasToDownload(wbCanvas, "whiteboard.png");
      });
    }

    if (wbPdfBtn) {
      wbPdfBtn.addEventListener("click", function () {
        exportCanvasToPdf(wbCanvas, "whiteboard.pdf", "l");
      });
    }
  }

  // 2. VISUAL BOARD
  var vbBoard = document.getElementById("vb-board");
  var vbNoteColor = document.getElementById("vb-note-color");
  var vbAddNote = document.getElementById("vb-add-note");
  var vbAddImage = document.getElementById("vb-add-image");
  var vbFileInput = document.getElementById("vb-file-input");
  var vbAddQuote = document.getElementById("vb-add-quote");
  var vbSaveBtn = document.getElementById("vb-save-btn");
  var vbClearBtn = document.getElementById("vb-clear-btn");
  var vbPdfBtn = document.getElementById("vb-pdf-btn");

  function makeDraggable(el) {
    var dragging = false;
    var offsetX = 0;
    var offsetY = 0;

    el.addEventListener("mousedown", function (e) {
      if (e.target.classList.contains("vb-delete") || e.target.isContentEditable) return;
      dragging = true;
      var rect = el.getBoundingClientRect();
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
      el.style.zIndex = 20;
    });

    window.addEventListener("mousemove", function (e) {
      if (!dragging || !vbBoard) return;
      var boardRect = vbBoard.getBoundingClientRect();
      var x = e.clientX - boardRect.left - offsetX;
      var y = e.clientY - boardRect.top - offsetY;
      x = Math.max(0, Math.min(x, vbBoard.clientWidth - el.offsetWidth));
      y = Math.max(0, Math.min(y, vbBoard.clientHeight - el.offsetHeight));
      el.style.left = x + "px";
      el.style.top = y + "px";
    });

    window.addEventListener("mouseup", function () {
      if (dragging) {
        dragging = false;
        el.style.zIndex = 1;
        saveVbState();
      }
    });
  }

  function createVbItem(type, content, x, y, bgColor) {
    if (!vbBoard) return;
    var item = document.createElement("div");
    item.className = "vb-item";
    item.setAttribute("data-type", type);
    item.style.left = (x || 24) + "px";
    item.style.top = (y || 24) + "px";

    var delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "vb-delete";
    delBtn.textContent = "×";
    delBtn.title = "Obriši";
    delBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      item.remove();
      saveVbState();
    });
    item.appendChild(delBtn);

    if (type === "note") {
      item.classList.add("vb-note");
      item.style.backgroundColor = bgColor || (vbNoteColor ? vbNoteColor.value : "#fdfd96");
      var body = document.createElement("div");
      body.contentEditable = "true";
      body.textContent = content || "Nova bilješka...";
      body.addEventListener("input", saveVbState);
      item.appendChild(body);
    } else if (type === "quote") {
      item.classList.add("vb-quote");
      var qBody = document.createElement("div");
      qBody.contentEditable = "true";
      qBody.textContent = content || "\"Učenje kroz praksu gradi znanje.\"";
      qBody.addEventListener("input", saveVbState);
      item.appendChild(qBody);
    } else if (type === "image") {
      item.classList.add("vb-img");
      var img = document.createElement("img");
      img.src = content || "slike/logo-ipi.png";
      img.alt = "Slika";
      item.appendChild(img);
    }

    makeDraggable(item);
    vbBoard.appendChild(item);
  }

  function saveVbState() {
    if (!vbBoard) return;
    var items = vbBoard.querySelectorAll(".vb-item");
    var data = [];
    for (var i = 0; i < items.length; i++) {
      var el = items[i];
      var type = el.getAttribute("data-type");
      var content = "";
      if (type === "image") {
        var img = el.querySelector("img");
        content = img ? img.src : "";
      } else {
        var div = el.querySelector("div");
        content = div ? div.textContent : "";
      }
      data.push({
        type: type,
        content: content,
        left: parseInt(el.style.left, 10) || 24,
        top: parseInt(el.style.top, 10) || 24,
        bgColor: el.style.backgroundColor || ""
      });
    }
    localStorage.setItem("wp_visual_board_data", JSON.stringify(data));
  }

  function loadVbState() {
    if (!vbBoard) return;
    var raw = localStorage.getItem("wp_visual_board_data");
    if (!raw) {
      createVbItem("note", "Projekat 1 — Visual Board", 28, 28, "#fdfd96");
      createVbItem("quote", "\"Jednostavnost je preduslov pouzdanosti.\"", 265, 50, "");
      return;
    }
    try {
      var arr = JSON.parse(raw);
      for (var i = 0; i < arr.length; i++) {
        createVbItem(arr[i].type, arr[i].content, arr[i].left, arr[i].top, arr[i].bgColor);
      }
    } catch (err) {}
  }

  if (vbAddNote) {
    vbAddNote.addEventListener("click", function () {
      createVbItem("note", "Nova bilješka...", 36, 36, vbNoteColor ? vbNoteColor.value : "#fdfd96");
      saveVbState();
    });
  }

  if (vbAddQuote) {
    vbAddQuote.addEventListener("click", function () {
      createVbItem("quote", "\"Novi citat za inspiraciju.\"", 65, 65, "");
      saveVbState();
    });
  }

  if (vbAddImage) {
    vbAddImage.addEventListener("click", function () {
      var choice = prompt("Unesite URL slike (ili ostavite prazno za izbor slike sa računara):", "");
      if (choice === null) return;
      if (choice.trim() !== "") {
        createVbItem("image", choice.trim(), 90, 90, "");
        saveVbState();
      } else if (vbFileInput) {
        vbFileInput.click();
      }
    });
  }

  if (vbFileInput) {
    vbFileInput.addEventListener("change", function () {
      var file = vbFileInput.files && vbFileInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        createVbItem("image", ev.target.result, 95, 95, "");
        saveVbState();
      };
      reader.readAsDataURL(file);
      vbFileInput.value = "";
    });
  }

  if (vbSaveBtn) {
    vbSaveBtn.addEventListener("click", function () {
      saveVbState();
      alert("Visual Board je snimljen.");
    });
  }

  if (vbClearBtn) {
    vbClearBtn.addEventListener("click", function () {
      if (vbBoard) vbBoard.innerHTML = "";
      localStorage.removeItem("wp_visual_board_data");
    });
  }

  if (vbPdfBtn) {
    vbPdfBtn.addEventListener("click", function () {
      exportElementToPdf("vb-export-area", "visual-board.pdf", "l");
    });
  }

  loadVbState();

  // 3. KANBAN BOARD
  var kbTodo = document.getElementById("kb-todo");
  var kbProgress = document.getElementById("kb-progress");
  var kbDone = document.getElementById("kb-done");
  var kbAddBtn = document.getElementById("kb-add-btn");
  var kbPngBtn = document.getElementById("kb-png-btn");
  var kbPdfBtn = document.getElementById("kb-pdf-btn");
  var kbClearBtn = document.getElementById("kb-clear-btn");

  var kbTaskModal = document.getElementById("kbTaskModal");
  var kbTaskInput = document.getElementById("kbTaskInput");
  var kbColumnSelect = document.getElementById("kbColumnSelect");
  var kbModalAdd = document.getElementById("kbModalAdd");
  var kbModalCancel = document.getElementById("kbModalCancel");

  var kbClearModal = document.getElementById("kbClearModal");
  var kbClearYes = document.getElementById("kbClearYes");
  var kbClearNo = document.getElementById("kbClearNo");

  var draggedTask = null;

  function saveKanbanState() {
    if (!kbTodo || !kbProgress || !kbDone) return;
    var state = { todo: [], progress: [], done: [] };
    var lists = { todo: kbTodo, progress: kbProgress, done: kbDone };
    for (var key in lists) {
      var tasks = lists[key].querySelectorAll(".kb-task-text");
      for (var i = 0; i < tasks.length; i++) {
        state[key].push(tasks[i].textContent);
      }
    }
    localStorage.setItem("wp_kanban_state", JSON.stringify(state));
  }

  function createKanbanTask(text, columnKey) {
    var card = document.createElement("div");
    card.className = "kb-task";
    card.draggable = true;

    var span = document.createElement("span");
    span.className = "kb-task-text";
    span.textContent = text;
    card.appendChild(span);

    var del = document.createElement("button");
    del.type = "button";
    del.className = "kb-task-del";
    del.textContent = "×";
    del.title = "Obriši zadatak";
    del.addEventListener("click", function (e) {
      e.stopPropagation();
      card.remove();
      saveKanbanState();
    });
    card.appendChild(del);

    card.addEventListener("dragstart", function () {
      draggedTask = card;
      setTimeout(function () {
        card.style.opacity = "0.5";
      }, 0);
    });

    card.addEventListener("dragend", function () {
      card.style.opacity = "1";
      draggedTask = null;
      saveKanbanState();
    });

    var targetList = kbTodo;
    if (columnKey === "progress" && kbProgress) targetList = kbProgress;
    if (columnKey === "done" && kbDone) targetList = kbDone;
    if (targetList) targetList.appendChild(card);
  }

  var taskLists = document.querySelectorAll(".kb-task-list");
  for (var l = 0; l < taskLists.length; l++) {
    taskLists[l].addEventListener("dragover", function (e) {
      e.preventDefault();
    });
    taskLists[l].addEventListener("drop", function (e) {
      e.preventDefault();
      if (draggedTask) {
        this.appendChild(draggedTask);
        saveKanbanState();
      }
    });
  }

  function loadKanbanState() {
    if (!kbTodo || !kbProgress || !kbDone) return;
    kbTodo.innerHTML = "";
    kbProgress.innerHTML = "";
    kbDone.innerHTML = "";

    var raw = localStorage.getItem("wp_kanban_state");
    if (!raw) {
      createKanbanTask("Završiti Bingo i Kviz sekcije", "todo");
      createKanbanTask("Urediti Whiteboard, Visual Board i Kanban", "progress");
      createKanbanTask("Postaviti jedinstveni index.html okvir", "done");
      return;
    }
    try {
      var st = JSON.parse(raw);
      (st.todo || []).forEach(function (t) { createKanbanTask(t, "todo"); });
      (st.progress || []).forEach(function (t) { createKanbanTask(t, "progress"); });
      (st.done || []).forEach(function (t) { createKanbanTask(t, "done"); });
    } catch (err) {}
  }

  if (kbAddBtn && kbTaskModal && kbTaskInput) {
    kbAddBtn.addEventListener("click", function () {
      kbTaskInput.value = "";
      if (kbColumnSelect) kbColumnSelect.value = "todo";
      kbTaskModal.classList.add("open");
      kbTaskInput.focus();
    });
  }

  if (kbModalCancel && kbTaskModal) {
    kbModalCancel.addEventListener("click", function () {
      kbTaskInput.value = "";
      kbTaskModal.classList.remove("open");
    });
  }

  if (kbModalAdd && kbTaskInput && kbTaskModal) {
    kbModalAdd.addEventListener("click", function () {
      var val = kbTaskInput.value.trim();
      if (!val) {
        alert("Unesite tekst zadatka.");
        return;
      }
      var col = kbColumnSelect ? kbColumnSelect.value : "todo";
      createKanbanTask(val, col);
      saveKanbanState();
      kbTaskInput.value = "";
      kbTaskModal.classList.remove("open");
    });
  }

  if (kbClearBtn && kbClearModal) {
    kbClearBtn.addEventListener("click", function () {
      kbClearModal.classList.add("open");
    });
  }

  if (kbClearNo && kbClearModal) {
    kbClearNo.addEventListener("click", function () {
      kbClearModal.classList.remove("open");
    });
  }

  if (kbClearYes && kbClearModal) {
    kbClearYes.addEventListener("click", function () {
      if (kbTodo) kbTodo.innerHTML = "";
      if (kbProgress) kbProgress.innerHTML = "";
      if (kbDone) kbDone.innerHTML = "";
      localStorage.removeItem("wp_kanban_state");
      kbClearModal.classList.remove("open");
    });
  }

  if (kbPngBtn) {
    kbPngBtn.addEventListener("click", function () {
      exportElementToPng("kb-export-area", "kanban-board.png");
    });
  }

  if (kbPdfBtn) {
    kbPdfBtn.addEventListener("click", function () {
      exportElementToPdf("kb-export-area", "kanban-board.pdf", "l");
    });
  }

  loadKanbanState();

  // 4. 3D AKVARIJUM I 3D POLICA (360° ROTACIJA + LED RASVJETA + SNAPSHOT TRENUTNOG UGLA)
  var aqTank = document.getElementById("aq-tank");
  var aqCenterStage = document.getElementById("aq-center-stage");
  var aqSides = document.querySelectorAll(".aq-side");
  var aqRig3d = document.getElementById("aq-rig-3d");
  var aqViewport = document.getElementById("aq-viewport");
  var aqZoomStage = document.getElementById("aq-zoom-stage");
  var aqWaterSelect = document.getElementById("aq-water-color");
  var aqWaterChips = document.querySelectorAll(".aq-water-chip");
  var aqLedToggle = document.getElementById("aq-led-toggle");
  var aqLedSelect = document.getElementById("aq-led-color");
  var aqLedChips = document.querySelectorAll(".aq-led-chip");
  var aqLedStrip = document.getElementById("aq-led-strip");
  var aqLedBeam = document.getElementById("aq-led-beam");
  var aqSwimBtn = document.getElementById("aq-swim-btn");
  var aqFeedBtn = document.getElementById("aq-feed-btn");
  var aqClearBtn = document.getElementById("aq-clear-btn");
  var aqPngBtn = document.getElementById("aq-png-btn");
  var aqPdfBtn = document.getElementById("aq-pdf-btn");
  var aqZoomInBtn = document.getElementById("aq-zoom-in");
  var aqZoomOutBtn = document.getElementById("aq-zoom-out");
  var aqZoomResetBtn = document.getElementById("aq-zoom-reset");
  var aqRotLeftBtn = document.getElementById("aq-rot-left");
  var aqRotRightBtn = document.getElementById("aq-rot-right");
  var aqRotLabel = document.getElementById("aq-rot-label");
  var aqZoomLabel = document.getElementById("aq-zoom-label");
  var aqAddButtons = document.querySelectorAll(".aq-add");

  var aqSwimEnabled = true;
  var aqZoom = 1;
  var aqRotX = 0;
  var aqRotY = 0;
  var aqCurrentWater = "#7ec8f2";
  var aqLedEnabled = true;
  var aqCurrentLed = "#e0f7ff";
  var aqEntities = [];
  var aqFoods = [];
  var aqBubbles = [];

  function getStageContainer() {
    return aqCenterStage || aqTank;
  }

  function ensureCenterBackdrop() {
    var stage = getStageContainer();
    if (!stage) return;
    if (!stage.querySelector(".aq-caustics")) {
      var caustics = document.createElement("div");
      caustics.className = "aq-caustics";
      caustics.setAttribute("aria-hidden", "true");
      stage.appendChild(caustics);
    }
    if (!stage.querySelector(".aq-castle-bg")) {
      var castle = document.createElement("div");
      castle.className = "aq-castle-bg";
      castle.setAttribute("aria-hidden", "true");
      castle.textContent = "🏰";
      stage.appendChild(castle);
    }
    if (!stage.querySelector(".aq-sand")) {
      var sand = document.createElement("div");
      sand.className = "aq-sand";
      stage.appendChild(sand);
    }
  }

  function hexToRgba(hex, alpha) {
    var clean = String(hex || "#e0f7ff").replace("#", "").trim();
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    var num = parseInt(clean, 16);
    if (isNaN(num)) return "rgba(224, 247, 255, " + alpha + ")";
    var r = (num >> 16) & 255;
    var g = (num >> 8) & 255;
    var b = num & 255;
    return "rgba(" + r + ", " + g + ", " + b + ", " + alpha + ")";
  }

  function applyAquariumLed() {
    var rig = aqRig3d || aqViewport;
    if (rig) {
      rig.classList.toggle("aq-led-off", !aqLedEnabled);
    }
    if (aqLedToggle) {
      aqLedToggle.textContent = aqLedEnabled ? "LED: Uklj" : "LED: Isklj";
      aqLedToggle.classList.toggle("btn-secondary", !aqLedEnabled);
    }
    if (aqLedSelect) {
      aqLedSelect.value = aqCurrentLed;
    }
    for (var c = 0; c < aqLedChips.length; c++) {
      var chipColor = aqLedChips[c].getAttribute("data-color");
      aqLedChips[c].classList.toggle("active", chipColor && chipColor.toLowerCase() === aqCurrentLed.toLowerCase());
    }

    if (aqLedStrip) {
      aqLedStrip.style.background = aqCurrentLed;
      aqLedStrip.style.boxShadow = aqLedEnabled
        ? "0 0 18px " + aqCurrentLed + ", 0 0 36px " + aqCurrentLed
        : "none";
    }
    if (aqLedBeam) {
      aqLedBeam.style.background =
        "linear-gradient(180deg, " +
        hexToRgba(aqCurrentLed, 0.42) +
        " 0%, " +
        hexToRgba(aqCurrentLed, 0.14) +
        " 55%, " +
        hexToRgba(aqCurrentLed, 0.02) +
        " 100%)";
    }
    for (var i = 0; i < aqSides.length; i++) {
      if (!aqSides[i].classList.contains("aq-bottom")) {
        aqSides[i].style.boxShadow = aqLedEnabled
          ? "inset 0 0 22px " + hexToRgba(aqCurrentLed, 0.45) + ", 0 0 14px " + hexToRgba(aqCurrentLed, 0.25)
          : "inset 0 0 12px rgba(15, 23, 42, 0.25)";
      }
    }
  }

  if (aqLedToggle) {
    aqLedToggle.addEventListener("click", function () {
      aqLedEnabled = !aqLedEnabled;
      applyAquariumLed();
    });
  }

  if (aqLedSelect) {
    aqLedSelect.addEventListener("change", function () {
      aqCurrentLed = aqLedSelect.value;
      if (!aqLedEnabled) aqLedEnabled = true;
      applyAquariumLed();
    });
  }

  for (var lc = 0; lc < aqLedChips.length; lc++) {
    aqLedChips[lc].addEventListener("click", function () {
      aqCurrentLed = this.getAttribute("data-color") || "#e0f7ff";
      if (!aqLedEnabled) aqLedEnabled = true;
      applyAquariumLed();
    });
  }

  function normalizeDeg(deg) {
    var d = Math.round(deg) % 360;
    if (d < 0) d += 360;
    return d;
  }

  function applyAquariumTransform() {
    aqZoom = Math.max(0.55, Math.min(1.4, Number(aqZoom.toFixed(2))));
    aqRotX = Math.max(-35, Math.min(35, aqRotX));

    if (aqZoomStage) {
      aqZoomStage.style.transform = "scale(" + aqZoom + ")";
    }
    if (aqRig3d) {
      aqRig3d.style.transform = "rotateX(" + aqRotX.toFixed(1) + "deg) rotateY(" + aqRotY.toFixed(1) + "deg)";
    }
    if (aqZoomLabel) {
      aqZoomLabel.textContent = Math.round(aqZoom * 100) + "%";
    }
    if (aqRotLabel) {
      aqRotLabel.textContent = normalizeDeg(aqRotY) + "° / " + Math.round(aqRotX) + "°";
    }
  }

  if (aqZoomInBtn) {
    aqZoomInBtn.addEventListener("click", function () {
      aqZoom += 0.1;
      applyAquariumTransform();
    });
  }

  if (aqZoomOutBtn) {
    aqZoomOutBtn.addEventListener("click", function () {
      aqZoom -= 0.1;
      applyAquariumTransform();
    });
  }

  if (aqRotLeftBtn) {
    aqRotLeftBtn.addEventListener("click", function () {
      aqRotY -= 30;
      applyAquariumTransform();
    });
  }

  if (aqRotRightBtn) {
    aqRotRightBtn.addEventListener("click", function () {
      aqRotY += 30;
      applyAquariumTransform();
    });
  }

  if (aqZoomResetBtn) {
    aqZoomResetBtn.addEventListener("click", function () {
      aqZoom = 1;
      aqRotX = 0;
      aqRotY = 0;
      applyAquariumTransform();
    });
  }

  if (aqViewport) {
    aqViewport.addEventListener("wheel", function (e) {
      e.preventDefault();
      aqZoom += e.deltaY < 0 ? 0.08 : -0.08;
      applyAquariumTransform();
    }, { passive: false });

    // 360° okretanje 3D akvarijuma i 3D police prevlačenjem po sceni
    var rotatingScene = false;
    var rotStartX = 0;
    var rotStartY = 0;

    aqViewport.addEventListener("mousedown", function (e) {
      if (e.target.closest(".aq-item") || e.target.closest(".aq-delete")) return;
      rotatingScene = true;
      rotStartX = e.clientX;
      rotStartY = e.clientY;
      aqViewport.classList.add("rotating");
    });

    window.addEventListener("mousemove", function (e) {
      if (!rotatingScene) return;
      var dx = e.clientX - rotStartX;
      var dy = e.clientY - rotStartY;
      rotStartX = e.clientX;
      rotStartY = e.clientY;
      aqRotY += dx * 0.55;
      aqRotX -= dy * 0.35;
      applyAquariumTransform();
    });

    window.addEventListener("mouseup", function () {
      if (rotatingScene) {
        rotatingScene = false;
        aqViewport.classList.remove("rotating");
      }
    });
  }

  function setAquariumWaterColor(colorHex) {
    aqCurrentWater = colorHex;
    for (var i = 0; i < aqSides.length; i++) {
      if (!aqSides[i].classList.contains("aq-top") && !aqSides[i].classList.contains("aq-bottom")) {
        aqSides[i].style.backgroundColor = colorHex;
      }
    }
    if (aqWaterSelect) {
      aqWaterSelect.value = colorHex;
    }
    for (var c = 0; c < aqWaterChips.length; c++) {
      var chipColor = aqWaterChips[c].getAttribute("data-color");
      aqWaterChips[c].classList.toggle("active", chipColor && chipColor.toLowerCase() === colorHex.toLowerCase());
    }
  }

  if (aqWaterSelect) {
    aqWaterSelect.addEventListener("change", function () {
      setAquariumWaterColor(aqWaterSelect.value);
    });
  }

  for (var wc = 0; wc < aqWaterChips.length; wc++) {
    aqWaterChips[wc].addEventListener("click", function () {
      setAquariumWaterColor(this.getAttribute("data-color"));
    });
  }

  function spawnBubble(x, y) {
    var stage = getStageContainer();
    if (!stage) return;
    var b = document.createElement("div");
    b.className = "aq-bubble";
    b.style.left = x + "px";
    b.style.top = y + "px";
    stage.appendChild(b);
    aqBubbles.push({
      el: b,
      x: x,
      y: y,
      vy: 1.4 + Math.random() * 1.1,
      drift: (Math.random() - 0.5) * 0.8
    });
  }

  function makeTankDraggable(el, entityObj) {
    var dragging = false;
    var offsetX = 0;
    var offsetY = 0;

    el.addEventListener("mousedown", function (e) {
      if (e.target.classList.contains("aq-delete")) return;
      e.stopPropagation();
      dragging = true;
      if (entityObj) entityObj.dragging = true;
      var rect = el.getBoundingClientRect();
      offsetX = (e.clientX - rect.left) / aqZoom;
      offsetY = (e.clientY - rect.top) / aqZoom;
      el.style.zIndex = 20;
    });

    window.addEventListener("mousemove", function (e) {
      var stage = getStageContainer();
      if (!dragging || !stage) return;
      var stageRect = stage.getBoundingClientRect();
      var unscaledW = stage.clientWidth || (aqTank ? aqTank.clientWidth : 560);
      var unscaledH = stage.clientHeight || (aqTank ? aqTank.clientHeight : 310);
      var x = (e.clientX - stageRect.left) / aqZoom - offsetX;
      var y = (e.clientY - stageRect.top) / aqZoom - offsetY;
      x = Math.max(0, Math.min(x, unscaledW - el.offsetWidth));
      y = Math.max(0, Math.min(y, unscaledH - el.offsetHeight - 8));
      el.style.left = x + "px";
      el.style.top = y + "px";
      if (entityObj) {
        entityObj.x = x;
        entityObj.y = y;
      }
    });

    window.addEventListener("mouseup", function () {
      if (dragging) {
        dragging = false;
        if (entityObj) entityObj.dragging = false;
        el.style.zIndex = 12;
      }
    });
  }

  function getSpeciesSpeed(species) {
    if (species === "dolphin") return 2.15;
    if (species === "shark") return 1.85;
    if (species === "whale") return 0.52;
    if (species === "tropical") return 1.25;
    if (species === "crab") return 0.75;
    if (species === "octopus") return 0.95;
    return 0.9;
  }

  function addAquariumItem(type, species, emojiChar, sizeClass, x, y) {
    var stage = getStageContainer();
    if (!stage) return;
    ensureCenterBackdrop();

    var item = document.createElement("div");
    item.className = "aq-item " + (sizeClass || "size-md");
    item.setAttribute("data-aq-type", type);
    item.setAttribute("data-aq-species", species || "fish");

    var sprite = document.createElement("span");
    sprite.className = "aq-sprite";
    sprite.textContent = emojiChar;
    item.appendChild(sprite);

    var delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "aq-delete";
    delBtn.textContent = "×";
    delBtn.title = "Obriši";
    item.appendChild(delBtn);

    stage.appendChild(item);

    var tankW = stage.clientWidth || (aqTank ? aqTank.clientWidth : 560) || 560;
    var tankH = stage.clientHeight || (aqTank ? aqTank.clientHeight : 310) || 310;
    var sandHeight = 58;
    var elH = item.offsetHeight || 44;

    var aboveSandY = Math.max(20, tankH - sandHeight - elH - 10);
    var maxX = Math.max(40, tankW - (item.offsetWidth || 64) - 20);

    var defaultY = (type === "plant" || type === "decor")
      ? Math.max(18, aboveSandY + (Math.random() * 6 - 3))
      : (species === "crab" ? aboveSandY : 36 + Math.random() * 135);

    var startX = typeof x === "number" ? x : 24 + Math.random() * maxX;
    var startY = typeof y === "number" ? y : defaultY;

    item.style.left = startX + "px";
    item.style.top = startY + "px";

    var speedVal = getSpeciesSpeed(species);
    var dir = Math.random() < 0.5 ? -1 : 1;

    var entityObj = {
      el: item,
      type: type,
      species: species || "fish",
      emoji: emojiChar,
      sizeClass: sizeClass || "size-md",
      x: startX,
      y: startY,
      vx: dir * speedVal,
      baseSpeed: speedVal,
      phase: Math.random() * Math.PI * 2,
      burstTimer: 0,
      bloatTimer: 0,
      dragging: false
    };

    if (type === "fish" && entityObj.vx < 0) {
      item.classList.add("flipped");
    }

    delBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      removeAquariumEntity(entityObj);
    });

    makeTankDraggable(item, entityObj);
    aqEntities.push(entityObj);
  }

  function removeAquariumEntity(entityObj) {
    if (!entityObj) return;
    if (entityObj.el && entityObj.el.parentNode) {
      entityObj.el.remove();
    }
    aqEntities = aqEntities.filter(function (entry) {
      return entry !== entityObj;
    });
  }

  for (var a = 0; a < aqAddButtons.length; a++) {
    aqAddButtons[a].addEventListener("click", function () {
      addAquariumItem(
        this.getAttribute("data-aq-type"),
        this.getAttribute("data-aq-species"),
        this.getAttribute("data-aq-emoji"),
        this.getAttribute("data-aq-size")
      );
    });
  }

  if (aqSwimBtn) {
    aqSwimBtn.addEventListener("click", function () {
      aqSwimEnabled = !aqSwimEnabled;
      aqSwimBtn.textContent = aqSwimEnabled ? "Plivanje: Uklj" : "Plivanje: Isklj";
    });
  }

  if (aqFeedBtn) {
    aqFeedBtn.addEventListener("click", function () {
      var stage = getStageContainer();
      if (!stage) return;
      for (var f = 0; f < 16; f++) {
        var pellet = document.createElement("div");
        pellet.className = "aq-food";
        var px = 35 + Math.random() * Math.max(50, (stage.clientWidth || 560) - 70);
        var py = 14 + Math.random() * 35;
        pellet.style.left = px + "px";
        pellet.style.top = py + "px";
        stage.appendChild(pellet);

        aqFoods.push({
          el: pellet,
          x: px,
          y: py,
          vy: 1.1 + Math.random() * 0.6,
          eaten: false
        });
      }
    });
  }

  if (aqClearBtn) {
    aqClearBtn.addEventListener("click", function () {
      var stage = getStageContainer();
      var existing = stage ? stage.querySelectorAll(".aq-item, .aq-food, .aq-bubble") : [];
      for (var i = 0; i < existing.length; i++) {
        existing[i].remove();
      }
      aqEntities = [];
      aqFoods = [];
      aqBubbles = [];
    });
  }

  function renderCurrentAquariumSnapshotCanvas() {
    var snap = document.createElement("canvas");
    snap.width = 1120;
    snap.height = 680;
    var ctx = snap.getContext("2d");

    var roomGrad = ctx.createLinearGradient(0, 0, 0, snap.height);
    roomGrad.addColorStop(0, aqLedEnabled ? "#efe2cc" : "#b8ab97");
    roomGrad.addColorStop(0.67, aqLedEnabled ? "#dfc9a8" : "#9f917c");
    roomGrad.addColorStop(0.67, aqLedEnabled ? "#c4a67c" : "#87765e");
    roomGrad.addColorStop(1, aqLedEnabled ? "#a9875b" : "#6f5f49");
    ctx.fillStyle = roomGrad;
    ctx.fillRect(0, 0, snap.width, snap.height);

    ctx.fillStyle = "#bae6fd";
    ctx.fillRect(42, 40, 165, 195);
    ctx.strokeStyle = "#7c4d2b";
    ctx.lineWidth = 8;
    ctx.strokeRect(42, 40, 165, 195);
    ctx.beginPath();
    ctx.moveTo(124.5, 40);
    ctx.lineTo(124.5, 235);
    ctx.moveTo(42, 137.5);
    ctx.lineTo(207, 137.5);
    ctx.stroke();

    ctx.font = "76px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🪴", snap.width - 75, 420);

    var angleY = normalizeDeg(aqRotY);
    var mirrorX = false;
    var sideTitle = "Prednja strana (0°)";
    if (angleY >= 45 && angleY < 135) {
      sideTitle = "Desna strana (90°)";
    } else if (angleY >= 135 && angleY < 225) {
      sideTitle = "Zadnja strana (180°)";
      mirrorX = true;
    } else if (angleY >= 225 && angleY < 315) {
      sideTitle = "Lijeva strana (270°)";
      mirrorX = true;
    }

    var tankW = 780;
    var tankH = 420;
    var tankX = (snap.width - tankW) / 2;
    var tankY = 115;

    var depthShiftX = Math.round(Math.sin((angleY * Math.PI) / 180) * 28);
    var depthShiftY = Math.round((aqRotX / 35) * 18);

    ctx.fillStyle = "rgba(23, 37, 59, 0.25)";
    ctx.fillRect(tankX + depthShiftX, tankY - depthShiftY, tankW, tankH);

    var waterGrad = ctx.createLinearGradient(0, tankY, 0, tankY + tankH);
    waterGrad.addColorStop(0, "rgba(255,255,255,0.28)");
    waterGrad.addColorStop(0.65, "rgba(14,116,144,0.08)");
    waterGrad.addColorStop(1, "rgba(8,47,73,0.24)");

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(tankX, tankY, tankW, tankH, 14);
    ctx.clip();

    ctx.fillStyle = aqCurrentWater;
    ctx.fillRect(tankX, tankY, tankW, tankH);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(tankX, tankY, tankW, tankH);

    if (aqLedEnabled) {
      var ledGrad = ctx.createLinearGradient(0, tankY, 0, tankY + tankH);
      ledGrad.addColorStop(0, hexToRgba(aqCurrentLed, 0.42));
      ledGrad.addColorStop(0.6, hexToRgba(aqCurrentLed, 0.14));
      ledGrad.addColorStop(1, hexToRgba(aqCurrentLed, 0.02));
      ctx.fillStyle = ledGrad;
      ctx.fillRect(tankX, tankY, tankW, tankH);
    } else {
      ctx.fillStyle = "rgba(10, 20, 35, 0.35)";
      ctx.fillRect(tankX, tankY, tankW, tankH);
    }

    ctx.globalAlpha = 0.55;
    ctx.font = "156px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";
    ctx.fillText("🏰", tankX + tankW / 2, tankY + tankH - 135);
    ctx.globalAlpha = 1;

    var sandH = 78;
    var sandGrad = ctx.createLinearGradient(0, tankY + tankH - sandH, 0, tankY + tankH);
    sandGrad.addColorStop(0, "#f0d8ab");
    sandGrad.addColorStop(1, "#cf9f58");
    ctx.fillStyle = sandGrad;
    ctx.fillRect(tankX, tankY + tankH - sandH, tankW, sandH);

    ctx.strokeStyle = "#c2924c";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(tankX, tankY + tankH - sandH);
    ctx.lineTo(tankX + tankW, tankY + tankH - sandH);
    ctx.stroke();

    var stage = getStageContainer();
    var domW = (stage && stage.clientWidth) || (aqTank && aqTank.clientWidth) || 560;
    var domH = (stage && stage.clientHeight) || (aqTank && aqTank.clientHeight) || 310;
    var scaleX = tankW / domW;
    var scaleY = tankH / domH;

    for (var i = 0; i < aqEntities.length; i++) {
      var ent = aqEntities[i];
      var fontPx = 56;
      if (ent.sizeClass === "size-sm") fontPx = 38;
      else if (ent.sizeClass === "size-md") fontPx = 56;
      else if (ent.sizeClass === "size-lg") fontPx = 78;
      else if (ent.sizeClass === "size-xl") fontPx = 110;

      var relX = ent.x * scaleX + fontPx * 0.5;
      var relY = ent.y * scaleY + fontPx * 0.55;
      if (mirrorX) {
        relX = tankW - relX;
      }

      ctx.save();
      ctx.translate(tankX + relX, tankY + relY);
      var flipSprite = ent.type === "fish" && ent.vx < 0;
      if (mirrorX) flipSprite = !flipSprite;
      if (flipSprite) ctx.scale(-1, 1);
      if (ent.bloatTimer > 0) ctx.scale(1.35, 1.35);
      ctx.font = fontPx + "px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";
      ctx.fillText(ent.emoji, 0, 0);
      ctx.restore();
    }

    if (aqLedEnabled) {
      ctx.fillStyle = aqCurrentLed;
      ctx.fillRect(tankX + 18, tankY + 2, tankW - 36, 9);
    }

    ctx.restore();

    ctx.strokeStyle = "#17253b";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(tankX, tankY, tankW, tankH, 14);
    ctx.stroke();

    var shelfW = 860;
    var shelfH = 32;
    var shelfX = (snap.width - shelfW) / 2;
    var shelfY = tankY + tankH;

    var woodGrad = ctx.createLinearGradient(0, shelfY, 0, shelfY + shelfH);
    woodGrad.addColorStop(0, "#a16638");
    woodGrad.addColorStop(1, "#6c3e1a");
    ctx.fillStyle = woodGrad;
    ctx.beginPath();
    ctx.roundRect(shelfX, shelfY, shelfW, shelfH, 6);
    ctx.fill();
    ctx.strokeStyle = "#4a2810";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "rgba(23, 37, 59, 0.78)";
    ctx.beginPath();
    ctx.roundRect(tankX + 12, tankY + 12, 310, 30, 6);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      sideTitle + " • LED: " + (aqLedEnabled ? aqCurrentLed : "Isklj") + " • " + Math.round(aqZoom * 100) + "%",
      tankX + 22,
      tankY + 27
    );

    return snap;
  }

  if (aqPngBtn) {
    aqPngBtn.addEventListener("click", function () {
      var snapCanvas = renderCurrentAquariumSnapshotCanvas();
      canvasToDownload(snapCanvas, "akvarijum.png");
    });
  }

  if (aqPdfBtn) {
    aqPdfBtn.addEventListener("click", function () {
      var snapCanvas = renderCurrentAquariumSnapshotCanvas();
      exportCanvasToPdf(snapCanvas, "akvarijum.pdf", "l");
    });
  }

  setInterval(function () {
    var stage = getStageContainer();
    if (!stage) return;
    var tankW = stage.clientWidth || (aqTank ? aqTank.clientWidth : 560) || 560;
    var tankH = stage.clientHeight || (aqTank ? aqTank.clientHeight : 310) || 310;
    var sandTop = tankH - 64;

    for (var f = aqFoods.length - 1; f >= 0; f--) {
      var food = aqFoods[f];
      if (food.eaten) {
        if (food.el && food.el.parentNode) food.el.remove();
        aqFoods.splice(f, 1);
        continue;
      }
      food.y += food.vy;
      food.el.style.top = food.y + "px";
      if (food.y >= sandTop) {
        if (food.el && food.el.parentNode) food.el.remove();
        aqFoods.splice(f, 1);
      }
    }

    for (var b = aqBubbles.length - 1; b >= 0; b--) {
      var bub = aqBubbles[b];
      bub.y -= bub.vy;
      bub.x += Math.sin(bub.y * 0.08) * bub.drift;
      bub.el.style.top = bub.y + "px";
      bub.el.style.left = bub.x + "px";
      if (bub.y <= 8) {
        if (bub.el && bub.el.parentNode) bub.el.remove();
        aqBubbles.splice(b, 1);
      }
    }

    if (!aqSwimEnabled) return;

    for (var i = aqEntities.length - 1; i >= 0; i--) {
      var ent = aqEntities[i];
      if (!ent || ent.type !== "fish" || ent.dragging) continue;

      var widthAllowance = ent.species === "whale" ? 115 : 85;
      var maxX = Math.max(20, tankW - widthAllowance);

      if (ent.bloatTimer > 0) {
        ent.bloatTimer--;
        ent.el.classList.add("bloated");
      } else {
        ent.el.classList.remove("bloated");
      }

      if (ent.species === "whale" && Math.random() < 0.035) {
        spawnBubble(ent.x + (ent.vx > 0 ? 78 : 14), ent.y + 20);
      }

      var preyTarget = null;
      if (ent.species === "shark") {
        var bestPreyDist = 175;
        for (var p = 0; p < aqEntities.length; p++) {
          var cand = aqEntities[p];
          if (!cand || cand === ent || cand.type !== "fish" || cand.dragging) continue;
          if (cand.sizeClass === "size-sm" && cand.species !== "crab") {
            var pdx = cand.x - ent.x;
            var pdy = cand.y - ent.y;
            var pdist = Math.sqrt(pdx * pdx + pdy * pdy);
            if (pdist < bestPreyDist) {
              bestPreyDist = pdist;
              preyTarget = cand;
            }
          }
        }
      }

      var targetFood = null;
      if (!preyTarget && ent.species !== "whale" && ent.species !== "crab") {
        var searchRadius = ent.species === "tropical" ? 280 : 210;
        var bestFoodDist = searchRadius;
        for (var j = 0; j < aqFoods.length; j++) {
          if (aqFoods[j].eaten) continue;
          var fdx = aqFoods[j].x - (ent.x + 22);
          var fdy = aqFoods[j].y - (ent.y + 18);
          var fdist = Math.sqrt(fdx * fdx + fdy * fdy);
          if (fdist < bestFoodDist) {
            bestFoodDist = fdist;
            targetFood = aqFoods[j];
          }
        }
      }

      if (preyTarget) {
        var adx = preyTarget.x - ent.x;
        var ady = preyTarget.y - ent.y;
        var adist = Math.sqrt(adx * adx + ady * ady) || 1;
        var huntSpeed = 2.9;
        ent.x += (adx / adist) * huntSpeed;
        ent.y += (ady / adist) * huntSpeed;
        if (adx < -1) ent.el.classList.add("flipped");
        else if (adx > 1) ent.el.classList.remove("flipped");

        if (adist < 34) {
          removeAquariumEntity(preyTarget);
          ent.el.style.transform = "scale(1.18)";
          (function (elRef) {
            setTimeout(function () {
              if (elRef) elRef.style.transform = "scale(1)";
            }, 180);
          })(ent.el);
        }
      } else if (targetFood) {
        var tdx = targetFood.x - (ent.x + 22);
        var tdy = targetFood.y - (ent.y + 18);
        var tlen = Math.sqrt(tdx * tdx + tdy * tdy) || 1;
        var eatSpeed = ent.species === "tropical" ? 2.6 : 2.0;
        ent.x += (tdx / tlen) * eatSpeed;
        ent.y += (tdy / tlen) * eatSpeed;
        if (tdx < -1) ent.el.classList.add("flipped");
        else if (tdx > 1) ent.el.classList.remove("flipped");

        if (tlen < 24) {
          targetFood.eaten = true;
          if (ent.species === "puffer") {
            ent.bloatTimer = 55;
          }
          spawnBubble(ent.x + 20, ent.y + 8);
        }
      } else if (ent.species === "crab") {
        ent.x += ent.vx;
        if (ent.x <= 12) {
          ent.x = 12;
          ent.vx = Math.abs(ent.vx);
          ent.el.classList.remove("flipped");
        } else if (ent.x >= maxX) {
          ent.x = maxX;
          ent.vx = -Math.abs(ent.vx);
          ent.el.classList.add("flipped");
        }
      } else if (ent.species === "octopus") {
        ent.phase += 0.08;
        var pulse = Math.sin(ent.phase);
        var stepX = pulse > 0.35 ? ent.vx * 1.9 : ent.vx * 0.25;
        ent.x += stepX;
        if (ent.x <= 12) {
          ent.x = 12;
          ent.vx = Math.abs(ent.vx);
          ent.el.classList.remove("flipped");
        } else if (ent.x >= maxX) {
          ent.x = maxX;
          ent.vx = -Math.abs(ent.vx);
          ent.el.classList.add("flipped");
        }
        ent.y += Math.cos(ent.phase * 1.4) * 0.75;
      } else {
        ent.x += ent.vx;
        if (ent.x <= 10) {
          ent.x = 10;
          ent.vx = Math.abs(ent.vx);
          ent.el.classList.remove("flipped");
        } else if (ent.x >= maxX) {
          ent.x = maxX;
          ent.vx = -Math.abs(ent.vx);
          ent.el.classList.add("flipped");
        }

        if (ent.species === "dolphin") {
          ent.phase += 0.11;
          ent.y += Math.sin(ent.phase) * 1.35;
        } else if (ent.species === "whale") {
          ent.phase += 0.035;
          ent.y += Math.sin(ent.phase) * 0.35;
        } else {
          ent.phase += 0.06;
          ent.y += Math.sin(ent.phase) * 0.6;
        }
      }

      var minY = 12;
      var maxY = ent.species === "whale" ? tankH - 150 : tankH - 96;
      ent.x = Math.max(8, Math.min(ent.x, maxX));
      ent.y = Math.max(minY, Math.min(ent.y, maxY));
      ent.el.style.left = ent.x + "px";
      ent.el.style.top = ent.y + "px";
    }
  }, 30);

  ensureCenterBackdrop();
  addAquariumItem("fish", "whale", "🐳", "size-xl", 35, 28);
  addAquariumItem("fish", "shark", "🦈", "size-lg", 385, 68);
  addAquariumItem("fish", "dolphin", "🐬", "size-lg", 215, 118);
  addAquariumItem("fish", "tropical", "🐠", "size-md", 118, 165);
  addAquariumItem("fish", "puffer", "🐡", "size-md", 430, 175);
  addAquariumItem("fish", "gold", "🐟", "size-sm", 290, 195);
  addAquariumItem("fish", "crab", "🦀", "size-sm", 85, 218);
  addAquariumItem("plant", "plant", "🌿", "size-lg", 36);
  addAquariumItem("decor", "decor", "🪨", "size-md", 145);
  addAquariumItem("plant", "plant", "🌱", "size-md", 495);
  applyAquariumTransform();
  applyAquariumLed();
});