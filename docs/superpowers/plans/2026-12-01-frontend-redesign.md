# 前端視覺改版 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把 FareWatch 前端全站換成方向 C（深暖炭＋香檳金＋宋體＋全幅照片）的外觀，功能不變。

**Architecture:** 設計規格寫成 Tailwind v4 `@theme` 變數（`frontend/src/index.css`），共用樣式字串集中在 `components/ui.ts`，新增 `PageHeader`／`PageBody`（登入後頁面的深色頁首帶狀區）和 `FareCard`（追蹤卡，列表與首頁共用）兩個元件，再逐頁替換寫死的 Tailwind 預設色。

**Tech Stack:** React 19、Tailwind CSS v4（`@tailwindcss/vite`）、Recharts 3、Vitest + Testing Library + MSW

**Spec:** `docs/superpowers/specs/2026-12-01-frontend-redesign-design.md`（每個 task 開始前先讀這份，配色、字型、形狀的值以它為準）

## Global Constraints

- 只換外觀：不改 API 呼叫、路由、表單驗證、按鈕行為。畫面上的文字原則上不變；要改的話，要在同一個 task 裡同步修改測試
- 顏色只能用 spec 定義的 token：`night` `night-2` `pearl` `surface` `muted` `rule` `edge` `gold` `gold-soft` `hit` `ok` `danger`，再加上深色底的亮／暗文字兩個 token（本計畫命名為 `on-night` `#F1EADF`、`on-night-muted` `#A79D90`）。完成後 `frontend/src` 不能出現 `slate-`、`blue-`、`red-`、`green-`、`amber-`、`gray-`
- `gold` 不能當淺底上的文字顏色；淺底上的強調文字用 `hit`
- 字型：中文標題用 `font-display`（Chiron Sung HK 500/700，字距 0.1–0.14em），內文用 `font-sans`（Noto Sans TC 300/400/500），航點代碼和價格用 `font-latin`（Cormorant Garamond 500/600，價格加 `tabular-nums lining-nums`）
- 不加全大寫標籤、不在標題上方加小字標籤、不加進場動畫或 hover 漸變、不用陰影、不用裝飾漸層（首頁照片的遮罩除外）
- 按鈕一律膠囊形（`rounded-full`）；卡片圓角 ≤ 2px
- focus：所有可操作元素都用 2px 外框，淺底上用 `hit`，深色底上用 `gold`
- 每個 task 結束前都要通過：`cd frontend && npm run lint && npm run typecheck && npm test`（如果 Windows 擋 node，就改在 Docker 容器裡跑，做法見 MEMORY 的環境說明）
- Commit 用 Conventional Commits，訊息寫繁體中文

## Review Focus

- 手機寬度 375px 時，長機場名（例如「東京羽田」配上來回日期）、長 email 顯示名稱放在深色導覽列上，不能撐破版面或出現水平捲軸
- 還沒有價格的追蹤（`latest_price` 是 null）：`FareCard` 要顯示「尚無價格」，不能顯示「已低於目標價」，版面也不能塌（Task 4 有測試）
- 鍵盤操作：深色導覽列上的使用者選單、通知鈴鐺，以及頁首帶狀區的分頁，focus 外框都要看得見（`gold` 在深色底上）。Task 9 用 Tab 實際走一遍
- 價格圖只有 1 個點，或沒有典型價格區間時，圖表配色和提示框仍然正常（Task 5 截圖確認）
- 首頁照片載入失敗或很慢時，主視覺先顯示 `night` 底色，標語和按鈕一樣看得清楚（Task 8 用 DevTools 擋掉圖片檢查）

---

### Task 1: 設計 token、字型、共用樣式、favicon

**Files:**
- Modify: `frontend/src/index.css`
- Modify: `frontend/index.html`（Google Fonts 連結）
- Modify: `frontend/src/components/ui.ts`
- Modify: `frontend/public/favicon.svg`

