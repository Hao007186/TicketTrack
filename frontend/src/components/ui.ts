// 共用的 Tailwind class，讓按鈕、輸入框在各頁看起來一致
// 顏色 token 定義在 index.css 的 @theme

// 深色底（導覽列、頁首帶狀區、首頁主視覺）上的 focus 外框
export const focusDark =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

// 淺色底上的 focus 外框（index.css 已設為全域預設，需要明確指定時再用）
export const focusLight =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hit";

const buttonBase =
  "inline-flex items-center justify-center rounded-full px-6 py-2.5 text-sm font-medium tracking-[0.12em] disabled:cursor-not-allowed";

export const buttonPrimary = `${buttonBase} bg-gold text-night hover:bg-gold-soft disabled:bg-rule disabled:text-muted`;

export const buttonSecondary = `${buttonBase} border border-night text-night hover:bg-night hover:text-on-night disabled:border-rule disabled:text-muted disabled:hover:bg-transparent`;

export const buttonOnDark = `${buttonBase} border border-gold text-gold-soft hover:bg-gold hover:text-night disabled:border-on-night-muted disabled:text-on-night-muted disabled:hover:bg-transparent ${focusDark}`;

export const buttonDanger = `${buttonBase} border border-danger text-danger hover:bg-danger hover:text-surface disabled:border-rule disabled:text-muted disabled:hover:bg-transparent`;

export const input =
  "block w-full rounded-sm border border-edge bg-surface px-3 py-2.5 text-sm text-night placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-hit";

export const label = "mb-1.5 block text-sm font-medium tracking-[0.06em] text-night";

export const card = "rounded-[2px] border border-rule bg-surface p-6";

// 內側 8px 細框：只用在追蹤卡、詳情頁航線摘要、未登入頁表單
export const cardFramed = `${card} relative before:pointer-events-none before:absolute before:inset-2 before:border before:border-rule before:content-['']`;

const noteBox = "border-l-2 bg-surface px-4 py-2.5 text-sm text-night";

export const errorBox = `${noteBox} border-danger`;

export const successBox = `${noteBox} border-ok`;

/** 深色頁首帶狀區（PageHeader）裡的分頁樣式。 */
export function tabClassOnDark(active: boolean): string {
  return `border-b px-1 pb-2.5 text-sm tracking-[0.1em] ${focusDark} ${
    active
      ? "border-gold text-on-night"
      : "border-transparent text-on-night-muted hover:text-on-night"
  }`;
}

// 深色底上的危險按鈕（danger 色在深色底上對比不足，改用亮色字，hover 才填 danger）
export const buttonDangerOnDark = `${buttonBase} border border-on-night-muted text-on-night hover:border-danger hover:bg-danger disabled:text-on-night-muted disabled:hover:border-on-night-muted disabled:hover:bg-transparent ${focusDark}`;
