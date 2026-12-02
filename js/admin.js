const DUTU_ADMIN_HASH = "cd28114c5dc27eb402d332f21dc1ea684da377ab44b417c2b7cc3ba15681ff18";

let adminYearFilter = "all";
let editingSlidesTopicId = null;

document.addEventListener("DOMContentLoaded", () => {
  DuTuStore.init();
  checkAuth();
  bindAdminEvents();
});

async function sha256Hex(text) {
  const buf = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function checkAuth() {
  const logged = sessionStorage.getItem(DUTU_KEYS.ADMIN_SESSION) === "true";
  document.getElementById("loginView").style.display = logged ? "none" : "grid";
  document.getElementById("dashboardView").style.display = logged ? "block" : "none";
  document.getElementById("logoutBtn").style.display = logged ? "inline-flex" : "none";
  document.getElementById("studentPortalBtn").style.display = logged ? "inline-flex" : "none";

  if (logged) renderDashboard();
}

function bindAdminEvents() {
  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const user = document.getElementById("adminUser").value.trim();
    const pass = document.getElementById("adminPass").value.trim();
    const h = await sha256Hex(`${user}:${pass}`);
    if (h === DUTU_ADMIN_HASH) {
      sessionStorage.setItem(DUTU_KEYS.ADMIN_SESSION, "true");
      e.target.reset();
      checkAuth();
      showToast("Đăng nhập Quản trị thành công!");
    } else {
      showToast("Sai tài khoản hoặc mật khẩu quản trị!");
    }
  });

  document.getElementById("logoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem(DUTU_KEYS.ADMIN_SESSION);
    checkAuth();
    showToast("Đã đăng xuất");
  });

  document.querySelectorAll("#adminMainTabs .pill[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#adminMainTabs .pill[data-tab]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const tab = btn.dataset.tab;
      const panels = {
        topics: "tabTopics",
        orientation: "tabOrientation",
        references: "tabReferences",
        site: "tabSite",
        questions: "tabQuestions"
      };
      Object.entries(panels).forEach(([k, id]) => {
        document.getElementById(id).style.display = k === tab ? "block" : "none";
      });
    });
  });

  document.querySelectorAll("#adminYearFilter .pill[data-ayear]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#adminYearFilter .pill[data-ayear]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      adminYearFilter = btn.dataset.ayear === "all" ? "all" : Number(btn.dataset.ayear);
      renderTopicsTable();
    });
  });

  document.getElementById("addTopicBtn").addEventListener("click", openAddTopic);
  document.getElementById("closeEditTopicBtn").addEventListener("click", () => {
    document.getElementById("editTopicModal").classList.remove("open");
  });
  document.getElementById("editTopicModal").addEventListener("click", (e) => {
    if (e.target.id === "editTopicModal") e.target.classList.remove("open");
  });
  document.getElementById("editTopicForm").addEventListener("submit", saveEditTopic);

  document.getElementById("closeSlidesModalBtn").addEventListener("click", () => {
    document.getElementById("manageSlidesModal").classList.remove("open");
  });
  document.getElementById("manageSlidesModal").addEventListener("click", (e) => {
    if (e.target.id === "manageSlidesModal") e.target.classList.remove("open");
  });
  document.getElementById("addSlideRowBtn").addEventListener("click", addSlideEditorRow);
  document.getElementById("saveSlidesEditorBtn").addEventListener("click", saveSlidesEditor);

  document.getElementById("addRefBtn").addEventListener("click", openAddRef);
  document.getElementById("closeRefModalBtn").addEventListener("click", () => {
    document.getElementById("editRefModal").classList.remove("open");
  });
  document.getElementById("editRefModal").addEventListener("click", (e) => {
    if (e.target.id === "editRefModal") e.target.classList.remove("open");
  });
  document.getElementById("editRefForm").addEventListener("submit", saveRefForm);

  document.getElementById("siteConfigForm").addEventListener("submit", saveSiteConfigForm);

  document.getElementById("exportJsonBtn").addEventListener("click", () => {
    const blob = new Blob([DuTuStore.exportBackupJson()], { type: "application/json;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `dutu-3nam-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    showToast("Đã tải file sao lưu JSON!");
  });

  document.getElementById("importJsonInput").addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        DuTuStore.importBackupJson(String(reader.result));
        renderDashboard();
        showToast("Đã khôi phục toàn bộ dữ liệu từ file JSON!");
      } catch {
        showToast("File JSON không hợp lệ!");
      }
      e.target.value = "";
    };
    reader.readAsText(f);
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    if (confirm("Khôi phục toàn bộ Đề tài 3 năm, Định hướng, Sách tham khảo và Câu hỏi về mặc định?")) {
      DuTuStore.resetAll();
      renderDashboard();
      showToast("Đã khôi phục dữ liệu mặc định!");
    }
  });
}

