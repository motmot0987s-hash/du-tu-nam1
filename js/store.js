// Kho dữ liệu dùng chung cho Hệ thống Học tập 3 Năm Dự Tu (Trang Tổng hợp, Slide Động & Admin CMS)

const DUTU_CATALOG_VERSION = "2026.12.02-v6-layoutfix";
const DUTU_ASSET_VER = "20261202v6";

const DUTU_KEYS = {
  TOPICS: "dutu_topics_v1",
  VERSION: "dutu_catalog_version",
  QUESTIONS: "dutu_questions_v1",
  ORIENTATION: "dutu_orientation_v1",
  REFERENCES: "dutu_references_v1",
  SITE_CONFIG: "dutu_site_config_v1",
  ADMIN_SESSION: "dutu_admin_logged_in"
};

function withAssetVer(url) {
  if (!url) return url;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) return url;
  return url.includes("?") ? `${url}&v=${DUTU_ASSET_VER}` : `${url}?v=${DUTU_ASSET_VER}`;
}

const DEFAULT_SITE_CONFIG = {
  portalTitle: "Cổng Học Tập & Định Hướng 3 Năm Dự Tu — Giáo Phận Vinh",
  heroLead:
    "Tổng hợp trọn bộ Đề tài thuyết trình 20 slide/chủ đề (kèm gợi ý trả lời thảo luận), Lộ trình định hướng 3 năm và Thư viện Sách tham khảo dành cho ứng sinh Lớp Dự Tu I, II & III.",
  noticeAuthor: "Tm. Ban Mục vụ Ơn gọi — Linh mục Phaolô Nguyễn Thiện Tạo",
  noticeText:
    "Các em nhớ theo dõi lịch, sắp xếp công việc để tham dự các buổi học. Chúc các em gặt hái được nhiều hoa trái thiêng liêng trong hành trình tìm hiểu và phân định ơn gọi. Nhờ lời chuyển cầu của Đức Maria, nguyện xin Thiên Chúa chúc lành cho chương trình của chúng ta."
};

