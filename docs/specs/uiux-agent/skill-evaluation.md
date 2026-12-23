# UI/UX 審查 skill 評估：taste-skill／impeccable／hallmark

- 評估日期：2026-12-22。
- 方式：靜態檢視。三個 repo 各自 clone 到暫存目錄，不執行、不安裝任何東西；由三個子 agent 分別檢視，`team-lead` 逐項抽查回報。
- 抽查範圍：提交 SHA 與日期、授權、追蹤檔案數、被點名的檔案是否存在，以及規則、設定與網路行為在原始碼或文件中的出處（附行號）。taste-skill 是完整 clone，提交歷史自行重算且與回報一致。impeccable 與 hallmark 是 depth-1 clone，提交總數與貢獻者比例無法重算（GitHub 匿名 API 也被限流），標「未驗證」。
- 抽查時發現並已更正的回報：impeccable 的 harness 副本數（回報 22，實際 19 個目錄）；taste-skill 的 `engines ≥18`（找不到該欄位，README 與 `SKILL.md:27` 寫 Node 22+）；hallmark 的「約 90 道 gate」「50 種材質」「card-in-card」「不可豁免」（原始碼找不到，改為可驗證的數字或移除）。
- 基準：`uiux` 的工作是「對照核准的設計來源，找出實作的差距並分級」，不是產生新設計；通用可用性與無障礙規則已有 `ui-ux-pro-max`。
- 結論：**三個都不建議整包匯入**。若要採用，最小方案是 impeccable 的審查用 reference（改寫並標註來源），見下。
- 決定（2026-12-22，使用者）：「先 pass」，暫不採用 impeccable 的審查 reference，三者都不匯入。建議等 `uiux` 在真實專案跑過幾次、看清楚缺什麼，再從下方「最小可行方案」重評，並先重新釘 SHA。

## 釘點

| repo | 完整 SHA | 日期 | 授權 |
| --- | --- | --- | --- |
| `Leonxlnx/taste-skill` | `bada7b70eb0c0f0d59ebfeac5c3022d54646b0eb` | 2026-12-17 | MIT |
| `pbakaus/impeccable` | `863e10a921be9122f24ed11539c09cc093e3e1b6` | 2026-12-22 | Apache-2.0（另有 `NOTICE.md`） |
| `Nutlope/hallmark` | `04977e15f3dfd6ee4b74c887dac3eb52665d6c92` | 2026-11-11 | MIT |

## 摘要

| | taste-skill | impeccable | hallmark |
| --- | --- | --- | --- |
| 規模 | 3,822 檔；`skills/taste-skill/assets` 約 104 MiB（回報） | 5,331 檔，約 110 MB（回報）；19 個 harness 目錄各有一份渲染後的副本，規範來源是 `skill/SKILL.src.md`；另有 Rust 引擎（`crates/`） | 860 檔；skill 本體約 7.2 MB（回報） |
| 本質 | 頁面生成器：從 brief「發」一組版型／字體／動態方向；附瀏覽器檢查工具 `look.mjs` | 設計 steering：1 個 skill、24 個指令（`README.md`）、`skill/reference/` 44 個項目、規則檢查引擎 | 頁面生成器：gate 表編號到 85（另有 F 系列檢查）、`sloplint-render.mjs`、`references/themes/` 102 個檔 |
| 對審查有用的部分 | `scripts/look.mjs`：1440／390／1024／768／320 五個視窗截圖與檢查（溢位、被遮住的控制項、320px 重排與放大字級）、`--task` 的點擊與鍵盤流程。標頭寫明「No taste score」，只報故障，不評品味 | `reference/critique.md`＋`critique-rubric.md`（啟發式評分、認知負荷評估、人物誌測試、P0–P3）、`audit.md`（「Don't fix issues; document them」）、`craft-floor.md` | `references/redesign.md`、`review-finish.md`、`gates.md`、`comp.md` 的「§ Reproduction discipline」 |
| 能對照 Figma／mock 嗎 | 否。36 個檔含 "figma"，抽看的前 12 個都在 `assets/` 下，內容是風格註解（例如「像 Figma 官網的色塊」）與圖示素材，不是輸入來源 | 否。`skill/` 內 0 命中 | 否。整個 repo 0 命中 |
| 與 `ui-ux-pro-max` 的衝突 | 禁用 preset 紫與霓虹、eyebrow（`SKILL.md:58-60`），並有 `mockup-glow` 發光檢查（`references/gate.md:55`）；`ui-ux-pro-max` 的 `styles.csv` 卻提供 Glassmorphism（5 筆）、Aurora（2）、Bento（4）、Cyberpunk（3） | 禁止漸層文字與把玻璃／模糊當裝飾（`craft-floor.md:33-34`）；`styles.csv` 把 Glassmorphism 列為可選風格 | 規則多為硬性 gate：tracked-caps 標籤、eyebrow、每 900px 視窗超過 80 字（`gates.md:9,81,103,129`）、aurora／mesh 光暈（gate 29，`gates.md:63`）；gate 20 要求頁面有 Hallmark 戳記（`gates.md:122`） |
| 可攜性 | `name`（`design-taste-frontend`）與目錄名（`taste-skill`）不同；frontmatter 的 Stop hook 依賴 `$CLAUDE_SKILL_DIR`，換 harness 多半不會執行（推論）；需 Node 22+ 與 Chrome／Edge／Chromium | OpenCode 只認規格內的 frontmatter 欄位（其 `docs/HARNESSES.md:68`，寫於 OpenCode 1.18.10）；渲染後的副本把 harness 目錄寫死（`.opencode/skills/impeccable/SKILL.md` 有 4 處 `.opencode/skills/impeccable/scripts`），搬進 `skills/` 會斷；原生引擎首次執行要從 `github.com/pbakaus/impeccable/releases/download` 下載（`cli/bin/cli.js:29`），repo 內無二進位 | 以 Claude 為主：`scripts/install-hook.mjs:15-16` 會改 `~/.claude/settings.json` 或專案的 `.claude/settings.json`；`capture.mjs` 需 puppeteer(-core) 與 Chrome；會在 cwd 寫 `.hallmark/`（`SKILL.md:56`） |
| 安全檢視（靜態） | 未發現惡意。網路僅限 `lib/net.mjs` 的 9 個白名單主機（已核對）；`look.mjs` 只接受本機 `.html` 或 loopback URL，頁面腳本仍可連網（標頭自述）；寫入專案 `.taste-skill/`；約 700 個 JS 未逐行審 | 未發現惡意。遙測：首次用到 catalog 時詢問一次，回答前不傳送（`README.md:246`），`DO_NOT_TRACK`／`IMPECCABLE_NO_TELEMETRY` 可關；每日更新檢查另行執行，`IMPECCABLE_NO_UPDATE_CHECK=1` 或 `IMPECCABLE_OFFLINE=1` 關閉；`impeccable login` 走 OAuth 2.1（`docs/RUNTIME-ENV.md:33`）；新設計會向 impeccable.style catalog 取資料；引擎下載以 SHA-256 驗證（`cli/bin/cli.js:95`）；引擎二進位不在 repo，無法審 | 未發現惡意。`scripts/imagegen.mjs` 會把圖片 prompt 與 `TOGETHER_API_KEY` 送到 `api.together.xyz`（選用：未設 key 就不呼叫；`:6,60-71`；`SKILL.md` 標明「Powered by Together AI」）；`capture.mjs` 以 puppeteer 開頁，會執行該頁的 JS（推論） |
| 維護 | 2,111 次提交（2026-02-19 → 2026-12-17，12 月 1,712 次）；1,952 次（92%）來自同一帳號；1,506 次（71%）帶 AI co-author trailer；12 個 tag（以上自行重算） | 回報約 6,061 次提交、近 90 天 3,989 次、單一作者約 75%（未驗證）；212 個 tag（`git ls-remote`）；HEAD 是 `impeccable-release[bot]` 的提交 | 回報 349 次提交（未驗證）；HEAD 2026-11-11；無 tag（`git ls-remote`）；`.github/SECURITY.md`：「沒有 release branch，`npx skills add nutlope/hallmark` 安裝最新的 `main`，只支援 `main`」 |
| 建議 | **部分採用**：只取 `look.mjs` 閉包，低優先 | **部分採用**：只取審查用 reference，改寫並標註來源 | **觀望**，不匯入 |