**Interfaces:**
- Produces（Tailwind class）：`bg-night` `bg-night-2` `bg-pearl` `bg-surface` `text-muted` `border-rule` `border-edge` `bg-gold` `text-gold` `text-gold-soft` `text-hit` `bg-ok` `text-danger` `text-on-night` `text-on-night-muted`、`font-display` `font-sans` `font-latin`
- Produces（`ui.ts`，皆為 `string`）：`buttonPrimary`、`buttonSecondary`（淺底用）、`buttonOnDark`（深色底上的次要按鈕：透明底、`gold` 框、`gold-soft` 字）、`buttonDanger`、`input`、`label`、`card`（`surface` 底＋1px `rule` 框）、`cardFramed`（`card`＋內側 8px 的 1px `rule` 細框，用 `relative` 加 `before:` 偽元素，`before:pointer-events-none`）、`errorBox`、`successBox`（`surface` 底＋左側 2px 色條，色條分別用 `danger`／`ok`，文字 `night`）、`focusLight`、`focusDark`（2px 外框，分別用 `hit`／`gold`，加 `outline-offset-2`）

- [ ] **Step 1: 在 `index.css` 的 `@theme` 加入所有顏色和字型 token**

顏色照 spec 的表格，再加上 `--color-on-night: #F1EADF`、`--color-on-night-muted: #A79D90`。字型：`--font-display: "Chiron Sung HK", serif`、`--font-latin: "Cormorant Garamond", serif`，`--font-sans` 維持 Noto Sans TC。`body` 改成 `bg-pearl text-night antialiased`，並加上全域規則 `:focus-visible { outline: 2px solid var(--color-hit); outline-offset: 2px; }`，深色區再用 `focusDark` 覆寫。

- [ ] **Step 2: 更新 `index.html` 的 Google Fonts 連結**

一個 `css2` 請求載入 `Chiron+Sung+HK:wght@500;700`、`Noto+Sans+TC:wght@300;400;500;700`、`Cormorant+Garamond:wght@500;600`，參數用 `display=swap`。SEO meta 不動。

- [ ] **Step 3: 改寫 `ui.ts`**

照 Interfaces 的清單改寫。既有的 export 名稱都要保留，因為各頁已經在用；新增 `buttonOnDark`、`cardFramed`、`focusLight`、`focusDark`。

- [ ] **Step 4: 換掉 favicon**

`favicon.svg` 改成 viewBox `0 0 32 32`：`night` 底的方形（圓角 ≤ 4），中間放一條 `gold` 弧線，兩端各一個空心小圓（stroke 1.5–2），和追蹤卡上的航線記號一致。

- [ ] **Step 5: 跑檢查**

Run: `cd frontend && npm run lint && npm run typecheck && npm test`
Expected: 全部通過（這一步只改樣式字串，測試不受影響）

- [ ] **Step 6: Commit**

```bash
git add frontend/src/index.css frontend/index.html frontend/src/components/ui.ts frontend/public/favicon.svg
git commit -m "feat: 加入改版的設計 token、字型與共用樣式"
```

---

### Task 2: 登入後的外框（導覽列、頁首帶狀區）與共用小元件

**Files:**
- Create: `frontend/src/components/PageHeader.tsx`
- Modify: `frontend/src/components/Layout.tsx`、`NavBar.tsx`、`NotificationBell.tsx`、`StatusBadge.tsx`、`Toast.tsx`、`ConfirmDialog.tsx`、`PageMessage.tsx`、`QueryError.tsx`、`WriteButton.tsx`
- Test: `frontend/src/components/StatusBadge.test.tsx`（新增）

**Interfaces:**
- Consumes: Task 1 的 token 和 `ui.ts`
- Produces:
  - `PageHeader({ title, subtitle, actions, children }: { title: React.ReactNode; subtitle?: React.ReactNode; actions?: React.ReactNode; children?: React.ReactNode }): JSX.Element`：全寬 `night` 帶狀區，內層 `mx-auto max-w-[1100px] px-4`。`title` 用 `<h1>` 搭配 `font-display`；`actions` 靠右；`children` 放在下方（分頁用）
  - `PageBody({ children, width = "default" }: { children: React.ReactNode; width?: "default" | "narrow" }): JSX.Element`：`mx-auto px-4 py-8`，`default` 寬 1100px，`narrow` 寬 768px（取代原本的 `max-w-3xl`）
  - `tabClassOnDark(active: boolean): string`（從 `PageHeader.tsx` export）：深色帶狀區裡的分頁樣式，選中時加 1px `gold` 底線，文字 `on-night`，沒選中時用 `on-night-muted`
  - `Layout` 的 `<main>` 不再限制寬度和 padding，改由各頁用 `PageHeader`＋`PageBody` 排版