function renderDashboard() {
  renderKPIs();
  renderTopicsTable();
  renderOrientationForms();
  renderRefsTable();
  loadSiteConfigForm();
  renderQuestionsTable();
}

function renderKPIs() {
  const topics = DuTuStore.getTopics();
  const refs = DuTuStore.getReferences();
  const questions = DuTuStore.getQuestions();
  const visibleCount = topics.filter((t) => t.visible !== false).length;
  const totalSlides = topics.reduce((s, t) => s + (t.slides?.length || t.slideCount || 0), 0);
  const pendingQ = questions.filter((q) => q.status === "Chờ giải đáp").length;

  document.getElementById("kpiTopics").textContent = `${visibleCount} / ${topics.length}`;
  document.getElementById("kpiSlides").textContent = totalSlides;
  document.getElementById("kpiRefs").textContent = refs.length;
  document.getElementById("kpiPendingQ").textContent = pendingQ;
}

/* -------------------- TAB 1: TOPICS & SLIDES -------------------- */
function renderTopicsTable() {
  const topics = DuTuStore.getTopics().filter(
    (t) => adminYearFilter === "all" || (t.year || 1) === adminYearFilter
  );
  const tbody = document.getElementById("adminTopicsTbody");

  if (topics.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--muted);">Chưa có đề tài nào trong năm này. Bấm "+ Thêm Đề tài mới" để tạo.</td></tr>`;
    return;
  }

  tbody.innerHTML = topics
    .map((t) => {
      const y = t.year || 1;
      const isVis = t.visible !== false;
      const sc = t.slides?.length || t.slideCount || 0;
      const slideHref = y === 1 && String(t.id).startsWith("DT") ? `slides.html?topic=${t.num}` : `slides.html?id=${encodeURIComponent(t.id)}`;
      return `
      <tr>
        <td>
          <strong>${escapeHTML(t.id)}</strong>
          <div style="font-size:0.78rem;color:var(--gold);font-weight:700;">Năm ${y} • Bài ${t.num}</div>
        </td>
        <td>
          <strong>${escapeHTML(t.title)}</strong>
          <div style="font-size:0.8rem;color:var(--muted);">${escapeHTML(t.subtitle)}</div>
        </td>
        <td>${escapeHTML(t.category)}</td>
        <td><strong>${sc}</strong></td>
        <td>
          <span class="status-chip ${isVis ? "st-open" : "st-hidden"}">
            ${isVis ? "Đang mở" : "Đang ẩn"}
          </span>
        </td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <a href="${slideHref}" target="_blank" class="btn btn-primary btn-sm">Mở Slide</a>
            <button class="btn btn-outline btn-sm" type="button" onclick="openManageSlides('${escapeHTML(t.id)}')">Sửa Slide (${sc})</button>
            <button class="btn btn-outline btn-sm" type="button" onclick="openEditTopic('${escapeHTML(t.id)}')">Sửa bài</button>
            <button class="btn btn-outline btn-sm" type="button" onclick="copyTopicLink('${escapeHTML(t.id)}')">Copy Link</button>
            <button class="btn btn-outline btn-sm" type="button" onclick="toggleTopicVisible('${escapeHTML(t.id)}')">${isVis ? "Ẩn" : "Hiện"}</button>
            <button class="btn btn-outline btn-sm" style="color:#b91c1c;" type="button" onclick="deleteTopic('${escapeHTML(t.id)}')">Xóa</button>
          </div>
        </td>
      </tr>`;
    })
    .join("");
}

function copyTopicLink(id) {
  const t = DuTuStore.getTopics().find((x) => x.id === id);
  const url = t ? DuTuStore.getTopicLink(t) : DuTuStore.getTopicLink(id);
  navigator.clipboard?.writeText(url).then(
    () => showToast(`Đã copy link ${t ? `Năm ${t.year || 1} - Đề tài ${t.num}` : id}!`),
    () => showToast(url)
  );
}

