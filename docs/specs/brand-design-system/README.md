# Brand 與 Design System 匯入

- Feature ID: `BRAND-DESIGN-SYSTEM`；owner: `team-lead`；狀態：依需求核准匯入。
- 來源：[nextlevelbuilder/ui-ux-pro-max-skill@08bf7cb](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/08bf7cb659675b8a5a7957904bc36315f0f798fe/.claude/skills)（`.claude/skills/brand`、`.claude/skills/design-system`），MIT；與 `ui-ux-pro-max` 釘在同一個提交。首次匯入釘在 `1edeab8`，2026-12-22 更新至 `08bf7cb`（見「更新紀錄」）。
- Design Evidence: not applicable（本次匯入工具，並未設計 UI）。

匯入 `brand`（18 檔）與 `design-system`（27 檔），供 UI/UX 與前端角色處理品牌指南、design tokens 與投影片 token 檢查。採用上游釘選版本的可攜 `SKILL.md`（含「Script Paths」段落：腳本路徑相對於 `SKILL.md` 所在目錄，不依賴 `.claude`），保留 references、templates、資料與腳本。排除上游 `scripts/tests/`（`brand` 2 檔、`design-system` 8 檔），各補一份上游根目錄的 MIT `LICENSE`。

不從使用者的全域 `~/.agents/skills/{brand,design-system}` 複製：兩者都是較舊的快照，沒有「Script Paths」段落，`brand` 另有 1 處寫死 `.claude/skills/ai-multimodal`。

## 使用須知

- 需要 Node（腳本只用內建模組）；`design-system` 的投影片腳本需要 Python 3（只用標準函式庫）。以 `python3 <script>` 直接執行；加 `-I`（隔離模式）會讓同目錄的 `slide_search_core.py` 匯入失敗。
- 腳本不發出網路請求。`design-system/scripts/fetch-background.py` 只輸出寫死的 `images.pexels.com` 圖片網址與 Pexels 搜尋網址，圖片要等產出的投影片在瀏覽器渲染時才會連線載入。
- 寫入範圍：`generate-tokens.cjs` 寫 `-o` 指定的檔案；`brand/scripts/sync-brand-to-tokens.cjs` 寫工作目錄下的 `assets/design-tokens.json` 與 `.css`，並以固定參數的子行程呼叫姊妹 skill 的 `design-system/scripts/generate-tokens.cjs`（由自己的位置解析），所以兩個 skill 必須並排安裝；已有 token 檔時它會拒絕覆寫（exit 1），要確定替換才加 `--force`。`slide-token-validator.py` 以子行程轉呼叫同目錄的 `html-token-validator.py`。
- `generate-slide.py` 以腳本所在位置往上第 4 層當專案根目錄，讀寫 `assets/design-tokens.css` 與 `assets/designs/slides/`。要用安裝後的路徑執行（`<專案>/.opencode/skills/design-system/scripts/`，也就是 `skill.list` 解析出的位置）；從本 repo 的 `skills/design-system/` 直接執行，專案根目錄會被算到 repo 的上一層。`embed-tokens.cjs` 只讀 `assets/design-tokens.css` 並輸出到 stdout，往上找 `assets/design-tokens.css` 當專案根目錄。
- `design-system/SKILL.md` 的 Integration 段落提到 `ui-styling` skill 與 `ui-ux-designer`、`frontend-developer` agents；本專案不提供（對應角色是 `frontend-dev`），只影響 Tailwind 整合的建議，不影響腳本。

## 更新紀錄