const DEFAULT_ORIENTATION = [
  {
    year: 1,
    badge: "NĂM THỨ NHẤT",
    title: "Đặt nền tảng Cầu nguyện & Nhận thức Ơn gọi",
    motto: "“Lạy Chúa, này con đây — Xin dạy chúng con cầu nguyện”",
    summary:
      "Làm quen với đời sống thiêng liêng của ứng sinh, hiểu đúng bản chất Ơn Thiên Triệu là Hồng ân đi đôi với Chọn lựa tự do, chiêm ngắm gương Thánh Kinh và thanh luyện động lực ban đầu.",
    pillars: [
      "Giữ kỷ luật cầu nguyện hằng ngày (Thờ lạy, Tạ ơn, Thống hối, Cầu xin) theo GLHTCG 2559–2565.",
      "Học gương đáp trả của Abraham, Môsê, Êlia, Người thanh niên giàu có và Thánh Augustinô.",
      "Khảo sát trung thực 6 động lực ý thức & 10 động lực vô thức; tự rà soát 7 điều kiện Giáo luật 241,1.",
      "Tập thói quen đọc kỹ đề tài ở nhà, tham gia thảo luận nhóm 30 phút hàng tháng."
    ],
    topicCountLabel: "9 Đề tài • 180 Slides"
  },
  {
    year: 2,
    badge: "NĂM THỨ HAI",
    title: "Bén rễ Lời Chúa – Trưởng thành Nhân bản & Liên đới",
    motto: "“Xây nhà trên nền Đá là Đức Kitô — Nên NGƯỜI trước khi nên Linh mục”",
    summary:
      "Đưa Lời Chúa thành lương thực hằng ngày qua phương pháp 4 bước (Đọc–Suy–Cầu–Quyết), rèn luyện trưởng thành nhân bản giao tế, phục vụ trong tinh thần liên đới và giữ đời sống tình cảm – tính dục quân bình.",
    pillars: [
      "Thực hành chia sẻ Lời Chúa 4 bước và 15 phút Lectio Divina mỗi ngày (Dei Verbum 21; Verbum Domini 83).",
      "Rèn 3 đức tính giao tế căn bản: Thận trọng trong ăn nói – Nghiêm túc tránh mạng xấu – Khiêm tốn như Mẹ Maria.",
      "Phục vụ vô vị lợi theo gương Người Samaritanô (Lc 10,29-37), tránh đồng lõa gián tiếp với điều xấu.",
      "Giữ biên giới lành mạnh với bạn khác phái; hòa điệu Trí óc – Con tim và sống xác tín lương tâm."
    ],
    topicCountLabel: "9 Đề tài • 180 Slides"
  },
  {
    year: 3,
    badge: "NĂM THỨ BA",
    title: "Tổng hợp Biện phân & Sẵn sàng bước vào Chủng viện",
    motto: "“Cây lành sinh trái tốt — Tự do & Quảng đại dâng hiến trọn đời”",
    summary:
      "Giai đoạn chín muồi tổng hợp toàn bộ 4 chiều kích đào tạo (Nhân bản – Tu đức – Tri thức – Mục vụ), kiểm chứng dứt khoát sự “Thích & Hợp” trước ngưỡng cửa Đại Chủng Viện.",
    pillars: [
      "Tổng kiểm tra toàn diện 7 chuẩn mực Giáo luật Điều 241, Triệt 1 và Điều 1029 cùng Cha Linh hướng.",
      "Ôn luyện tri thức Giáo lý Hội Thánh Công giáo, Kinh Thánh và kỹ năng ngoại ngữ – mục vụ.",
      "Dìu dắt anh em Lớp Dự Tu Năm 1 & Năm 2 trong tinh thần huynh đệ liên lớp và phục vụ giáo xứ.",
      "Sẵn sàng nhận bộ Đề tài Năm 3 (Ban Giảng huấn có thể cập nhật trực tiếp bài giảng trong Admin)."
    ],
    topicCountLabel: "Khung Định hướng & Bài chung"
  }
];

