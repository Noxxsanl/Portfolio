/**
 * The interface's own words: section titles, their blue sub-lines and the buttons. Facts about the
 * person live in portfolio.json; this file only dresses them.
 */
import { portfolio } from "./index";

const { profile, meta, education } = portfolio;
const year = meta.updated.slice(-4);

/** Top-bar links, in page order. */
export const nav = [
  { id: "top", label: "Trang chủ" },
  { id: "work", label: "Dự án" },
  { id: "about", label: "Giới thiệu" },
  { id: "experience", label: "Kinh nghiệm" },
  { id: "expertise", label: "Kỹ năng" },
  { id: "education", label: "Học vấn" },
  { id: "notes", label: "Ghi chép" },
  { id: "contact", label: "Liên hệ" },
];
/** Every section in page order; one without its own link lights up the nearest link before it. */
export const sectionOrder = ["top", "work", "about", "experience", "expertise", "education", "awards", "notes", "contact"];

export const chrome = {
  menu: "Menu",
  close: "Đóng",
  backToTop: "Lên đầu trang",
  skipLink: "Bỏ qua, tới nội dung chính",
  navLabel: "Mục lục",
  /** Said of a profile whose link isn't in portfolio.json yet. */
  pending: "đang cập nhật",
};

export const hero = {
  actions: { work: "Xem dự án", cv: "Tải CV", contact: "Liên hệ" },
  links: "Mạng xã hội",
};

export const sections = {
  work: {
    title: "Dự án nổi bật",
    sub: "Từ silicon đến người dùng",
    count: (n: number) => `${n} dự án`,
    filter: "Lọc theo hướng",
    all: "Tất cả",
    focusSkills: "Kỹ năng nhấn mạnh",
    /** The label on a card's cover, by the project's `kind`. */
    kinds: {
      thesis: "Đồ án",
      work: "Doanh nghiệp",
      program: "Chương trình",
      research: "Nghiên cứu",
      course: "Môn học",
      hardware: "Phần cứng",
      personal: "Cá nhân",
    } as Record<string, string>,
    open: "Xem chi tiết",
    close: "Đóng",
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
    path: "Luồng hoạt động",
    inProgress: "Đang phát triển",
    inProgressNote: "Đang làm dở hoặc mới ở mức nghiên cứu",
  },
  about: {
    title: "Giới thiệu",
    sub: "Thế mạnh của mình là nối các tầng với nhau",
    links: { work: "Xem các dự án", contact: "Liên hệ với mình" },
    highlights: "Điểm nổi bật",
    strengths: "Bốn thế mạnh",
    evidence: "Bằng chứng",
  },
  experience: {
    title: "Kinh nghiệm",
    sub: "Một năm, ba chặng đường",
    project: "Dự án",
    stack: "Công nghệ",
  },
  expertise: {
    title: "Kỹ năng",
    sub: "Mỗi kỹ năng đều có dự án làm bằng chứng",
    core: "Công nghệ chính",
    usedIn: "Đã dùng ở",
    learning: "Đang học",
    languages: "Ngoại ngữ",
    soft: "Kỹ năng mềm",
    table: "Bảng kỹ năng đầy đủ",
    tableCols: ["Nhóm", "Công nghệ", "Đã dùng ở"],
  },
  education: {
    title: "Học vấn",
    sub: education.map((e) => e.degree).join(" · "),
    points: "Điểm nổi bật",
  },
  awards: {
    title: "Chứng chỉ & giải thưởng",
    sub: "Hai năm liền đạt giải NCKH cấp Học viện",
    award: "Giải thưởng",
    certificate: "Chứng chỉ",
    course: "Khóa học",
  },
  notes: {
    title: "Ghi chép",
    sub: "Học đến đâu, viết lại đến đó",
    docs: "Tài liệu tự học",
    channels: "Nội dung số",
    hobbies: "Ngoài giờ",
    open: (name: string) => `Mở ${name}`,
  },
  contact: {
    title: "Liên hệ",
    sub: "Cần người đi trọn chuỗi, từ bo mạch đến người dùng?",
    emailPending: "Email đang được cập nhật",
    socials: "Tìm mình trên",
    copy: "Sao chép",
    copied: "Đã chép",
    roles: "Bạn đang tìm vị trí nào?",
    rolesNote: "Chọn một hướng, các dự án hợp nhất sẽ được xếp lên đầu.",
  },
};

export const footer = {
  credit: `© ${year} ${profile.displayName}`,
  made: "Thiết kế & phát triển tại Việt Nam",
  updated: `Cập nhật ${meta.updated}`,
};
