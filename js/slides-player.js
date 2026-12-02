let currentTopic = null;
let activeSlideNum = 1;
let autoPlayOn = false;
let autoTimer = null;

document.addEventListener("DOMContentLoaded", () => {
  DuTuStore.init();
  const params = new URLSearchParams(window.location.search);
  const idParam = params.get("id");
  const yearParam = Number(params.get("year")) || 1;
  const topicParam = Number(params.get("topic")) || 1;

  const topics = DuTuStore.getTopics();
  if (idParam) {
    currentTopic = topics.find((t) => t.id === idParam);
  }
  if (!currentTopic) {
    currentTopic = topics.find((t) => (t.year || 1) === yearParam && t.num === topicParam);
  }
  if (!currentTopic && params.has("year")) {
    currentTopic = topics.find((t) => (t.year || 1) === yearParam);
  }
  if (!currentTopic) {
    currentTopic = topics[0];
    if (idParam || (params.has("year") && (currentTopic.year || 1) !== yearParam)) {
      setTimeout(() => showToast("Chưa có bài riêng tương ứng, đang mở bài mặc định."), 200);
    }
  }

  buildTopicBar(topics);
  renderCurrentTopicHeader();
  buildThumbnails();
  bindEvents();

  const hashMatch = window.location.hash.match(/slide=(\d+)/i);
  const startSlide = hashMatch ? Number(hashMatch[1]) : 1;
  showSlide(startSlide, false);
});

function buildTopicBar(topics) {
  const bar = document.getElementById("topicBar");
  const activeYear = currentTopic.year || 1;
  const sameYearTopics = topics.filter((t) => (t.year || 1) === activeYear && t.visible !== false);

  const yearsAvail = Array.from(new Set(topics.filter((t) => t.visible !== false).map((t) => t.year || 1))).sort();
  const yearSwitcher = yearsAvail
    .map((y) => {
      const firstOfYear = topics.find((t) => (t.year || 1) === y && t.visible !== false);
      const href = firstOfYear ? (y === 1 && String(firstOfYear.id).startsWith("DT") ? `slides.html?topic=${firstOfYear.num}` : `slides.html?id=${encodeURIComponent(firstOfYear.id)}`) : "#";
      return `<a class="topic-pill ${y === activeYear ? "active" : ""}" style="${y === activeYear ? "" : "border-style:dashed;"}" href="${href}">Lớp Năm ${y}</a>`;
    })
    .join("");

  const topicPills = sameYearTopics
    .map((t) => {
      const href = activeYear === 1 && String(t.id).startsWith("DT") ? `slides.html?topic=${t.num}` : `slides.html?id=${encodeURIComponent(t.id)}`;
      return `<a class="topic-pill ${t.id === currentTopic.id ? "active" : ""}" href="${href}">Đề tài ${t.num}</a>`;
    })
    .join("");

  bar.innerHTML = yearSwitcher + `<span style="color:#475569;padding:0 4px;">|</span>` + topicPills;
}

function renderCurrentTopicHeader() {
  const y = currentTopic.year || 1;
  document.title = `[Năm ${y}] Đề tài ${currentTopic.num}: ${currentTopic.title}`;
  document.getElementById("topicHeading").textContent = `Năm ${y} • Đề tài ${currentTopic.num}: ${currentTopic.title}`;
  const dlBtn = document.getElementById("downloadPptxBtn");
  if (currentTopic.pptxFile) {
    dlBtn.href = currentTopic.pptxFile;
    dlBtn.style.display = "inline-flex";
  } else {
    dlBtn.style.display = "none";
  }
}

function buildThumbnails() {
  const strip = document.getElementById("thumbStrip");
  strip.innerHTML = currentTopic.slides
    .map(
      (s) => `
      <div class="thumb-item" data-slide="${s.index}" onclick="showSlide(${s.index})">
        <img src="${escapeHTML(withAssetVer(s.img))}" alt="Slide ${s.index}" loading="lazy" />
        <span class="thumb-num">${s.index}</span>
      </div>`
    )
    .join("");
}