function toggleTopicVisible(id) {
  const topics = DuTuStore.getTopics();
  const idx = topics.findIndex((t) => t.id === id);
  if (idx === -1) return;
  topics[idx].visible = topics[idx].visible === false;
  DuTuStore.saveTopics(topics);
  renderDashboard();
  showToast(`${topics[idx].id} → ${topics[idx].visible ? "Đang mở" : "Đã ẩn"}`);
}

function deleteTopic(id) {
  const topics = DuTuStore.getTopics();
  const target = topics.find((t) => t.id === id);
  if (!target) return;
  if (!confirm(`Xóa đề tài "${target.title}" (Năm ${target.year || 1})?`)) return;
  DuTuStore.saveTopics(topics.filter((t) => t.id !== id));
  renderDashboard();
  showToast(`Đã xóa đề tài ${id}`);
}

function openAddTopic() {
  const defYear = adminYearFilter === "all" ? 3 : adminYearFilter;
  const topics = DuTuStore.getTopics();
  const nextNum = topics.filter((t) => (t.year || 1) === defYear).reduce((m, t) => Math.max(m, t.num || 0), 0) + 1;
  document.getElementById("editTopicTitle").textContent = "Thêm Đề tài mới";
  document.getElementById("editTopicMode").value = "add";
  document.getElementById("editTopicOrigId").value = "";
  document.getElementById("etYear").value = String(defYear);
  document.getElementById("etNum").value = String(nextNum);
  document.getElementById("etTitle").value = "";
  document.getElementById("etCat").value = "Phân định & Điều kiện";
  document.getElementById("etSubtitle").value = "";
  document.getElementById("etThumb").value = "assets/illustrations/topic_9.png";
  document.getElementById("etPptx").value = "";
  document.getElementById("editTopicModal").classList.add("open");
}

function openEditTopic(id) {
  const t = DuTuStore.getTopics().find((x) => x.id === id);
  if (!t) return;
  document.getElementById("editTopicTitle").textContent = `Chỉnh sửa ${t.id} (Năm ${t.year || 1})`;
  document.getElementById("editTopicMode").value = "edit";
  document.getElementById("editTopicOrigId").value = t.id;
  document.getElementById("etYear").value = String(t.year || 1);
  document.getElementById("etNum").value = String(t.num);
  document.getElementById("etTitle").value = t.title;
  document.getElementById("etCat").value = t.category;
  document.getElementById("etSubtitle").value = t.subtitle;
  document.getElementById("etThumb").value = t.thumb || "";
  document.getElementById("etPptx").value = t.pptxFile || "";
  document.getElementById("editTopicModal").classList.add("open");
}

function saveEditTopic(e) {
  e.preventDefault();
  const mode = document.getElementById("editTopicMode").value;
  const origId = document.getElementById("editTopicOrigId").value;
  const year = Number(document.getElementById("etYear").value);
  const num = Number(document.getElementById("etNum").value);
  const title = document.getElementById("etTitle").value.trim();
  const category = document.getElementById("etCat").value.trim();
  const subtitle = document.getElementById("etSubtitle").value.trim();
  const thumb = document.getElementById("etThumb").value.trim() || "assets/illustrations/topic_9.png";
  const pptxFile = document.getElementById("etPptx").value.trim();

  const topics = DuTuStore.getTopics();
  if (mode === "add") {
    const newId = `Y${year}-DT${String(num).padStart(2, "0")}-${Date.now().toString().slice(-4)}`;
    topics.push({
      id: newId,
      year,
      num,
      slug: `nam${year}-de-tai-${num}`,
      title,
      category,
      accent: year === 2 ? "gold" : year === 3 ? "teal" : "navy",
      subtitle,
      thumb,
      slideCount: 1,
      pptxFile,
      visible: true,
      slides: [
        {
          index: 1,
          img: thumb,
          title: `Trang bìa — ${title}`,
          notes: subtitle
        }
      ]
    });
    DuTuStore.saveTopics(topics);
    renderDashboard();
    showToast(`Đã thêm Đề tài ${num} (Năm ${year})!`);
  } else {
    const idx = topics.findIndex((t) => t.id === origId);
    if (idx !== -1) {
      topics[idx].year = year;
      topics[idx].num = num;
      topics[idx].title = title;
      topics[idx].category = category;
      topics[idx].subtitle = subtitle;
      topics[idx].thumb = thumb;
      topics[idx].pptxFile = pptxFile;
      DuTuStore.saveTopics(topics);
      renderDashboard();
      showToast(`Đã cập nhật ${origId}!`);
    }
  }
  document.getElementById("editTopicModal").classList.remove("open");
}

