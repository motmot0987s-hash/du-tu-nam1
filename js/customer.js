let activeYear = "all";
let activeCat = "Tất cả";
let activeRefGroup = "Tất cả";
let searchQuery = "";
let heroIndex = 0;
let heroTimer = null;

document.addEventListener("DOMContentLoaded", () => {
  DuTuStore.init();
  renderSiteConfig();
  initHeroSlider();
  populateTopicSelect();
  bindEvents();
  renderYearCounts();
  renderCategoryPills();
  renderTopics();
  renderOrientation();
  renderReferences();
});

function renderSiteConfig() {
  const cfg = DuTuStore.getSiteConfig();
  const tEl = document.getElementById("heroPortalTitle");
  const lEl = document.getElementById("heroLeadText");
  const naEl = document.getElementById("noticeAuthor");
  const ntEl = document.getElementById("noticeText");
  if (tEl && cfg.portalTitle) tEl.textContent = cfg.portalTitle;
  if (lEl && cfg.heroLead) lEl.textContent = cfg.heroLead;
  if (naEl && cfg.noticeAuthor) naEl.textContent = cfg.noticeAuthor;
  if (ntEl && cfg.noticeText) ntEl.textContent = cfg.noticeText;
}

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
  heroTimer = setInterval(() => goHero(heroIndex + 1), 5000);
}

function selectYearFilter(yr) {
  activeYear = yr === "all" ? "all" : Number(yr);
  activeCat = "Tất cả";
  document.querySelectorAll("#yearTabs .year-tab").forEach((btn) => {
    const val = btn.dataset.year === "all" ? "all" : Number(btn.dataset.year);
    btn.classList.toggle("active", val === activeYear);
  });
  renderCategoryPills();
  renderTopics();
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

  document.querySelectorAll("#yearTabs .year-tab").forEach((btn) => {
    btn.addEventListener("click", () => selectYearFilter(btn.dataset.year));
  });

  document.querySelectorAll("#refFilterPills .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeRefGroup = btn.dataset.refgroup;
      document.querySelectorAll("#refFilterPills .pill").forEach((b) => b.classList.toggle("active", b === btn));
      renderReferences();
    });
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

function renderYearCounts() {
  const topics = DuTuStore.getTopics().filter((t) => t.visible !== false);
  const byYear = { 1: 0, 2: 0, 3: 0 };
  topics.forEach((t) => {
    const y = t.year || 1;
    byYear[y] = (byYear[y] || 0) + 1;
  });
  document.getElementById("ytAllCount").textContent = `(${topics.length})`;
  document.getElementById("yt1Count").textContent = `(${byYear[1] || 0})`;
  document.getElementById("yt2Count").textContent = `(${byYear[2] || 0})`;
  document.getElementById("yt3Count").textContent = `(${byYear[3] || 0})`;
}

function renderCategoryPills() {
  const wrap = document.getElementById("categoryPills");
  const visible = DuTuStore.getTopics().filter(
    (t) => t.visible !== false && (activeYear === "all" || (t.year || 1) === activeYear)
  );
  const cats = ["Tất cả", ...Array.from(new Set(visible.map((t) => t.category)))];
  wrap.innerHTML = cats
    .map(
      (c) =>
        `<button class="pill ${c === activeCat ? "active" : ""}" data-cat="${escapeHTML(c)}" type="button">${escapeHTML(c)}</button>`
    )
    .join("");
  wrap.querySelectorAll(".pill").forEach((btn) => {
    btn.addEventListener("click", () => filterByCategory(btn.dataset.cat));
  });
}

function populateTopicSelect() {
  const sel = document.getElementById("qTopic");
  const topics = DuTuStore.getTopics().filter((t) => t.visible !== false);
  sel.innerHTML = topics
    .map((t) => `<option value="${escapeHTML(t.id)}">Năm ${t.year || 1} — Đề tài ${t.num}: ${escapeHTML(t.title)}</option>`)
    .join("");
}