- [ ] **Step 1: 寫 StatusBadge 的測試**

```tsx
it.each([
  ["active", "查價中"], ["queued", "排隊中"], ["paused", "已暫停"], ["expired", "已過期"],
] as const)("%s 狀態顯示文字「%s」", (status, text) => {
  render(<StatusBadge status={status} />);
  expect(screen.getByText(text)).toBeInTheDocument();
});
```

（文字來自 `lib/format.ts` 的 `STATUS_LABELS`，不要改）

- [ ] **Step 2: 跑測試，確認目前也會通過**

Run: `cd frontend && npx vitest run src/components/StatusBadge.test.tsx`
Expected: PASS。這是改寫前的保護網，確保改版後狀態文字還在

- [ ] **Step 3: 改寫 StatusBadge**

改成小圓點加文字：查價中（active）用 `bg-ok`，排隊中用 `bg-gold`，已暫停用 `bg-muted`，已過期用空心圓點（`border border-muted`）。文字一律 `text-night text-xs`，字距 0.1em。

- [ ] **Step 4: 建立 `PageHeader.tsx`，並改寫 Layout 和 NavBar**

- NavBar：`night` 底，左邊是字標「Fare」加 `gold` 的「Watch」（`font-latin`，600，字距 0.08em），連結用 `on-night-muted`，目前所在頁用 `on-night`；下拉選單和手機選單用 `night-2` 底；所有可操作元素加 `focusDark`
- DemoBanner：`night-2` 底配 `gold-soft` 字
- NotificationBell：未讀數徽章改成 `gold` 底配 `night` 字

- [ ] **Step 5: 改寫 Toast、ConfirmDialog、PageMessage、QueryError、WriteButton**

- Toast：`night` 底、`on-night` 字、左側 2px `gold` 色條，不用陰影
- ConfirmDialog：遮罩改成 `bg-night/50`；對話框用 `card`，標題用 `font-display`
- PageMessage：連結用 `text-hit` 加底線

- [ ] **Step 6: 跑檢查**

Run: `cd frontend && npm run lint && npm run typecheck && npm test`
Expected: 全部通過

- [ ] **Step 7: Commit**

```bash
git add frontend/src/components
git commit -m "feat: 改版導覽列、頁首帶狀區與共用元件"
```

---

### Task 3: 未登入頁（登入、註冊、忘記密碼、重設密碼、404）

**Files:**
- Modify: `frontend/src/pages/LoginPage.tsx`（`AuthCard`）、`RegisterPage.tsx`、`ForgotPasswordPage.tsx`、`ResetPasswordPage.tsx`、`NotFoundPage.tsx`

**Interfaces:**
- Consumes: `cardFramed`、`buttonPrimary`、`input`、`label`、`errorBox`、`successBox`
- Produces: `AuthCard` 的 props 不變（`{ title: string; children: React.ReactNode }`）

- [ ] **Step 1: 改寫 `AuthCard`**

`pearl` 底、置中單欄，最大寬度 `max-w-sm`。上方是和 NavBar 相同的字標，但用 `text-night`，「Watch」用 `text-hit`，連到 `/`。卡片用 `cardFramed`，內距 `p-8`。標題 `<h1>` 用 `font-display text-xl`，字距 0.12em，下方放一條 56px 寬、1px 高的 `gold` 短線。

- [ ] **Step 2: 把四個頁面和 NotFoundPage 裡寫死的顏色換成 token**

連結用 `text-hit`；NotFoundPage 套 `AuthCard` 相同的置中排版，標題用 `font-display`。

- [ ] **Step 3: 跑檢查**

Run: `cd frontend && npm run lint && npm run typecheck && npm test`
Expected: 全部通過（LoginPage、ForgotPasswordPage、ResetPasswordPage 的測試都靠文字找元素，不受影響）

- [ ] **Step 4: Commit**

