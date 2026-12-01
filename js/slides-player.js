let currentTopic = null;
let activeSlideNum = 1;
let autoPlayOn = false;
let autoTimer = null;

document.addEventListener("DOMContentLoaded", () => {
  DuTuStore.init();
  const params = new URLSearchParams(window.location.search);
  const topicParam = Number(params.get("topic")) || 1;

  const topics = DuTuStore.getTopics();
  currentTopic = topics.find((t) => t.num === topicParam) || topics[0];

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
  bar.innerHTML = topics
    .map(
      (t) =>
        `<a class="topic-pill ${t.num === currentTopic.num ? "active" : ""}" href="slides.html?topic=${t.num}">Đề tài ${t.num}</a>`
    )
    .join("");
}

function renderCurrentTopicHeader() {
  document.title = `Đề tài ${currentTopic.num}: ${currentTopic.title}`;
  document.getElementById("topicHeading").textContent = `Đề tài ${currentTopic.num}: ${currentTopic.title}`;
  const dlBtn = document.getElementById("downloadPptxBtn");
  dlBtn.href = currentTopic.pptxFile;
}

function buildThumbnails() {
  const strip = document.getElementById("thumbStrip");
  strip.innerHTML = currentTopic.slides
    .map(
      (s) => `
      <div class="thumb-item" data-slide="${s.index}" onclick="showSlide(${s.index})">
        <img src="${withAssetVer(s.img)}" alt="Slide ${s.index}" loading="lazy" />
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
      () => showToast(`Đã copy link Đề tài ${currentTopic.num} (Slide ${activeSlideNum})!`),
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
  if (num < 1) num = total;
  if (num > total) num = 1;
  activeSlideNum = num;

  const slide = currentTopic.slides[num - 1];
  const img = document.getElementById("slideImage");

  img.classList.add("transitioning");
  setTimeout(() => {
    img.src = withAssetVer(slide.img);
    img.alt = `Đề tài ${currentTopic.num} - Slide ${slide.index}: ${slide.title}`;
    img.classList.remove("transitioning");
  }, 120);

  document.getElementById("slideCounter").textContent = `Slide ${slide.index} / ${total}`;
  document.getElementById("slideTitleText").textContent = slide.title;
  document.getElementById("notesText").textContent = slide.notes || "Thảo luận và suy niệm thêm theo tài liệu Dự tu Năm 1.";

  if (updateHash) {
    history.replaceState(null, "", `?topic=${currentTopic.num}#slide=${num}`);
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

function resetProgressBar() {
  const fill = document.getElementById("progressFill");
  fill.style.transition = "none";
  fill.style.width = "0%";
}

function restartAutoProgress() {
  clearTimeout(autoTimer);
  const ms = Number(document.getElementById("intervalSelect").value) || 6000;
  const fill = document.getElementById("progressFill");
  resetProgressBar();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      fill.style.transition = `width ${ms}ms linear`;
      fill.style.width = "100%";
    });
  });

  autoTimer = setTimeout(() => {
    showSlide(activeSlideNum + 1);
  }, ms);
}

function toggleFullscreen() {
  const frame = document.getElementById("slideFrame");
  if (!document.fullscreenElement) frame.requestFullscreen?.();
  else document.exitFullscreen?.();
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.style.display = "block";
  clearTimeout(window.__t);
  window.__t = setTimeout(() => (el.style.display = "none"), 2600);
}
