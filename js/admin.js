const DUTU_ADMIN_HASH = "cd28114c5dc27eb402d332f21dc1ea684da377ab44b417c2b7cc3ba15681ff18";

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

  document.querySelectorAll(".pill[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pill[data-tab]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const tab = btn.dataset.tab;
      document.getElementById("tabTopics").style.display = tab === "topics" ? "block" : "none";
      document.getElementById("tabQuestions").style.display = tab === "questions" ? "block" : "none";
    });
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    if (confirm("Khôi phục toàn bộ 9 đề tài và danh sách câu hỏi về mặc định?")) {
      DuTuStore.resetAll();
      renderDashboard();
      showToast("Đã khôi phục dữ liệu mặc định!");
    }
  });

  document.getElementById("closeEditTopicBtn").addEventListener("click", () => {
    document.getElementById("editTopicModal").classList.remove("open");
  });
  document.getElementById("editTopicModal").addEventListener("click", (e) => {
    if (e.target.id === "editTopicModal") e.target.classList.remove("open");
  });
  document.getElementById("editTopicForm").addEventListener("submit", saveEditTopic);
}

function renderDashboard() {
  renderKPIs();
  renderTopicsTable();
  renderQuestionsTable();
}

function renderKPIs() {
  const topics = DuTuStore.getTopics();
  const questions = DuTuStore.getQuestions();
  const visibleCount = topics.filter((t) => t.visible !== false).length;
  const totalSlides = topics.reduce((s, t) => s + t.slideCount, 0);
  const pendingQ = questions.filter((q) => q.status === "Chờ giải đáp").length;

  document.getElementById("kpiTopics").textContent = `${visibleCount} / ${topics.length}`;
  document.getElementById("kpiSlides").textContent = totalSlides;
  document.getElementById("kpiQuestions").textContent = questions.length;
  document.getElementById("kpiPendingQ").textContent = pendingQ;
}

function renderTopicsTable() {
  const topics = DuTuStore.getTopics();
  const tbody = document.getElementById("adminTopicsTbody");

  tbody.innerHTML = topics
    .map((t) => {
      const isVis = t.visible !== false;
      return `
      <tr>
        <td><strong>${escapeHTML(t.id)}</strong></td>
        <td>
          <strong>${escapeHTML(t.title)}</strong>
          <div style="font-size:0.8rem;color:var(--muted);">${escapeHTML(t.subtitle)}</div>
        </td>
        <td>${escapeHTML(t.category)}</td>
        <td><strong>${t.slideCount}</strong></td>
        <td>
          <span class="status-chip ${isVis ? "st-open" : "st-hidden"}">
            ${isVis ? "Đang mở" : "Đang ẩn"}
          </span>
        </td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <a href="slides.html?topic=${t.num}" target="_blank" class="btn btn-primary btn-sm">Mở Slide</a>
            <button class="btn btn-outline btn-sm" type="button" onclick="copyTopicLink(${t.num})">Copy Link</button>
            <button class="btn btn-outline btn-sm" type="button" onclick="openEditTopic(${t.num})">Sửa</button>
            <button class="btn btn-outline btn-sm" type="button" onclick="toggleTopicVisible(${t.num})">${isVis ? "Ẩn" : "Hiện"}</button>
          </div>
        </td>
      </tr>`;
    })
    .join("");
}

function copyTopicLink(num) {
  const url = DuTuStore.getTopicLink(num);
  navigator.clipboard?.writeText(url).then(
    () => showToast(`Đã copy link Đề tài ${num}!`),
    () => showToast(url)
  );
}

function toggleTopicVisible(num) {
  const topics = DuTuStore.getTopics();
  const idx = topics.findIndex((t) => t.num === num);
  if (idx === -1) return;
  topics[idx].visible = topics[idx].visible === false;
  DuTuStore.saveTopics(topics);
  renderDashboard();
  showToast(`Đề tài ${num} → ${topics[idx].visible ? "Đang mở" : "Đã ẩn"}`);
}

function openEditTopic(num) {
  const t = DuTuStore.getTopics().find((x) => x.num === num);
  if (!t) return;
  document.getElementById("editTopicTitle").textContent = `Chỉnh sửa Đề tài ${num}`;
  document.getElementById("editTopicNum").value = num;
  document.getElementById("etTitle").value = t.title;
  document.getElementById("etCat").value = t.category;
  document.getElementById("etSubtitle").value = t.subtitle;
  document.getElementById("editTopicModal").classList.add("open");
}

function saveEditTopic(e) {
  e.preventDefault();
  const num = Number(document.getElementById("editTopicNum").value);
  const topics = DuTuStore.getTopics();
  const idx = topics.findIndex((t) => t.num === num);
  if (idx !== -1) {
    topics[idx].title = document.getElementById("etTitle").value.trim();
    topics[idx].category = document.getElementById("etCat").value;
    topics[idx].subtitle = document.getElementById("etSubtitle").value.trim();
    DuTuStore.saveTopics(topics);
    renderDashboard();
    showToast(`Đã cập nhật Đề tài ${num}!`);
  }
  document.getElementById("editTopicModal").classList.remove("open");
}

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
        <td><strong>Đề tài ${q.topicNum}</strong></td>
        <td style="max-width:420px;">${escapeHTML(q.question)}</td>
        <td>
          <select class="select-control" onchange="updateQuestionStatus('${q.id}', this.value)">
            ${["Chờ giải đáp", "Đã thảo luận", "Lưu trữ"]
              .map((st) => `<option value="${st}" ${q.status === st ? "selected" : ""}>${st}</option>`)
              .join("")}
          </select>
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