```bash
git add frontend/src/pages/LoginPage.tsx frontend/src/pages/RegisterPage.tsx frontend/src/pages/ForgotPasswordPage.tsx frontend/src/pages/ResetPasswordPage.tsx frontend/src/pages/NotFoundPage.tsx
git commit -m "feat: 改版登入、註冊、密碼與 404 頁面"
```

---

### Task 4: 追蹤卡元件與追蹤列表頁

**Files:**
- Create: `frontend/src/components/FareCard.tsx`
- Test: `frontend/src/components/FareCard.test.tsx`
- Modify: `frontend/src/lib/airports.ts`（新增 `airportName`）
- Test: `frontend/src/lib/airports.test.ts`（沒有就新增）
- Modify: `frontend/src/pages/WatchListPage.tsx`

**Interfaces:**
- Consumes: `cardFramed`、`StatusBadge`、`PageHeader`、`PageBody`、`tabClassOnDark`、`formatPrice`
- Produces:
  - `airportName(code: string, airports: Airport[] | undefined): string | null`：回傳 `name_zh`，查不到時回傳 `null`
  - `FareCard(props: FareCardProps): JSX.Element`，
    ```ts
    type FareCardProps = {
      label: string;                        // 螢幕閱讀器用的航線全名，例如 routeLabel() 的結果
      tripType: "來回" | "單程";
      status?: React.ReactNode;             // 通常是 <StatusBadge/>
      origin: { code: string; name: string | null };
      destination: { code: string; name: string | null };
      meta: { term: string; value: string }[];  // 例如 去程／回程／目標價
      priceLabel: string;                   // 「目前最低價」或「今天最低價」
      price: number | null;
      targetPrice: number;
    };
    ```
    外層是 `<article>`，裡面有一個 `<h2 className="sr-only">{label}</h2>`。看得到的航點代碼區塊加 `aria-hidden`。`price === null` 時顯示「尚無價格」；`price <= targetPrice` 時，價格改用 `text-hit`，並在下方顯示「已低於目標價」。價格文字直接用 `formatPrice(price)` 的完整字串，例如「NT$ 9,000」，放在同一個元素裡。FareCard 本身不包 Link，由呼叫端決定要不要包

- [ ] **Step 1: 寫 `airportName` 的測試**

```ts
it("回傳中文機場名", () => {
  expect(airportName("TPE", [{ iata: "TPE", name_zh: "台北桃園", /* 其他必要欄位照 Airport 型別補齊 */ }])).toBe("台北桃園");
});
it("查不到回傳 null", () => {
  expect(airportName("XXX", [])).toBeNull();
  expect(airportName("TPE", undefined)).toBeNull();
});
```

- [ ] **Step 2: 寫 FareCard 的測試**

```tsx
const base = { label: "台北桃園 TPE → 東京成田 NRT", tripType: "來回" as const,
  origin: { code: "TPE", name: "台北桃園" }, destination: { code: "NRT", name: "東京成田" },
  meta: [{ term: "目標價", value: "NT$ 9,500" }], priceLabel: "目前最低價", targetPrice: 9500 };

it("低於目標價時顯示價格和已低於目標價", () => {
  render(<FareCard {...base} price={9000} />);
  expect(screen.getByText("NT$ 9,000")).toBeInTheDocument();
  expect(screen.getByText("已低於目標價")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: base.label })).toBeInTheDocument();
});
it("沒有價格時顯示尚無價格，不顯示已低於目標價", () => {
  render(<FareCard {...base} price={null} />);
  expect(screen.getByText("尚無價格")).toBeInTheDocument();
  expect(screen.queryByText("已低於目標價")).not.toBeInTheDocument();
});
it("高於目標價時不顯示已低於目標價", () => {
  render(<FareCard {...base} price={9600} />);
  expect(screen.queryByText("已低於目標價")).not.toBeInTheDocument();
});
```

- [ ] **Step 3: 跑測試，確認會失敗**

Run: `cd frontend && npx vitest run src/components/FareCard.test.tsx src/lib/airports.test.ts`
Expected: FAIL，因為 `FareCard` 和 `airportName` 還不存在

- [ ] **Step 4: 實作 `airportName` 和 `FareCard`**