function bindEvents() {
  document.getElementById("prevSlideBtn").addEventListener("click", () => showSlide(activeSlideNum - 1));
  document.getElementById("nextSlideBtn").addEventListener("click", () => showSlide(activeSlideNum + 1));
  document.getElementById("autoPlayBtn").addEventListener("click", toggleAutoPlay);
  document.getElementById("intervalSelect").addEventListener("change", () => {
    if (autoPlayOn) restartAutoProgress();
  });

  document.getElementById("toggleNotesBtn").addEventListener("click", () => {
    document.getElementById("notesDrawer").classList.toggle("open");
    document.getElementById("toggleNotesBtn").classList.toggle("active");
  });

  document.getElementById("fullscreenBtn").addEventListener("click", toggleFullscreen);

  document.getElementById("copyLinkBtn").addEventListener("click", () => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url).then(
      () => showToast(`Đã copy link Năm ${currentTopic.year || 1} - Đề tài ${currentTopic.num} (Slide ${activeSlideNum})!`),
      () => showToast(url)
    );
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") showSlide(activeSlideNum + 1);
    else if (e.key === "ArrowLeft") showSlide(activeSlideNum - 1);
    else if (e.key === " ") {
      e.preventDefault();
      toggleAutoPlay();
    } else if (e.key.toLowerCase() === "f") {
      toggleFullscreen();
    } else if (e.key.toLowerCase() === "n") {
      document.getElementById("toggleNotesBtn").click();
    }
  });

  window.addEventListener("hashchange", () => {
    const m = window.location.hash.match(/slide=(\d+)/i);
    if (m) showSlide(Number(m[1]), false);
  });
}

function showSlide(num, updateHash = true) {
  const total = currentTopic.slides.length;
  if (total === 0) return;
  if (num < 1) num = total;
  if (num > total) num = 1;
  activeSlideNum = num;

  const slide = currentTopic.slides[num - 1];
  const img = document.getElementById("slideImage");

  img.classList.add("transitioning");
  setTimeout(() => {
    img.src = withAssetVer(slide.img);
    img.alt = `Năm ${currentTopic.year || 1} - Đề tài ${currentTopic.num} - Slide ${slide.index}: ${slide.title}`;
    img.classList.remove("transitioning");
  }, 120);

  document.getElementById("slideCounter").textContent = `Slide ${slide.index} / ${total}`;
  document.getElementById("slideTitleText").textContent = slide.title;
  document.getElementById("notesText").textContent = slide.notes || "Thảo luận và suy niệm thêm theo tài liệu Dự tu.";

  if (updateHash) {
    const y = currentTopic.year || 1;
    const baseQuery = y === 1 && String(currentTopic.id).startsWith("DT")
      ? `?topic=${currentTopic.num}`
      : `?id=${encodeURIComponent(currentTopic.id)}`;
    history.replaceState(null, "", `${baseQuery}#slide=${num}`);
  }

  document.querySelectorAll(".thumb-item").forEach((el) => {
    const isActive = Number(el.dataset.slide) === num;
    el.classList.toggle("active", isActive);
    if (isActive) el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  });

  if (autoPlayOn) restartAutoProgress();
  else resetProgressBar();
}

function toggleAutoPlay() {
  autoPlayOn = !autoPlayOn;
  const btn = document.getElementById("autoPlayBtn");
  btn.classList.toggle("active", autoPlayOn);
  btn.textContent = autoPlayOn ? "⏸ Tạm dừng" : "▶ Tự chuyển slide";

  if (autoPlayOn) restartAutoProgress();
  else {
    clearTimeout(autoTimer);
    resetProgressBar();
  }
}

function restartAutoProgress() {
  clearTimeout(autoTimer);
  const ms = Number(document.getElementById("intervalSelect").value) || 6000;
  const fill = document.getElementById("progressFill");
  fill.style.transition = "none";
  fill.style.width = "0%";
  void fill.offsetWidth;
  fill.style.transition = `width ${ms}ms linear`;
  fill.style.width = "100%";

  autoTimer = setTimeout(() => {
    showSlide(activeSlideNum + 1);
  }, ms);
}

function resetProgressBar() {
  const fill = document.getElementById("progressFill");
  fill.style.transition = "none";
  fill.style.width = "0%";
}

function toggleFullscreen() {
  const target = document.documentElement;
  if (!document.fullscreenElement) {
    target.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.style.display = "block";
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => (el.style.display = "none"), 2400);
}