const DEFAULT_REFERENCES = [
  {
    id: "REF-01",
    group: "Bộ Đề tài 3 Lớp",
    title: "Đề tài học hỏi Lớp Dự Tu Năm Thứ Nhất",
    author: "Ban Mục vụ Ơn gọi GP. Vinh (2019)",
    desc: "Trọn bộ 9 đề tài Năm 1 đã được biên soạn thành 180 slide trực tuyến và file PowerPoint trên cổng này.",
    url: "#topicsSection?year=1",
    linkLabel: "Xem 9 Đề tài Năm 1",
    isInternal: true
  },
  {
    id: "REF-02",
    group: "Bộ Đề tài 3 Lớp",
    title: "Đề tài học hỏi Lớp Dự Tu Năm Thứ Hai",
    author: "Ban Mục vụ Ơn gọi GP. Vinh (2019)",
    desc: "Link tài liệu gốc Google Docs của Ban Mục vụ Ơn gọi (đồng thời đã soạn đủ 180 slide trên cổng này).",
    url: "https://bit.ly/DETAIDUTUNAM2",
    linkLabel: "Mở link gốc Năm 2 ↗",
    isInternal: false
  },
  {
    id: "REF-03",
    group: "Bộ Đề tài 3 Lớp",
    title: "Đề tài học hỏi Lớp Dự Tu Năm Thứ Ba",
    author: "Ban Mục vụ Ơn gọi GP. Vinh",
    desc: "Hiện đã có Bài chung 3 lớp I–II–III (20 slides). Để soạn các đề tài riêng Năm 3, hãy tải file Năm 3 hoặc gắn link Drive đầy đủ trong Admin.",
    url: "#topicsSection?year=3",
    linkLabel: "Xem phần Lớp Năm 3",
    isInternal: true
  },
  {
    id: "REF-04",
    group: "Văn kiện & Kinh Thánh",
    title: "Kinh Thánh Trọn Bộ (Cựu Ước & Tân Ước)",
    author: "Augustino.net",
    desc: "Tra cứu trực tuyến toàn bộ các sách Kinh Thánh phục vụ giờ Lectio Divina và chia sẻ Lời Chúa 4 bước.",
    url: "https://augustino.net/kinh-thanh",
    linkLabel: "Đọc Kinh Thánh ↗",
    isInternal: false
  },
  {
    id: "REF-05",
    group: "Văn kiện & Kinh Thánh",
    title: "Tuyển tập Bản đồ & Sơ đồ Kinh Thánh",
    author: "Augustino.net",
    desc: "Hệ thống bản đồ hành trình Abraham, Xuất hành Môsê, sứ vụ Đức Giêsu và Thánh Phaolô.",
    url: "https://augustino.net/tuyen-tap-ban-do-so-do-kinh-thanh",
    linkLabel: "Xem Bản đồ ↗",
    isInternal: false
  },
  {
    id: "REF-06",
    group: "Văn kiện & Kinh Thánh",
    title: "Giáo lý Hội Thánh Công Giáo",
    author: "Augustino.net",
    desc: "Sách Giáo lý chuẩn mực (cầu nguyện số 2559–2643, Lời Chúa số 131–132, sự thật số 2475–2487).",
    url: "https://augustino.net/giao-ly-cong-giao",
    linkLabel: "Tra cứu Giáo lý ↗",
    isInternal: false
  },
  {
    id: "REF-07",
    group: "Văn kiện & Kinh Thánh",
    title: "Các Văn kiện Công đồng Vaticanô II",
    author: "Augustino.net",
    desc: "Trọn bộ Hiến chế Dei Verbum (DV), Lumen Gentium (LG), Gaudium et Spes (GS) và Sắc lệnh Optatam Totius (OT).",
    url: "https://augustino.net/van-kien-vaticano-ii",
    linkLabel: "Đọc Văn kiện ↗",
    isInternal: false
  },
  {
    id: "REF-08",
    group: "Văn kiện & Kinh Thánh",
    title: "Bộ Giáo Luật 1983",
    author: "Augustino.net",
    desc: "Tra cứu Khoản 241, Triệt 1 và Khoản 1029 về điều kiện tuyển chọn ứng sinh Chủng viện & tiến chức.",
    url: "https://augustino.net/giao-luat-cong-giao",
    linkLabel: "Xem Bộ Giáo Luật ↗",
    isInternal: false
  },
  {
    id: "REF-09",
    group: "Sách Tham khảo",
    title: "1. Đường Hướng Huấn Luyện Dự Tu 2015",
    author: "Ban Mục vụ Ơn gọi",
    desc: "Tài liệu kim chỉ nam định hướng chương trình huấn luyện Dự tu 3 năm. (Admin có thể gắn link Drive đầy đủ).",
    url: "",
    linkLabel: "Gắn link trong Admin",
    isInternal: false
  },
  {
    id: "REF-10",
    group: "Sách Tham khảo",
    title: "2. Sách Giáo Dục Nhân Bản",
    author: "Tài liệu Đào tạo Dự tu",
    desc: "Tài liệu nền tảng bổ trợ cho chuỗi Đề tài 3 & 4 Năm 2 về rèn luyện nhân đức tự nhiên và giao tế.",
    url: "",
    linkLabel: "Gắn link trong Admin",
    isInternal: false
  },
  {
    id: "REF-11",
    group: "Sách Tham khảo",
    title: "3. Sách Toát Yếu Giáo Lý Hội Thánh Công Giáo",
    author: "Hội Thánh Công Giáo",
    desc: "Bản tóm lược hỏi–đáp dễ nhớ toàn bộ kho tàng Đức tin Công giáo.",
    url: "",
    linkLabel: "Gắn link trong Admin",
    isInternal: false
  },
  {
    id: "REF-12",
    group: "Sách Tham khảo",
    title: "4. Truyện Một Tâm Hồn",
    author: "Thánh Têrêxa Hài Đồng Giêsu",
    desc: "Hành trình “con đường thơ ấu thiêng liêng” và tâm tình cầu nguyện vươn lên của trái tim.",
    url: "",
    linkLabel: "Gắn link trong Admin",
    isInternal: false
  },
  {
    id: "REF-13",
    group: "Sách Tham khảo",
    title: "5. Đường Hy Vọng",
    author: "ĐHY Fx. Nguyễn Văn Thuận",
    desc: "1001 châm ngôn sống động hun đúc lý tưởng dấn thân, hy vọng và phục vụ cho người trẻ Công giáo.",
    url: "",
    linkLabel: "Gắn link trong Admin",
    isInternal: false
  },
  {
    id: "REF-14",
    group: "Sách Tham khảo",
    title: "6. Người Linh Mục Cho Ngàn Năm Thứ Ba",
    author: "TGM. Timothy M. Dolan",
    desc: "Chân dung, linh đạo và khát vọng mục tử dành cho những ứng sinh đang hướng tới chức thánh Linh mục.",
    url: "",
    linkLabel: "Gắn link trong Admin",
    isInternal: false
  }
];