版面照 spec「追蹤卡」一節和草圖：上排是 `tripType` 和 `status`；中間是 `font-latin` 的大號代碼（桌面 46px、手機 36px），代碼下方是機場名；兩個代碼之間放 1px `gold` 線，兩端各一個 7px 空心圓。下排上方加 1px `rule` 分隔線，左邊是 `<dl>` 的 meta，右邊是 `priceLabel` 和價格（`font-latin` 600，38px）。

- [ ] **Step 5: 跑測試，確認會通過**

Run: `cd frontend && npx vitest run src/components/FareCard.test.tsx src/lib/airports.test.ts`
Expected: PASS

- [ ] **Step 6: 改寫 WatchListPage**

`WatchCard` 改成用 `<Link>` 包住 `<FareCard>`，`label` 用 `routeLabel(watch, airports)`，`meta` 放去程、回程（只有來回才放；單程用「出發」）和目標價。日期格式為「3 月 14 日」，寫成本檔內的小函式。頁首改用 `PageHeader`：標題「我的追蹤」，副標「已用 n／3 個名額」，`actions` 放「名額已滿」提示和「新增追蹤」按鈕，`children` 放分頁並用 `tabClassOnDark`。列表放在 `PageBody` 裡，排成單欄；桌面版改不改成雙欄，看截圖效果決定。Link 加 `focusLight`。

- [ ] **Step 7: 跑檢查**

Run: `cd frontend && npm run lint && npm run typecheck && npm test`
Expected: 全部通過，`WatchListPage.test.tsx` 不用改（它找的是 `article` 角色、「NT$ 9,000」、「已低於目標價」，以及 sr-only 標題裡的「台北桃園 TPE → 東京成田 NRT」）

- [ ] **Step 8: Commit**

```bash
git add frontend/src/components/FareCard.tsx frontend/src/components/FareCard.test.tsx frontend/src/lib/airports.ts frontend/src/lib/airports.test.ts frontend/src/pages/WatchListPage.tsx
git commit -m "feat: 追蹤列表改用票卡式追蹤卡"
```

---

### Task 5: 追蹤詳情頁與價格圖

**Files:**
- Modify: `frontend/src/pages/WatchDetailPage.tsx`、`frontend/src/components/PriceChart.tsx`

**Interfaces:**
- Consumes: `PageHeader`、`PageBody`、`cardFramed`、`card`、`buttonOnDark`、`buttonDanger`、`StatusBadge`
- Produces: `PriceChart` 的 props 不變

- [ ] **Step 1: 改寫 PriceChart 的配色**

照 spec「價格圖」一節。Recharts 吃的是色碼，所以在 `PriceChart.tsx` 頂端定義 `const C = { night: "#2B2724", hit: "#7A5A26", gold: "#B59A6D", rule: "#D8D3CB", muted: "#6B635B" }`，並加上註解，提醒要和 `index.css` 的 token 保持一致。座標軸的刻度文字用 `muted`。提示框用 `card`，價格用 `font-latin`。沒有資料時的空白區塊用 `surface` 底和 `muted` 字。

- [ ] **Step 2: 改寫 WatchDetailPage**

頁首用 `PageHeader`：`title` 用 `routeLabel`（`<h1>` 的文字不變），旁邊放 `StatusBadge`；`subtitle` 放日期、艙等、人數，用頓號或空格分隔，不要用「・」；編輯、暫停、刪除按鈕放在 `actions`，編輯和暫停用 `buttonOnDark`，刪除用深色底版本的危險按鈕（`danger` 框改成 `gold-soft` 字，或維持 `buttonDanger`，看對比度決定，至少要 4.5:1）。統計卡用 `card`；價格數字用 `font-latin`；低於目標價時改用 `text-hit`。

- [ ] **Step 3: 跑檢查**

Run: `cd frontend && npm run lint && npm run typecheck && npm test`
Expected: 全部通過。`PriceChart.test.tsx`、`WatchDetailPage.test.tsx` 不用改

- [ ] **Step 4: Commit**

```bash
git add frontend/src/pages/WatchDetailPage.tsx frontend/src/components/PriceChart.tsx
git commit -m "feat: 改版追蹤詳情頁與價格圖配色"
```

---

### Task 6: 表單、通知、設定、後台

