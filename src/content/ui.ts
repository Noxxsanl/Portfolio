/**
 * The interface's own words: section labels, buttons, the boot screen, the code window and the
 * device panel. Facts about the person live in portfolio.json; this file only dresses them.
 * In `heading`s, wrap a word in *stars* to light it up in lime.
 */
import { portfolio } from "./index";

const { profile, meta } = portfolio;
const year = meta.updated.slice(-4);

/** Top-bar links. Sections without their own link light up the nearest one before them. */
export const nav = [
  { id: "about", label: "Giới thiệu" },
  { id: "work", label: "Dự án" },
  { id: "expertise", label: "Kỹ năng" },
  { id: "experience", label: "Kinh nghiệm" },
  { id: "notes", label: "Ghi chép" },
  { id: "contact", label: "Liên hệ" },
];
/** Every section in page order, so the top bar knows which link a section belongs to. */
export const sectionOrder = ["top", "about", "work", "expertise", "experience", "education", "notes", "contact"];

export const chrome = {
  menu: "Menu",
  close: "Đóng",
  backToTop: "Lên đầu trang",
  skipLink: "Bỏ qua, tới nội dung chính",
};

export const boot = {
  title: "NOX-BIOS v4.0",
  copyright: `(C) ${year} ${profile.name.toUpperCase()}`,
  checks: [
    ["CPU0", "ESP32-S3 · nRF52840"],
    ["Bảo mật", "mTLS · PKI · FIDO2"],
    ["Vi mạch", "FreePDK45 · FPGA"],
    ["AI", "RAG · LangGraph"],
    ["Mount", "/portfolio"],
  ] as [string, string][],
  loading: "Đang khởi động",
  ready: "Khởi động xong — xin chào!",
  skip: "Nhấn phím bất kỳ để bỏ qua",
};

export const hero = {
  kicker: `Portfolio · ${year}`,
  tag: `<${profile.monogram} />`,
  hello: `Xin chào, mình là ${profile.nickname} —`,
  actions: { work: "Xem dự án", github: "GitHub", cv: "Tải CV", contact: "Liên hệ" },
  stackLabel: "Công nghệ chính",
};

/** The editor window in the hero: the shape of the smart-home gateway's firmware. */
export const code = {
  file: "gateway.c",
  meta: "ESP-IDF · C",
  source: `#include "esp_now.h"
#include "mqtt_client.h"

void on_recv(const esp_now_recv_info_t *src,
             const uint8_t *msg, int len) {
  if (!hmac_ok(msg, len)) return;  // forged
  esp_mqtt_client_publish(mqtt, "home/living",
      (char *)msg, len, 1, 0);
}

void app_main(void) {
  mqtt = mqtt_mtls_start("mqtts://hub:8883",
      dev_cert, dev_key);
  esp_now_register_recv_cb(on_recv);
}`,
};

/** The live panel under the code window. Uptime and pulse tick on their own. */
export const device = {
  title: "Trạng thái thiết bị",
  rows: [
    { key: "Bo mạch", value: "ESP32-S3 · 4.3B-BOX" },
    { key: "RTOS", value: "FreeRTOS · ESP-IDF" },
    { key: "Kết nối", value: "MQTT/mTLS · HMAC" },
    { key: "Node", value: "phòng khách · camera" },
    { key: "Tác vụ", value: "gateway_task [RUNNING]" },
  ],
  uptime: "Uptime",
  pulse: "Nhịp tim",
  /** Seconds already on the uptime clock when the page loads. */
  uptimeStart: 252,
  bpm: 72,
};