function openManageSlides(id) {
  const t = DuTuStore.getTopics().find((x) => x.id === id);
  if (!t) return;
  editingSlidesTopicId = id;
  document.getElementById("manageSlidesHeading").textContent = `Quản lý Slide — Năm ${t.year || 1} • Đề tài ${t.num}`;
  const container = document.getElementById("slidesListEditor");
  container.innerHTML = (t.slides || [])
    .map(
      (s, i) => `
      <div class="slide-editor-row" data-idx="${i}">
        <strong>Slide ${i + 1}</strong>
        <input class="se-title" type="text" value="${escapeHTML(s.title)}" placeholder="Tiêu đề slide" style="border:1px solid var(--border);border-radius:6px;padding:6px 8px;" />
        <input class="se-img" type="text" value="${escapeHTML(s.img)}" placeholder="Đường dẫn ảnh slide" style="border:1px solid var(--border);border-radius:6px;padding:6px 8px;" />
        <button type="button" class="btn btn-outline btn-sm" style="color:#b91c1c;" onclick="this.parentElement.remove();renumberSlideRows();">✕</button>
        <div style="grid-column:2 / -1;">
          <input class="se-notes" type="text" value="${escapeHTML(s.notes || "")}" placeholder="Ghi chú bài giảng cho slide này..." style="width:100%;border:1px solid var(--border);border-radius:6px;padding:5px 8px;font-size:0.84rem;" />
        </div>
      </div>`
    )
    .join("");
  document.getElementById("manageSlidesModal").classList.add("open");
}

function addSlideEditorRow() {
  const container = document.getElementById("slidesListEditor");
  const idx = container.querySelectorAll(".slide-editor-row").length;
  const row = document.createElement("div");
  row.className = "slide-editor-row";
  row.innerHTML = `
    <strong>Slide ${idx + 1}</strong>
    <input class="se-title" type="text" value="Slide mới ${idx + 1}" placeholder="Tiêu đề slide" style="border:1px solid var(--border);border-radius:6px;padding:6px 8px;" />
    <input class="se-img" type="text" value="assets/illustrations/topic_1.png" placeholder="URL / đường dẫn ảnh" style="border:1px solid var(--border);border-radius:6px;padding:6px 8px;" />
    <button type="button" class="btn btn-outline btn-sm" style="color:#b91c1c;" onclick="this.parentElement.remove();renumberSlideRows();">✕</button>
    <div style="grid-column:2 / -1;">
      <input class="se-notes" type="text" value="" placeholder="Ghi chú bài giảng..." style="width:100%;border:1px solid var(--border);border-radius:6px;padding:5px 8px;font-size:0.84rem;" />
    </div>`;
  container.appendChild(row);
  container.scrollTop = container.scrollHeight;
}

function renumberSlideRows() {
  document.querySelectorAll("#slidesListEditor .slide-editor-row").forEach((r, i) => {
    r.querySelector("strong").textContent = `Slide ${i + 1}`;
  });
}

function saveSlidesEditor() {
  const topics = DuTuStore.getTopics();
  const idx = topics.findIndex((t) => t.id === editingSlidesTopicId);
  if (idx === -1) return;

  const rows = Array.from(document.querySelectorAll("#slidesListEditor .slide-editor-row"));
  const newSlides = rows.map((r, i) => ({
    index: i + 1,
    title: r.querySelector(".se-title").value.trim() || `Slide ${i + 1}`,
    img: r.querySelector(".se-img").value.trim() || "assets/illustrations/topic_1.png",
    notes: r.querySelector(".se-notes").value.trim()
  }));

  topics[idx].slides = newSlides;
  topics[idx].slideCount = newSlides.length;
  DuTuStore.saveTopics(topics);
  renderDashboard();
  document.getElementById("manageSlidesModal").classList.remove("open");
  showToast(`Đã lưu ${newSlides.length} slide cho ${topics[idx].id}!`);
}