function renderTopics() {
  const grid = document.getElementById("topicGrid");
  const allTopics = DuTuStore.getTopics().filter((t) => t.visible !== false);
  const list = allTopics.filter((t) => {
    const y = t.year || 1;
    const matchYear = activeYear === "all" || y === activeYear;
    const matchCat = activeCat === "Tất cả" || t.category === activeCat;
    const matchSearch =
      !searchQuery ||
      t.title.toLowerCase().includes(searchQuery) ||
      t.subtitle.toLowerCase().includes(searchQuery) ||
      t.category.toLowerCase().includes(searchQuery) ||
      `đề tài ${t.num}`.includes(searchQuery) ||
      `năm ${y}`.includes(searchQuery);
    return matchYear && matchCat && matchSearch;
  });

  const totalSlides = list.reduce((s, t) => s + (t.slides?.length || t.slideCount || 0), 0);
  document.getElementById("resultCount").textContent = `Hiển thị ${list.length} đề tài (${totalSlides} slides)`;

  if (list.length === 0) {
    if (activeYear === 3 && !searchQuery) {
      grid.innerHTML = `<div class="admin-panel" style="grid-column:1/-1;text-align:left;padding:24px;">
        <span class="orient-badge" style="background:var(--teal-soft);color:var(--teal);margin-bottom:10px;">LỚP DỰ TU NĂM THỨ BA</span>
        <h3 style="color:var(--navy);margin-bottom:8px;">Chưa có file tài liệu gốc riêng của Lớp Dự Tu Năm 3</h3>
        <p style="color:var(--muted);margin-bottom:14px;">
          Hiện bộ đề tài Năm 1 (180 slides) và Năm 2 (180 slides) đã hoàn chỉnh. Với Năm 3, ứng sinh có thể học trước <strong>Đề tài 9 (Bài chung cả 3 lớp I, II &amp; III)</strong> và theo dõi <strong>Lộ trình Định hướng Năm 3</strong> bên dưới; Quản trị viên cũng có thể tự thêm bài Năm 3 bất cứ lúc nào trong cổng Admin.
        </p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <a href="slides.html?id=Y2-DT09" class="btn btn-primary">▶ Mở Bài chung 3 Lớp (Đề tài 9)</a>
          <a href="#orientationSection" class="btn btn-outline">Xem Định hướng Năm 3 ↓</a>
        </div>
      </div>`;
      return;
    }
    grid.innerHTML = `<div class="admin-panel" style="grid-column:1/-1;text-align:center;">
      <p>Không tìm thấy đề tài phù hợp với từ khóa "<strong>${escapeHTML(searchQuery)}</strong>".</p>
    </div>`;
    return;
  }

  grid.innerHTML = list
    .map((t) => {
      const y = t.year || 1;
      const slideCount = t.slides?.length || t.slideCount || 0;
      const thumbImg = withAssetVer(t.thumb || `assets/illustrations/topic_${t.num}.png`);
      const slideUrl = y === 1 && String(t.id).startsWith("DT") ? `slides.html?topic=${t.num}` : `slides.html?id=${encodeURIComponent(t.id)}`;
      const yearCls = y === 2 ? "y2" : y === 3 ? "y3" : "";
      const pptxBtn = t.pptxFile
        ? `<a href="${escapeHTML(t.pptxFile)}" download class="btn btn-outline btn-sm" title="Tải PowerPoint">.pptx</a>`
        : "";
      return `
      <article class="topic-card">
        <a href="${slideUrl}" class="topic-preview" title="Mở slide động Đề tài ${t.num} (Năm ${y})">
          <img src="${escapeHTML(thumbImg)}" alt="Năm ${y} - Đề tài ${t.num}" loading="lazy" />
          <span class="topic-badge">ĐỀ TÀI ${String(t.num).padStart(2, "0")}</span>
          <span class="year-chip ${yearCls}">NĂM ${y}</span>
          <span class="topic-count">${slideCount} slides</span>
        </a>
        <div class="topic-body">
          <span class="topic-cat">${escapeHTML(t.category)}</span>
          <h3 class="topic-title">${escapeHTML(t.title)}</h3>
          <p class="topic-desc">${escapeHTML(t.subtitle)}</p>
          <div class="topic-actions">
            <a href="${slideUrl}" class="btn btn-primary btn-sm" style="flex:1;">▶ Xem Slide Động</a>
            <button type="button" class="btn btn-outline btn-sm" onclick="copyTopicLink('${escapeHTML(t.id)}')">Copy Link</button>
            ${pptxBtn}
          </div>
        </div>
      </article>`;
    })
    .join("");
}

