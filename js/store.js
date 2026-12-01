// Kho dữ liệu dùng chung cho Hệ thống Slide Dự Tu Năm 1 (Trang Học viên, Trang Slide & Trang Admin)

const DUTU_KEYS = {
  TOPICS: "dutu_topics_v1",
  QUESTIONS: "dutu_questions_v1",
  ADMIN_SESSION: "dutu_admin_logged_in"
};

const DEFAULT_QUESTIONS = [
  {
    id: "CH-101",
    topicNum: 1,
    studentName: "Nguyễn Văn An",
    groupName: "Nhóm 1",
    question: "Làm thế nào để duy trì tâm tình cầu nguyện liên lỉ khi lịch học đại học rất bận rộn?",
    status: "Đã thảo luận",
    createdAt: "2026-12-01 20:15"
  },
  {
    id: "CH-102",
    topicNum: 6,
    studentName: "Trần Minh Đức",
    groupName: "Nhóm 2",
    question: "Nếu nhận thấy bản thân còn động lực vô thức như mong được gia đình tự hào, chúng con nên thanh luyện thế nào?",
    status: "Chờ giải đáp",
    createdAt: "2026-12-02 01:30"
  }
];

const DuTuStore = {
  init() {
    if (!localStorage.getItem(DUTU_KEYS.TOPICS)) {
      localStorage.setItem(DUTU_KEYS.TOPICS, JSON.stringify(DEFAULT_TOPICS_CATALOG));
    }
    if (!localStorage.getItem(DUTU_KEYS.QUESTIONS)) {
      localStorage.setItem(DUTU_KEYS.QUESTIONS, JSON.stringify(DEFAULT_QUESTIONS));
    }
  },

  getTopics() {
    this.init();
    return JSON.parse(localStorage.getItem(DUTU_KEYS.TOPICS)) || DEFAULT_TOPICS_CATALOG;
  },

  saveTopics(list) {
    localStorage.setItem(DUTU_KEYS.TOPICS, JSON.stringify(list));
  },

  getQuestions() {
    this.init();
    return JSON.parse(localStorage.getItem(DUTU_KEYS.QUESTIONS)) || [];
  },

  saveQuestions(list) {
    localStorage.setItem(DUTU_KEYS.QUESTIONS, JSON.stringify(list));
  },

  resetAll() {
    localStorage.setItem(DUTU_KEYS.TOPICS, JSON.stringify(DEFAULT_TOPICS_CATALOG));
    localStorage.setItem(DUTU_KEYS.QUESTIONS, JSON.stringify(DEFAULT_QUESTIONS));
  },

  getTopicLink(topicNum) {
    return new URL(`slides.html?topic=${topicNum}`, window.location.href).href;
  }
};

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function escapeHTML(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
