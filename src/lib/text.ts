/** "Đang thực hiện" → "dang-thuc-hien": ASCII ids for CSS hooks and terminal commands. */
export function slug(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Two-digit index: 1 → "01". */
export const pad = (n: number) => String(n).padStart(2, "0");