## 為什麼都不整包匯入

1. 基準線是「作者的品味」，不是「核准的設計」。`uiux` 規格要求不把原型每個元素當需求、不自行擴張範圍；這些 skill 的禁令會把核准設計裡的選擇判成缺陷。
2. 三者都以生成為主。對照設計來源做差距比對是 `uiux` 的核心，三者都沒有（Figma 或 mock 的命中數見上表）。
3. 對比、焦點、觸控目標、動態、響應式、表單等規則與 `ui-ux-pro-max` 高度重疊，風格主張還互相衝突。
4. 套件會隨 npm 發布 `skills/`。整包匯入會增加 MB 級內容，以及會連網或改使用者設定的 script。

## 最小可行方案（若你要採用）

- **impeccable（建議的唯一候選）**：把 `critique-rubric.md` 的評分維度與 `audit.md` 的報告結構改寫成 `uiux` 的選用「可用性鏡頭」。對應：P0／P1 → 必修，P2／P3 → 延後。只用在可用性與層級，不套用它的品味禁令。Apache-2.0 要求保留授權與 `NOTICE`、標示修改；釘 SHA；不匯入 script、引擎、hooks、`live`／`new-work` 指令，也不跑 `npx impeccable install`。
- **taste-skill**：只有在需要「可重現的瀏覽器證據」且沒有內建 `browser` 時才值得；取 `look.mjs` 及其閉包（`look.mjs` 自身 29 KB，直接匯入 `lib/{help,browser,deadline,files,look-page,look-reflow,look-report,look-task,serve}.mjs`；子 agent 回報整個閉包約 13 個檔、207 KB，下游依賴未逐一展開）、拿掉 Stop hook。它只接受本機 `.html` 或 loopback URL，無法檢查需要登入的 staging；需 Node 22+ 與 Chrome。優先度低。
- **hallmark**：不匯入。唯一新技巧是「Reproduction discipline」（並排同尺寸比對質量、間距、進場），可直接改寫進 `agents/uiux.md`。若日後重評：釘 `04977e1`，只取 `references/{gates,review-finish,redesign}.md`，不要 script。

## 限制

- 靜態檢視；未執行任何第三方程式，無法驗證實際行為（例如 impeccable 的原生引擎、taste-skill 的 Chrome 流程）。
- 標「回報」的規模數字（檔案大小、MB）與標「未驗證」的提交數與貢獻者比例，取自子 agent；SHA、日期、授權、追蹤檔案數、tag 數、被引用的檔案與行號，已由 `team-lead` 抽查。
- 星數等社群指標未驗證。
- 衝突判斷是「它們的規則」對「`ui-ux-pro-max` 的資料」，兩端都已核對出處；但未實際用它們審過任何 UI。