**Files:**
- Modify: `frontend/src/pages/WatchFormPage.tsx`、`NotificationsPage.tsx`、`SettingsPage.tsx`、`AdminPage.tsx`、`frontend/src/components/NotificationItem.tsx`

**Interfaces:**
- Consumes: `PageHeader`、`PageBody`（`width="narrow"` 用在表單、通知、設定）、`card`、`input`、`label`、`errorBox`、`successBox`、`buttonPrimary`、`buttonSecondary`、`buttonDanger`

- [ ] **Step 1: WatchFormPage**

標題移到 `PageHeader`，`<h1>` 文字不變。表單放在 `card` 裡，欄位分組之間用 1px `rule` 分隔線。「查目前價格」的結果和典型價格提示改用 `surface` 底配左側 `gold` 色條。

- [ ] **Step 2: NotificationsPage 與 NotificationItem**

頁首用 `PageHeader`。通知列用 `card`。未讀項目的左側加 2px `gold` 色條，取代原本的藍色背景；已讀項目的文字改用 `muted`。

- [ ] **Step 3: SettingsPage**

頁首用 `PageHeader`。每個設定區塊用 `card`，區塊標題用 `font-display`。

- [ ] **Step 4: AdminPage**

頁首用 `PageHeader`，標題「後台」。用量數字用 `font-latin`。表格放在 `surface` 底上：表頭用 `muted` 小字加 1px `rule` 底線，資料列之間也用 1px `rule` 分隔，不要用斑馬紋。停用中的帳號用 `muted` 文字標示。

- [ ] **Step 5: 跑檢查**

Run: `cd frontend && npm run lint && npm run typecheck && npm test`
Expected: 全部通過

- [ ] **Step 6: 確認已經沒有 Tailwind 預設色**

Run: `cd frontend && grep -rnE "(slate|blue|red|green|amber|gray)-[0-9]" src --include=*.tsx --include=*.ts | grep -v "src/api/schema.d.ts"`
Expected: 沒有任何輸出，只剩首頁的話留到 Task 7 處理

- [ ] **Step 7: Commit**

```bash
git add frontend/src/pages frontend/src/components/NotificationItem.tsx
git commit -m "feat: 改版表單、通知、設定與後台頁面"
```

---

### Task 7: 首頁（照片先用底色代替）

**Files:**
- Modify: `frontend/src/pages/HomePage.tsx`

**Interfaces:**
- Consumes: `FareCard`、`buttonPrimary`、`buttonOnDark`、`focusDark`
- Produces: 主視覺區塊的元素帶有 `data-hero`，背景先用 `bg-night`。Task 8 會在這個區塊加入 `<picture>`

- [ ] **Step 1: 改寫 HomePage**

照 spec「首頁」的線框圖和草圖 `direction-c.html`：
- 主視覺全寬，高度 `min-h-[600px]`（手機 `min-h-[520px]`），內容置中。字標和「登入」「註冊」疊在主視覺上方
- `<h1>`「在對的價格，啟程」，換行放在逗號後；用 `font-display` 500，字距 0.12em，桌面 48px、手機 32px
- 56px 的 `gold` 短線
- 說明文字：「設定航線、日期和你願意付的價格。」換行接「每天早上 8 點查一次，跌到目標以下就寄信給你。」
- 「以示範帳號瀏覽」用 `buttonPrimary`，原本的 `startDemo` 邏輯不變；「註冊帳號」用 `buttonOnDark` 的 Link，連到 `/register`
- 保留 `<p>價格每天早上 8 點更新</p>`（測試會找這段文字），放在按鈕下方的小字區，和「不用註冊，直接看有價格資料的追蹤和通知」放在一起
- 示範區：左邊是「每一段旅程，都替你盯著價格」加一段說明，右邊是靜態的 `<FareCard>`，資料為 TPE 台北桃園 → NRT 東京成田、來回、3 月 14 日～3 月 19 日、目標價 9000、價格 8420、`priceLabel`「今天最低價」、`status` 用 `<StatusBadge status="active"/>`
- 三項功能：每一項上方加 1px `gold` 線，不用卡片。標題用 `font-display`，文案照草圖

- [ ] **Step 2: 跑檢查**

Run: `cd frontend && npm run lint && npm run typecheck && npm test`
Expected: 全部通過（`HomePage.test.tsx` 找的是「價格每天早上 8 點更新」）