- 2026-12-22：`1edeab8` → `08bf7cb`，與 `ui-ux-pro-max` 一起更新（中間 60 個提交），三者維持同一釘點。這兩個 skill 共 18 個檔有變動：9 個測試檔（6 新增、3 修改，不匯入），以及 9 個實質檔案——7 個腳本（`brand` 的 `sync-brand-to-tokens.cjs`、`validate-asset.cjs`；`design-system` 的 `generate-slide.py`、`generate-tokens.cjs`、`html-token-validator.py`、`slide_search_core.py`、`validate-tokens.cjs`）、`brand/references/approval-checklist.md` 與 `design-system/templates/design-tokens-starter.json`。兩個 `SKILL.md` 沒有變動。
- 使用者可見的行為變更：
  - `sync-brand-to-tokens.cjs` 不再把 tokens 檔的 `brand` 改寫成「ClaudeKit Marketing - …」，也不再刪除既有的 `coral`、`purple`、`mint` 色階；只新增或取代品牌自己的色階。
  - `validate-asset.cjs`：舊版只宣告了最小尺寸門檻，沒有任何地方實際檢查；新版會讀 PNG、JPEG、GIF、WebP 的標頭，尺寸低於門檻就報錯。命名規則改為允許副檔名含數字（如 `mp4`）。`approval-checklist.md` 同步改寫：色票合規改用 `extract-colors.cjs`。
  - `generate-tokens.cjs`：`.dark` 區塊改為把主題定義疊加在原 token 上並重新解析別名；`0` 與空字串也算有效的 token 值。範本 `design-tokens-starter.json` 新增 `semantic.color.card`、暗色的 `card` 與 `secondary-foreground`，同一範本產出的 CSS 從 96 行增為 103 行自訂屬性。
  - `validate-tokens.cjs` 跳過整段區塊註解。`html-token-validator.py`（由 `slide-token-validator.py` 轉呼叫）：`&#9670;` 這類字元參照不再誤判為十六進位色；`font-family` 偵測涵蓋未加引號與字型堆疊，`@font-face` 內放行。
  - `generate-slide.py`：投影片連結的 tokens CSS 路徑改依輸出位置計算（舊版寫死 `../../../assets/design-tokens.css`，用 `--output` 輸出到別處會斷）；長條圖的值接受 `"62.5"`、`"75%"` 這類字串。`slide_search_core.py`：領域與目標的偵測改為整字比對（`pas` 不再命中 `passion`）。
- 上游之後若再有更新，三個 skill 一起重新釘選。

| ID | 驗證 |
| --- | --- |
| `VER-001` | 內容與釘選上游一致（僅多 `LICENSE`、少 `scripts/tests/`）；`skills/` 與 `.opencode/skills/` 兩處副本一致；npm 封裝含全部檔案與授權、不含測試與快取檔。 |
| `VER-002` | OpenCode 將兩個 skill 解析至本專案；從暫存消費端用既有 `init` 安裝後，在禁止網路的沙箱內執行腳本（產生 tokens、檢查硬編碼值、搜尋投影片資料、讀取與同步品牌指南）皆正常。 |
| `VER-003` | 靜態掃描無動態程式碼、無網路 API；子行程只有兩處固定參數的姊妹腳本呼叫。 |
| `VER-004` | `npm test` 與 `npm run test:structure` 通過。 |
| `VER-005` | 更新至 `08bf7cb`：與上游逐檔一致（僅多 `LICENSE`、少 `scripts/tests/`），兩處副本一致，封裝檔數不變（18 與 27）。 |
| `VER-006` | 上游自己的測試在完整上游目錄、禁網路下通過：這兩個 skill 新版 144 passed，舊版基準 35 passed；整套 `pytest .claude/skills` 新版 608 passed、舊版 407 passed。 |
| `VER-007` | 暫存消費端、禁網路：與更新前逐項比對，exit code 與輸出摘要相同，只有 `generate-tokens.cjs` 的輸出隨範本新增 token 而變多；`generate-slide.py` 與 `embed-tokens.cjs` 在消費端版面可執行，tokens 連結正確。 |
| `VER-008` | 9 個實質檔案的差異已逐項閱讀；新增 251 行的掃描沒有網路、子行程、寫檔、環境變數或 URL；`npm test` 與 `npm run test:structure` 通過。 |
