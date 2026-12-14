document.addEventListener("DOMContentLoaded", function () {
  var dropdown = document.querySelector(".dropdown");
  var dropdownToggle = document.querySelector(".dropdown-toggle");
  var navButtons = document.querySelectorAll(".nav-link[data-section]");
  var sections = document.querySelectorAll(".view-section");

  function showSection(sectionId) {
    if (!sectionId) return;

    for (var i = 0; i < sections.length; i++) {
      if (sections[i].id === "section-" + sectionId) {
        sections[i].classList.add("active");
      } else {
        sections[i].classList.remove("active");
      }
    }

    for (var j = 0; j < navButtons.length; j++) {
      if (navButtons[j].getAttribute("data-section") === sectionId) {
        navButtons[j].classList.add("active");
      } else {
        navButtons[j].classList.remove("active");
      }
    }

    if (dropdown) {
      dropdown.classList.remove("open");
    }
    if (dropdownToggle) {
      dropdownToggle.setAttribute("aria-expanded", "false");
    }
  }

  if (dropdownToggle && dropdown) {
    dropdownToggle.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var isOpen = dropdown.classList.toggle("open");
      dropdownToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    document.addEventListener("click", function (e) {
      if (!dropdown.contains(e.target)) {
        dropdown.classList.remove("open");
        dropdownToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  for (var k = 0; k < navButtons.length; k++) {
    navButtons[k].addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var targetSection = this.getAttribute("data-section");
      showSection(targetSection);
    });
  }

  // Bingo interakcija i PDF izvoz
  var bingoCells = document.querySelectorAll("#bingo-table td:not(.free-space)");
  for (var b = 0; b < bingoCells.length; b++) {
    bingoCells[b].addEventListener("click", function () {
      this.classList.toggle("marked");
    });
  }

  var btnBingoReset = document.getElementById("btn-bingo-reset");
  if (btnBingoReset) {
    btnBingoReset.addEventListener("click", function () {
      for (var r = 0; r < bingoCells.length; r++) {
        bingoCells[r].classList.remove("marked");
      }
    });
  }

  var btnBingoPdf = document.getElementById("btn-bingo-pdf");
  if (btnBingoPdf) {
    btnBingoPdf.addEventListener("click", function () {
      var target = document.getElementById("bingo-export-area");
      if (!target || typeof html2canvas === "undefined" || !window.jspdf) {
        alert("PDF biblioteka nije učitana ili nedostaje element.");
        return;
      }

      html2canvas(target, { scale: 2 }).then(function (canvas) {
        var imgData = canvas.toDataURL("image/png");
        var jsPDF = window.jspdf.jsPDF;
        var pdf = new jsPDF("p", "mm", "a4");
        var pageWidth = pdf.internal.pageSize.getWidth();
        var margin = 12;
        var usableWidth = pageWidth - margin * 2;
        var usableHeight = (canvas.height * usableWidth) / canvas.width;
        pdf.addImage(imgData, "PNG", margin, margin, usableWidth, usableHeight);
        pdf.save("bingo-challenge.pdf");
      });
    });
  }

  // Kviz provjera odgovora
  var btnCheckQuiz = document.getElementById("btn-check-quiz");
  var quizResult = document.getElementById("quiz-result");
  var quizForm = document.getElementById("quiz-form");

  function arraysEqualSorted(a, b) {
    if (a.length !== b.length) return false;
    var sa = a.slice().sort();
    var sb = b.slice().sort();
    for (var idx = 0; idx < sa.length; idx++) {
      if (sa[idx] !== sb[idx]) return false;
    }
    return true;
  }

  if (btnCheckQuiz && quizForm && quizResult) {
    btnCheckQuiz.addEventListener("click", function () {
      var formData = new FormData(quizForm);
      var score = 0;
      var total = 5;

      if (formData.get("q1") === "a") score++;
      if (arraysEqualSorted(formData.getAll("q2"), ["ul", "ol", "li"])) score++;
      if (formData.get("q3") === "img") score++;
      if (arraysEqualSorted(formData.getAll("q4"), ["href", "src", "alt"])) score++;
      if (formData.get("q5") === "b") score++;

      quizResult.textContent = "Ostvareni rezultat: " + score + " / " + total + " tačnih odgovora.";
      quizResult.classList.add("visible");
    });

    quizForm.addEventListener("reset", function () {
      quizResult.textContent = "";
      quizResult.classList.remove("visible");
    });
  }
});