- [ ] **Step 3: 再跑一次 Task 6 Step 6 的 grep**

Expected: 沒有任何輸出

- [ ] **Step 4: Commit**

```bash
git add frontend/src/pages/HomePage.tsx
git commit -m "feat: 改版首頁主視覺與介紹區"
```

---

### Task 8: 首頁照片（需要使用者選）

**Files:**
- Create: `frontend/public/images/hero-2000.webp`、`frontend/public/images/hero-900.webp`、`frontend/public/images/CREDITS.md`
- Modify: `frontend/src/pages/HomePage.tsx`、`frontend/index.html`（選擇性：`og:image`）

- [ ] **Step 1: 找 2～3 張候選照片，停下來讓使用者選**

在 Unsplash 或 Pexels 找主題符合 spec 的照片：黃昏或夜間雲層上的機翼、機窗外的天空，畫面中沒有任何航空公司的標誌或塗裝。把每張的預覽網址、作者、授權頁連結列給使用者，**等使用者選好再繼續**。

- [ ] **Step 2: 下載並轉成 WebP**

把下載的原檔放到 scratchpad 的獨立資料夾（不進 repo）。轉檔可以用 Docker 容器裡的 `cwebp` 或 ImageMagick：桌面版寬 2000px，目標 ≤ 300KB；手機版寬 900px。輸出到 `frontend/public/images/`。

- [ ] **Step 3: 寫 `CREDITS.md`**

記錄照片名稱、作者、來源網址、授權名稱、下載日期。

- [ ] **Step 4: 在主視覺加上照片**

在 `data-hero` 區塊的最底層放 `<picture>`：`<source media="(max-width: 760px)" srcset="/images/hero-900.webp">`，`<img src="/images/hero-2000.webp" alt="" className="absolute inset-0 h-full w-full object-cover">`。照片用 `alt=""`，因為它是裝飾，不需要讓螢幕閱讀器念出來。上面疊一層暗色遮罩：`linear-gradient(180deg, rgba(43,39,36,.55) 0%, rgba(43,39,36,.25) 45%, rgba(43,39,36,.85) 100%)`，數值可以依照片明暗微調，但標語和按鈕的對比要 ≥ 4.5:1。區塊本身維持 `bg-night`，照片沒載入時才會顯示。`<img>` 加 `fetchpriority="high"`，不要加 `loading="lazy"`。

- [ ] **Step 5（選擇性）：加上 `og:image`**

在 `index.html` 加 `<meta property="og:image" content="https://hao007186.com/images/hero-900.webp">`，並把 `twitter:card` 改成 `summary_large_image`。

- [ ] **Step 6: 跑檢查**

Run: `cd frontend && npm run lint && npm run typecheck && npm test && npm run build`
Expected: 全部通過。`dist/images/` 裡有兩張 WebP

- [ ] **Step 7: Commit**

```bash
git add frontend/public/images frontend/src/pages/HomePage.tsx frontend/index.html
git commit -m "feat: 首頁主視覺加上全幅照片"
```

---

### Task 9: 整體驗收

**Files:** 只有在發現問題時才修改對應的檔案

- [ ] **Step 1: 跑完整檢查**

Run: `cd frontend && npm run lint && npm run typecheck && npm test && npm run build`
Expected: 全部通過

- [ ] **Step 2: 在本機開起來截圖**

用 `npm run dev`，後端用本機環境或 MSW。在 1280px 和 375px 兩種寬度下，逐頁截圖：首頁、登入、註冊、忘記密碼、列表、詳情、新增表單、通知、設定、後台、404。逐一對照 Review Focus 的五點，並確認 375px 時沒有水平捲軸。

- [ ] **Step 3: 鍵盤走一遍**

在首頁、列表、詳情、表單用 Tab 走過所有可操作元素，每一個都要看得到 focus 外框。

- [ ] **Step 4: 修正問題並 commit**

```bash
git commit -am "fix: 改版驗收修正"
```

（沒有問題就跳過這一步）

- [ ] **Step 5: 把截圖交給使用者確認**

使用者看過、確認沒問題後，才開 PR。合併後會自動部署前端，再到正式站 `https://hao007186.com` 看一次。