function renderOrientation() {
  const wrap = document.getElementById("orientationGrid");
  const list = DuTuStore.getOrientation();
  const topics = DuTuStore.getTopics().filter((t) => t.visible !== false);

  wrap.innerHTML = list
    .map((o) => {
      const yCls = o.year === 2 ? "y2" : o.year === 3 ? "y3" : "";
      const count = topics.filter((t) => (t.year || 1) === o.year).length;
      const slidesTotal = topics
        .filter((t) => (t.year || 1) === o.year)
        .reduce((acc, t) => acc + (t.slides?.length || t.slideCount || 0), 0);
      const countText = count > 0 ? `${count} Đề tài • ${slidesTotal} Slides` : o.topicCountLabel || "Khung định hướng";
      return `
      <article class="orient-card ${yCls}">
        <span class="orient-badge">${escapeHTML(o.badge)} • ${escapeHTML(countText)}</span>
        <h3>${escapeHTML(o.title)}</h3>
        <div class="orient-motto">${escapeHTML(o.motto)}</div>
        <p class="orient-summary">${escapeHTML(o.summary)}</p>
        <ul class="orient-list">
          ${(o.pillars || []).map((p) => `<li>${escapeHTML(p)}</li>`).join("")}
        </ul>
        <div style="margin-top:8px;">
          <a href="#topicsSection" class="btn btn-outline btn-sm" style="width:100%;" onclick="selectYearFilter(${o.year})">
            Xem bài giảng Năm ${o.year} ↑
          </a>
        </div>
      </article>`;
    })
    .join("");
}

function renderReferences() {
  const wrap = document.getElementById("refGrid");
  const refs = DuTuStore.getReferences().filter(
    (r) => activeRefGroup === "Tất cả" || r.group === activeRefGroup
  );
  if (refs.length === 0) {
    wrap.innerHTML = `<div class="admin-panel" style="grid-column:1/-1;text-align:center;">Chưa có tài liệu trong nhóm này.</div>`;
    return;
  }

  wrap.innerHTML = refs
    .map((r) => {
      let actionHtml = "";
      if (r.isInternal && r.url.includes("year=")) {
        const yNum = Number(r.url.split("year=")[1]) || 1;
        actionHtml = `<a href="#topicsSection" class="btn btn-primary btn-sm" onclick="selectYearFilter(${yNum})">${escapeHTML(r.linkLabel || "Xem bài học")}</a>`;
      } else if (r.url) {
        actionHtml = `<a href="${escapeHTML(r.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-navy btn-sm">${escapeHTML(r.linkLabel || "Mở tài liệu ↗")}</a>`;
      } else {
        actionHtml = `<span class="status-chip st-pending">${escapeHTML(r.linkLabel || "Chờ gắn link đầy đủ trong Admin")}</span>`;
      }
      return `
      <article class="ref-card">
        <span class="ref-group">${escapeHTML(r.group)}</span>
        <h4>${escapeHTML(r.title)}</h4>
        <div class="ref-author">${escapeHTML(r.author)}</div>
        <p class="ref-desc">${escapeHTML(r.desc)}</p>
        <div>${actionHtml}</div>
      </article>`;
    })
    .join("");
}

function copyTopicLink(topicId) {
  const t = DuTuStore.getTopics().find((x) => x.id === topicId);
  const url = t ? DuTuStore.getTopicLink(t) : DuTuStore.getTopicLink(topicId);
  navigator.clipboard?.writeText(url).then(
    () => showToast(`Đã copy link ${t ? `Năm ${t.year || 1} - Đề tài ${t.num}` : topicId}!`),
    () => showToast(`Link: ${url}`)
  );
}

function submitQuestion(e) {
  e.preventDefault();
  const list = DuTuStore.getQuestions();
  const now = new Date();
  const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const topicId = document.getElementById("qTopic").value;
  const topicObj = DuTuStore.getTopics().find((x) => x.id === topicId);

  const item = {
    id: "CH-" + (101 + list.length),
    topicId,
    year: topicObj ? topicObj.year || 1 : 1,
    topicNum: topicObj ? topicObj.num : 1,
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