/* -------------------- TAB 2: ORIENTATION 3 YEARS -------------------- */
function renderOrientationForms() {
  const wrap = document.getElementById("adminOrientationForms");
  const list = DuTuStore.getOrientation();
  wrap.innerHTML = list
    .map(
      (o) => `
      <form class="admin-panel" style="margin-bottom:16px;border-left:5px solid var(--navy);" onsubmit="saveOrientationYear(event, ${o.year})">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h4 style="color:var(--navy);">${escapeHTML(o.badge)} (Năm ${o.year})</h4>
          <button class="btn btn-primary btn-sm" type="submit">Lưu Năm ${o.year}</button>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label>Tiêu đề trọng tâm Năm ${o.year}</label>
            <input name="title" type="text" value="${escapeHTML(o.title)}" required />
          </div>
          <div class="form-group">
            <label>Khẩu hiệu / Câu Lời Chúa</label>
            <input name="motto" type="text" value="${escapeHTML(o.motto)}" required />
          </div>
        </div>
        <div class="form-group">
          <label>Tóm tắt mục tiêu</label>
          <textarea name="summary" rows="2" required>${escapeHTML(o.summary)}</textarea>
        </div>
        <div class="form-group">
          <label>Các điểm định hướng rèn luyện (mỗi ý 1 dòng)</label>
          <textarea name="pillars" rows="4" required>${escapeHTML((o.pillars || []).join("\n"))}</textarea>
        </div>
      </form>`
    )
    .join("");
}

function saveOrientationYear(e, yearNum) {
  e.preventDefault();
  const f = e.target;
  const list = DuTuStore.getOrientation();
  const idx = list.findIndex((o) => o.year === yearNum);
  if (idx === -1) return;
  list[idx].title = f.title.value.trim();
  list[idx].motto = f.motto.value.trim();
  list[idx].summary = f.summary.value.trim();
  list[idx].pillars = f.pillars.value
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  DuTuStore.saveOrientation(list);
  showToast(`Đã cập nhật Định hướng Năm ${yearNum}!`);
}

/* -------------------- TAB 3: REFERENCES / BOOKS -------------------- */
function renderRefsTable() {
  const refs = DuTuStore.getReferences();
  const tbody = document.getElementById("adminRefsTbody");
  tbody.innerHTML = refs
    .map(
      (r) => `
      <tr>
        <td><span class="status-chip st-open">${escapeHTML(r.group)}</span></td>
        <td>
          <strong>${escapeHTML(r.title)}</strong>
          <div style="font-size:0.8rem;color:var(--gold);">${escapeHTML(r.author)}</div>
          <div style="font-size:0.8rem;color:var(--muted);">${escapeHTML(r.desc)}</div>
        </td>
        <td style="max-width:260px;word-break:break-all;">
          ${r.url ? `<a href="${escapeHTML(r.url)}" target="_blank" style="color:var(--navy);text-decoration:underline;">${escapeHTML(r.url)}</a>` : `<span class="status-chip st-pending">Chưa gắn link</span>`}
        </td>
        <td>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-outline btn-sm" type="button" onclick="openEditRef('${escapeHTML(r.id)}')">Sửa / Gắn link</button>
            <button class="btn btn-outline btn-sm" style="color:#b91c1c;" type="button" onclick="deleteRef('${escapeHTML(r.id)}')">Xóa</button>
          </div>
        </td>
      </tr>`
    )
    .join("");
}

function openAddRef() {
  document.getElementById("editRefHeading").textContent = "Thêm Sách / Tài liệu Tham khảo";
  document.getElementById("erId").value = "";
  document.getElementById("erGroup").value = "Sách Tham khảo";
  document.getElementById("erTitle").value = "";
  document.getElementById("erAuthor").value = "";
  document.getElementById("erDesc").value = "";
  document.getElementById("erUrl").value = "";
  document.getElementById("erLabel").value = "Đọc tài liệu ↗";
  document.getElementById("editRefModal").classList.add("open");
}

function openEditRef(id) {
  const r = DuTuStore.getReferences().find((x) => x.id === id);
  if (!r) return;
  document.getElementById("editRefHeading").textContent = `Chỉnh sửa ${r.id}`;
  document.getElementById("erId").value = r.id;
  document.getElementById("erGroup").value = r.group;
  document.getElementById("erTitle").value = r.title;
  document.getElementById("erAuthor").value = r.author;
  document.getElementById("erDesc").value = r.desc;
  document.getElementById("erUrl").value = r.url || "";
  document.getElementById("erLabel").value = r.linkLabel || "Mở tài liệu ↗";
  document.getElementById("editRefModal").classList.add("open");
}

