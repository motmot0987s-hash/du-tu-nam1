// Kho dữ liệu dùng chung cho Hệ thống Slide Dự Tu Năm 1 (Trang Học viên, Trang Slide & Trang Admin)

const DUTU_CATALOG_VERSION = "2026.12.02-v3-20slides";
const DUTU_ASSET_VER = "20261202v3";

const DUTU_KEYS = {
  TOPICS: "dutu_topics_v1",
  VERSION: "dutu_catalog_version",
  QUESTIONS: "dutu_questions_v1",
  ADMIN_SESSION: "dutu_admin_logged_in"
};

function withAssetVer(url) {
  if (!url) return url;
  return url.includes("?") ? `${url}&v=${DUTU_ASSET_VER}` : `${url}?v=${DUTU_ASSET_VER}`;
}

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
    const curVer = localStorage.getItem(DUTU_KEYS.VERSION);
    const rawTopics = localStorage.getItem(DUTU_KEYS.TOPICS);
    if (!rawTopics || curVer !== DUTU_CATALOG_VERSION) {
      let prevVisible = {};
      if (rawTopics) {
        try {
          const prev = JSON.parse(rawTopics);
          if (Array.isArray(prev)) {
            prev.forEach((p) => {
              if (typeof p.visible === "boolean") prevVisible[p.num] = p.visible;
            });
          }
        } catch {}
      }
      const fresh = DEFAULT_TOPICS_CATALOG.map((t) => ({
        ...t,
        visible: Object.prototype.hasOwnProperty.call(prevVisible, t.num) ? prevVisible[t.num] : t.visible
      }));
      localStorage.setItem(DUTU_KEYS.TOPICS, JSON.stringify(fresh));
      localStorage.setItem(DUTU_KEYS.VERSION, DUTU_CATALOG_VERSION);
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
    localStorage.setItem(DUTU_KEYS.VERSION, DUTU_CATALOG_VERSION);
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
