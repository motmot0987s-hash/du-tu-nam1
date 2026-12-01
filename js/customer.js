let activeCat = "Tất cả";
let searchQuery = "";
let heroIndex = 0;
let heroTimer = null;

document.addEventListener("DOMContentLoaded", () => {
  DuTuStore.init();
  initHeroSlider();
  populateTopicSelect();
  bindEvents();
  renderTopics();
});

function initHeroSlider() {
  const track = document.getElementById("slidesTrack");
  const dots = document.getElementById("sliderDots");
  const slider = document.getElementById("heroSlider");
  if (!track || !dots) return;

  const total = track.children.length;
  dots.innerHTML = Array.from({ length: total }, (_, i) =>
    `<button class="slider-dot ${i === 0 ? "active" : ""}" type="button" onclick="goHero(${i})"></button>`
  ).join("");

  document.getElementById("prevSlideBtn").addEventListener("click", () => goHero(heroIndex - 1));
  document.getElementById("nextSlideBtn").addEventListener("click", () => goHero(heroIndex + 1));
  slider.addEventListener("mouseenter", () => clearInterval(heroTimer));
  slider.addEventListener("mouseleave", startHeroAuto);
  startHeroAuto();
}

function goHero(idx) {
  const track = document.getElementById("slidesTrack");
  if (!track) return;
  const total = track.children.length;
  heroIndex = ((idx % total) + total) % total;
  track.style.transform = `translateX(-${heroIndex * 100}%)`;
  document.querySelectorAll("#sliderDots .slider-dot").forEach((d, i) => d.classList.toggle("active", i === heroIndex));
}

function startHeroAuto() {
  clearInterval(heroTimer);
  heroTimer = setInterval(() => goHero(heroIndex + 1), 4500);
}

function filterByCategory(cat) {
  activeCat = cat;
  document.querySelectorAll("#categoryPills .pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.cat === cat);
  });
  renderTopics();
}

function bindEvents() {
  document.getElementById("searchInput").addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderTopics();
  });

  document.querySelectorAll("#categoryPills .pill").forEach((btn) => {
    btn.addEventListener("click", () => filterByCategory(btn.dataset.cat));
  });

  document.getElementById("openQuestionBtn").addEventListener("click", () => {
    document.getElementById("questionModal").classList.add("open");
  });
  document.getElementById("closeQuestionBtn").addEventListener("click", () => {
    document.getElementById("questionModal").classList.remove("open");
  });
  document.getElementById("questionModal").addEventListener("click", (e) => {
    if (e.target.id === "questionModal") e.target.classList.remove("open");
  });

  document.getElementById("questionForm").addEventListener("submit", submitQuestion);
}

function populateTopicSelect() {
  const sel = document.getElementById("qTopic");
  const topics = DuTuStore.getTopics().filter((t) => t.visible !== false);
  sel.innerHTML = topics.map((t) => `<option value="${t.num}">Đề tài ${t.num}: ${escapeHTML(t.title)}</option>`).join("");
}

function renderTopics() {
  const grid = document.getElementById("topicGrid");
  const list = DuTuStore.getTopics().filter((t) => {
    if (t.visible === false) return false;
    const matchCat = activeCat === "Tất cả" || t.category === activeCat;
    const matchSearch =
      !searchQuery ||
      t.title.toLowerCase().includes(searchQuery) ||
      t.subtitle.toLowerCase().includes(searchQuery) ||
      t.category.toLowerCase().includes(searchQuery) ||
      `đề tài ${t.num}`.includes(searchQuery);
    return matchCat && matchSearch;
  });

  document.getElementById("resultCount").textContent = `Hiển thị ${list.length} đề tài (${list.reduce((s, t) => s + t.slideCount, 0)} slides)`;

  if (list.length === 0) {
    grid.innerHTML = `<div class="admin-panel" style="grid-column:1/-1;text-align:center;">
      <p>Không tìm thấy đề tài phù hợp với từ khóa "<strong>${escapeHTML(searchQuery)}</strong>".</p>
    </div>`;
    return;
  }

  grid.innerHTML = list
    .map((t) => {
      const thumbImg = t.slides && t.slides[0] ? t.slides[0].img : `assets/slides/${t.slug}/Slide1.PNG`;
      return `
      <article class="topic-card">
        <a href="slides.html?topic=${t.num}" class="topic-preview" title="Mở slide động Đề tài ${t.num}">
          <img src="${thumbImg}" alt="Đề tài ${t.num}" loading="lazy" />
          <span class="topic-badge">ĐỀ TÀI ${String(t.num).padStart(2, "0")}</span>
          <span class="topic-count">${t.slideCount} slides</span>
        </a>
        <div class="topic-body">
          <span class="topic-cat">${escapeHTML(t.category)}</span>
          <h3 class="topic-title">${escapeHTML(t.title)}</h3>
          <p class="topic-desc">${escapeHTML(t.subtitle)}</p>
          <div class="topic-actions">
            <a href="slides.html?topic=${t.num}" class="btn btn-primary btn-sm" style="flex:1;">▶ Xem Slide Động</a>
            <button type="button" class="btn btn-outline btn-sm" onclick="copyTopicLink(${t.num})">Copy Link</button>
            <a href="${escapeHTML(t.pptxFile)}" download class="btn btn-outline btn-sm" title="Tải PowerPoint">.pptx</a>
          </div>
        </div>
      </article>`;
    })
    .join("");
}

function copyTopicLink(topicNum) {
  const url = DuTuStore.getTopicLink(topicNum);
  navigator.clipboard?.writeText(url).then(
    () => showToast(`Đã copy link Đề tài ${topicNum}!`),
    () => showToast(`Link: ${url}`)
  );
}

function submitQuestion(e) {
  e.preventDefault();
  const list = DuTuStore.getQuestions();
  const now = new Date();
  const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const item = {
    id: "CH-" + (101 + list.length),
    topicNum: Number(document.getElementById("qTopic").value),
    studentName: document.getElementById("qStudent").value.trim(),
    groupName: document.getElementById("qGroup").value.trim(),
    question: document.getElementById("qContent").value.trim(),
    status: "Chờ giải đáp",
    createdAt: timeStr
  };

  list.unshift(item);
  DuTuStore.saveQuestions(list);
  e.target.reset();
  document.getElementById("questionModal").classList.remove("open");
  showToast(`Đã gửi câu hỏi (${item.id}) cho Ban giảng huấn!`);
}