function saveRefForm(e) {
  e.preventDefault();
  const id = document.getElementById("erId").value;
  const refs = DuTuStore.getReferences();
  const payload = {
    id: id || `REF-${String(refs.length + 1).padStart(2, "0")}-${Date.now().toString().slice(-3)}`,
    group: document.getElementById("erGroup").value,
    title: document.getElementById("erTitle").value.trim(),
    author: document.getElementById("erAuthor").value.trim(),
    desc: document.getElementById("erDesc").value.trim(),
    url: document.getElementById("erUrl").value.trim(),
    linkLabel: document.getElementById("erLabel").value.trim() || "Mở tài liệu ↗",
    isInternal: document.getElementById("erUrl").value.trim().startsWith("#")
  };

  if (id) {
    const idx = refs.findIndex((r) => r.id === id);
    if (idx !== -1) refs[idx] = payload;
  } else {
    refs.push(payload);
  }
  DuTuStore.saveReferences(refs);
  renderDashboard();
  document.getElementById("editRefModal").classList.remove("open");
  showToast("Đã lưu Tài liệu Tham khảo!");
}

function deleteRef(id) {
  if (!confirm("Xóa tài liệu tham khảo này?")) return;
  DuTuStore.saveReferences(DuTuStore.getReferences().filter((r) => r.id !== id));
  renderDashboard();
  showToast("Đã xóa tài liệu!");
}

/* -------------------- TAB 4: SITE CONFIG -------------------- */
function loadSiteConfigForm() {
  const cfg = DuTuStore.getSiteConfig();
  document.getElementById("scPortalTitle").value = cfg.portalTitle || "";
  document.getElementById("scHeroLead").value = cfg.heroLead || "";
  document.getElementById("scNoticeAuthor").value = cfg.noticeAuthor || "";
  document.getElementById("scNoticeText").value = cfg.noticeText || "";
}

function saveSiteConfigForm(e) {
  e.preventDefault();
  DuTuStore.saveSiteConfig({
    portalTitle: document.getElementById("scPortalTitle").value.trim(),
    heroLead: document.getElementById("scHeroLead").value.trim(),
    noticeAuthor: document.getElementById("scNoticeAuthor").value.trim(),
    noticeText: document.getElementById("scNoticeText").value.trim()
  });
  showToast("Đã lưu cài đặt Trang chủ & Thông báo!");
}

/* -------------------- TAB 5: QUESTIONS -------------------- */
function renderQuestionsTable() {
  const questions = DuTuStore.getQuestions();
  const tbody = document.getElementById("adminQuestionsTbody");

  if (questions.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--muted);">Chưa có câu hỏi nào từ học viên.</td></tr>`;
    return;
  }

  tbody.innerHTML = questions
    .map(
      (q) => `
      <tr>
        <td>
          <strong>${escapeHTML(q.id)}</strong>
          <div style="font-size:0.78rem;color:var(--muted);">${escapeHTML(q.createdAt)}</div>
        </td>
        <td>
          <strong>${escapeHTML(q.studentName)}</strong>
          <div style="font-size:0.8rem;color:var(--muted);">${escapeHTML(q.groupName)}</div>
        </td>
        <td><strong>Năm ${q.year || 1} • Đề tài ${q.topicNum}</strong></td>
        <td style="max-width:420px;">${escapeHTML(q.question)}</td>
        <td>
          <div style="display:flex;gap:6px;align-items:center;">
            <select class="select-control" onchange="updateQuestionStatus('${escapeHTML(q.id)}', this.value)">
              ${["Chờ giải đáp", "Đã thảo luận", "Lưu trữ"]
                .map((st) => `<option value="${st}" ${q.status === st ? "selected" : ""}>${st}</option>`)
                .join("")}
            </select>
            <button class="btn btn-outline btn-sm" style="color:#b91c1c;" type="button" onclick="deleteQuestion('${escapeHTML(q.id)}')">✕</button>
          </div>
        </td>
      </tr>`
    )
    .join("");
}

function updateQuestionStatus(id, status) {
  const list = DuTuStore.getQuestions();
  const idx = list.findIndex((q) => q.id === id);
  if (idx === -1) return;
  list[idx].status = status;
  DuTuStore.saveQuestions(list);
  renderKPIs();
  showToast(`Câu hỏi ${id} → ${status}`);
}

function deleteQuestion(id) {
  if (!confirm(`Xóa câu hỏi ${id}?`)) return;
  DuTuStore.saveQuestions(DuTuStore.getQuestions().filter((q) => q.id !== id));
  renderDashboard();
  showToast(`Đã xóa câu hỏi ${id}`);
}