export const sections = {
  about: {
    index: "01",
    label: "Giới thiệu",
    heading: "Thế mạnh của mình là nối các tầng với *nhau.*",
    strengths: "Bốn thế mạnh",
    evidence: "Bằng chứng",
    matrixMeta: "Dự án × tầng",
    coverage: "tầng",
  },
  work: {
    index: "02",
    label: "Dự án nổi bật",
    heading: "Từ *silicon* đến *người dùng.*",
    count: (n: number) => `${String(n).padStart(2, "0")} dự án`,
    filter: "Lọc theo hướng",
    all: "Tất cả",
    focusSkills: "Kỹ năng nhấn mạnh",
    spec: "Chi tiết",
    role: "Vai trò",
    context: "Bối cảnh",
    problem: "Bài toán",
    architecture: "Kiến trúc",
    did: "Mình đã làm",
    results: "Kết quả",
    note: "Ghi chú",
    stack: "Công nghệ",
    tools: "Môi trường",
    links: "Liên kết",
    signal: "Luồng tín hiệu",
    inProgress: "Đang phát triển",
    inProgressNote: "Đang làm dở hoặc mới ở mức nghiên cứu",
  },
  expertise: {
    index: "03",
    label: "Kỹ năng",
    heading: "Mỗi kỹ năng đều có *dự án* làm bằng chứng.",
    usedIn: "Đã dùng ở",
    learning: "Đang học",
    languages: "Ngoại ngữ",
    soft: "Kỹ năng mềm",
    table: "Bảng kỹ năng đầy đủ",
    tableCols: ["Nhóm", "Công nghệ", "Đã dùng ở"],
  },
  experience: {
    index: "04",
    label: "Kinh nghiệm",
    heading: "Một năm, ba bản *nâng cấp.*",
    count: (n: number) => `${n} vị trí · 2026`,
    project: "Dự án",
  },
  education: {
    index: "05",
    label: "Học vấn & giải thưởng",
    heading: "Hai năm liền đạt giải *NCKH* cấp Học viện.",
    awards: "Chứng chỉ và giải thưởng",
    courses: "Khóa học khác",
  },
  notes: {
    index: "06",
    label: "Ghi chép",
    heading: "Học đến đâu, *viết lại* đến đó.",
    docs: "Tài liệu tự học",
    docsPath: "~/tai-lieu",
    channels: "Nội dung số",
    hobbies: "Ngoài giờ",
  },
  contact: {
    index: "07",
    label: "Liên hệ",
    heading: "Cần người đi trọn chuỗi, từ *bo mạch* đến *người dùng?*",
    meta: "Kênh đã mở",
    emailPending: "Email đang được cập nhật",
    copy: "Sao chép",
    copied: "Đã chép",
  },
};

export const footer = {
  credit: `© ${year} ${profile.displayName}`,
  made: "Thiết kế & hàn mạch tại Việt Nam",
  status: "Mọi hệ thống ổn định",
  updated: `Cập nhật ${meta.updated}`,
};

/** The terminal in the contact section. Its answers are built from portfolio.json. */
export const terminal = {
  user: "guest",
  host: "nox",
  greeting: ["NOX-SHELL 4.0 — kênh bảo mật đã mở.", "Gõ `help` để xem các lệnh."],
  label: "Lệnh terminal",
  output: "Kết quả terminal",
  commands: [
    ["help", "liệt kê các lệnh"],
    ["whoami", "ai ở đầu dây bên kia"],
    ["about", "giới thiệu ngắn"],
    ["projects", "các dự án đã làm"],
    ["skills", "sáu tầng kỹ năng"],
    ["exp", "kinh nghiệm làm việc"],
    ["awards", "giải thưởng"],
    ["ls", "tài liệu tự học"],
    ["contact", "cách liên hệ"],
    ["clear", "xóa màn hình"],
  ] as [string, string][],
  quick: ["help", "whoami", "projects", "contact"],
  available: "Các lệnh:",
  notFound: (cmd: string) => `không tìm thấy lệnh: ${cmd}. Gõ 'help'.`,
  copied: "✓ Đã sao chép vào clipboard.",
  noEmail: "Email đang được cập nhật — tạm thời hãy xem LinkedIn/GitHub khi có.",
  noLink: (name: string) => `${name}: chưa có liên kết.`,
  unknownLink: (name: string, list: string) => `open: không có liên kết '${name}'. Thử: ${list}.`,
  opening: (name: string) => `Đang mở ${name}…`,
  denied: "Từ chối truy cập. Thử hay đấy, người lạ.",
  noFile: (name: string) => `cat: ${name || "?"}: không có tệp này`,
  cd: "Không cần — mọi thứ nằm trên một trang. Cứ cuộn xuống.",
  sudo: ["[sudo] mật khẩu cho guest: ********", "Đã cấp quyền. Bước tiếp theo: gõ `contact`."],
  exit: "Không có lối ra. Chỉ có cuộn trang.",
  rm: "rm: từ chối — thân máy này đang chịu lực.",
  hello: "Xin chào! Gõ `help` để xem quanh đây.",
};