const DEFAULT_QUESTIONS = [
  {
    id: "CH-101",
    year: 1,
    topicNum: 1,
    studentName: "Nguyễn Văn An",
    groupName: "Nhóm 1 - Dự tu Năm 1",
    question: "Làm thế nào để duy trì tâm tình cầu nguyện liên lỉ khi lịch học đại học rất bận rộn?",
    status: "Đã thảo luận",
    createdAt: "2026-12-01 20:15"
  },
  {
    id: "CH-102",
    year: 1,
    topicNum: 6,
    studentName: "Trần Minh Đức",
    groupName: "Nhóm 2 - Dự tu Năm 1",
    question: "Nếu nhận thấy bản thân còn động lực vô thức như mong được gia đình tự hào, chúng con nên thanh luyện thế nào?",
    status: "Chờ giải đáp",
    createdAt: "2026-12-02 01:30"
  },
  {
    id: "CH-103",
    year: 2,
    topicNum: 6,
    studentName: "Phạm Hoàng Long",
    groupName: "Nhóm 3 - Dự tu Năm 2",
    question: "Khi giữ tình bạn khác phái trong ca đoàn hoặc câu lạc bộ sinh viên, đâu là dấu hiệu nhận biết mình sắp vượt quá biên giới?",
    status: "Chờ giải đáp",
    createdAt: "2026-12-02 10:45"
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
              if (typeof p.visible === "boolean") {
                const k = p.id || `Y${p.year || 1}-DT${String(p.num).padStart(2, "0")}`;
                prevVisible[k] = p.visible;
              }
            });
          }
        } catch {}
      }
      const fresh = DEFAULT_TOPICS_CATALOG.map((t) => ({
        ...t,
        year: t.year || 1,
        thumb: t.thumb || `assets/illustrations/topic_${t.num}.png`,
        visible: Object.prototype.hasOwnProperty.call(prevVisible, t.id) ? prevVisible[t.id] : t.visible
      }));
      localStorage.setItem(DUTU_KEYS.TOPICS, JSON.stringify(fresh));
      localStorage.setItem(DUTU_KEYS.ORIENTATION, JSON.stringify(DEFAULT_ORIENTATION));
      localStorage.setItem(DUTU_KEYS.REFERENCES, JSON.stringify(DEFAULT_REFERENCES));
      localStorage.setItem(DUTU_KEYS.VERSION, DUTU_CATALOG_VERSION);
    }
    if (!localStorage.getItem(DUTU_KEYS.QUESTIONS)) {
      localStorage.setItem(DUTU_KEYS.QUESTIONS, JSON.stringify(DEFAULT_QUESTIONS));
    }
    if (!localStorage.getItem(DUTU_KEYS.ORIENTATION)) {
      localStorage.setItem(DUTU_KEYS.ORIENTATION, JSON.stringify(DEFAULT_ORIENTATION));
    }
    if (!localStorage.getItem(DUTU_KEYS.REFERENCES)) {
      localStorage.setItem(DUTU_KEYS.REFERENCES, JSON.stringify(DEFAULT_REFERENCES));
    }
    if (!localStorage.getItem(DUTU_KEYS.SITE_CONFIG)) {
      localStorage.setItem(DUTU_KEYS.SITE_CONFIG, JSON.stringify(DEFAULT_SITE_CONFIG));
    }
  },

  getTopics() {
    this.init();
    return JSON.parse(localStorage.getItem(DUTU_KEYS.TOPICS)) || DEFAULT_TOPICS_CATALOG;
  },
  saveTopics(list) {
    localStorage.setItem(DUTU_KEYS.TOPICS, JSON.stringify(list));
  },

  getOrientation() {
    this.init();
    return JSON.parse(localStorage.getItem(DUTU_KEYS.ORIENTATION)) || DEFAULT_ORIENTATION;
  },
  saveOrientation(list) {
    localStorage.setItem(DUTU_KEYS.ORIENTATION, JSON.stringify(list));
  },

  getReferences() {
    this.init();
    return JSON.parse(localStorage.getItem(DUTU_KEYS.REFERENCES)) || DEFAULT_REFERENCES;
  },
  saveReferences(list) {
    localStorage.setItem(DUTU_KEYS.REFERENCES, JSON.stringify(list));
  },

  getSiteConfig() {
    this.init();
    return JSON.parse(localStorage.getItem(DUTU_KEYS.SITE_CONFIG)) || DEFAULT_SITE_CONFIG;
  },
  saveSiteConfig(cfg) {
    localStorage.setItem(DUTU_KEYS.SITE_CONFIG, JSON.stringify(cfg));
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
    localStorage.setItem(DUTU_KEYS.ORIENTATION, JSON.stringify(DEFAULT_ORIENTATION));
    localStorage.setItem(DUTU_KEYS.REFERENCES, JSON.stringify(DEFAULT_REFERENCES));
    localStorage.setItem(DUTU_KEYS.SITE_CONFIG, JSON.stringify(DEFAULT_SITE_CONFIG));
  },

  exportBackupJson() {
    return JSON.stringify(
      {
        version: DUTU_CATALOG_VERSION,
        exportedAt: new Date().toISOString(),
        siteConfig: this.getSiteConfig(),
        orientation: this.getOrientation(),
        references: this.getReferences(),
        topics: this.getTopics(),
        questions: this.getQuestions()
      },
      null,
      2
    );
  },

  importBackupJson(rawStr) {
    const data = JSON.parse(rawStr);
    if (Array.isArray(data.topics)) this.saveTopics(data.topics);
    if (Array.isArray(data.orientation)) this.saveOrientation(data.orientation);
    if (Array.isArray(data.references)) this.saveReferences(data.references);
    if (data.siteConfig && typeof data.siteConfig === "object") this.saveSiteConfig(data.siteConfig);
    if (Array.isArray(data.questions)) this.saveQuestions(data.questions);
    localStorage.setItem(DUTU_KEYS.VERSION, DUTU_CATALOG_VERSION);
  },

  getTopicLink(topicOrId, numFallback) {
    if (typeof topicOrId === "object" && topicOrId) {
      if ((topicOrId.year || 1) === 1 && String(topicOrId.id || "").startsWith("DT")) {
        return new URL(`slides.html?topic=${topicOrId.num}`, window.location.href).href;
      }
      return new URL(`slides.html?id=${encodeURIComponent(topicOrId.id)}`, window.location.href).href;
    }
    if (typeof topicOrId === "string" && topicOrId.includes("-")) {
      return new URL(`slides.html?id=${encodeURIComponent(topicOrId)}`, window.location.href).href;
    }
    const n = numFallback || topicOrId;
    return new URL(`slides.html?topic=${n}`, window.location.href).href;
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
