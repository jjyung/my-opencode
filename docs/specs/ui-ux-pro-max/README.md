# UI UX Pro Max 匯入

- Feature ID: `UI-UX-PRO-MAX`；owner: `team-lead`；狀態：依需求核准匯入。
- 來源：[nextlevelbuilder/ui-ux-pro-max-skill@08bf7cb](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/08bf7cb659675b8a5a7957904bc36315f0f798fe/.claude/skills/ui-ux-pro-max)，MIT。首次匯入釘在 `1edeab8`，2026-12-22 更新至 `08bf7cb`（見「更新紀錄」）。
- Design Evidence: not applicable（本次匯入工具，並未設計 UI）。

只匯入主 skill `ui-ux-pro-max`。採用上游可攜的 `SKILL.md`（不依賴 `.claude` 路徑），保留 references、Python 腳本、資料庫、資料來源與授權。排除上游 `scripts/tests/`（43 檔，含 fixtures）、其他 skills、CLI、插件與安裝器。需要 Python 3；不變更 npm 安裝路徑或全域設定。

## 更新紀錄

- 2026-12-22：`1edeab8`（v2.15.0 之後第 122 個提交，2026-12-02）→ `08bf7cb`（v2.15.0 之後第 182 個提交，2026-12-22），中間 60 個提交。依使用者要求與 `brand`、`design-system` 一起更新，三者維持同一釘點。
- 變動的非測試檔 14 個：`SKILL.md`；`references/pro-rules.md`、`references/quick-reference.md`（改措辭、加目錄）；4 個 stack CSV：`nuxt-ui` 新增 9 條指南、83 條的適用版本由 4.12.0 改為 4.13.3、另有 1 條內容修改，`jetpack-compose`、`swiftui`、`threejs` 共修改 7 列；`catalog-summary.json`（驗證日 2026-11-26 → 2026-12-21，stack 指南 1346 → 1355 條）；`data-provenance.json`（1 個來源網址）；5 支腳本 `search.py`、`preview.py`、`validate_data.py`、`core.py`（+242／-12 行）、`design_system.py`（+417／-64 行）。
- 使用者可見的行為變更：
  - `search.py` 對不相容的旗標改為報錯（exit 2），不再默默忽略：`--domain` 不能與 `--stack` 或 `--design-system` 並用；`--density`、`--variance`、`--motion`、`--project-name`、`--format`、`--persist`、`--page`、`--output-dir`、`--force`、`--preview`、`--lang`、`--direction`、`--ui-direction`、`--tokens` 都只能搭配 `--design-system`；`--page` 需要 `--persist`。`--design-system` 搭配 `--max-results` 或 `--full` 時，在 stderr 說明被忽略。
  - 新增 `--ui-direction`；`--lang zh-Hant`／`zh-Hans` 會選對應的 CJK 字型配對（實測輸出 Noto Sans TC）。
  - `--density >= 7`，或內部工具類查詢（admin、operations、ERP、back-office），會選 app-shell 版型並排除高模糊風格。
  - `preview.py` 只保留字型名稱中的字母、數字、空白與連字號，避免跳出 CSS 字串或 `<style>`。
- 本 repo 的 agent 與文件沒有直接呼叫 `search.py` 的旗標，所以新增的旗標檢查不影響現有內容。

| ID | 驗證 |
| --- | --- |
| `VER-001` | 專案副本一致；npm 封裝含 skill、授權與執行所需支援檔。 |
| `VER-002` | OpenCode 解析至本專案；從暫存消費端用既有 `init` 安裝後，以 Python 3 離線查詢 UX 指南並產生 design-system tokens。 |
| `VER-003` | `npm test` 與 `npm run test:structure` 通過。 |
| `VER-004` | 更新至 `08bf7cb`：與上游逐檔一致（僅多 `LICENSE`、少 `scripts/tests/`），兩處副本一致，npm 封裝 50 檔、不含測試與快取。 |
| `VER-005` | 上游自己的測試套件在完整上游目錄、禁網路下通過（新版 608 passed、1 skipped；舊版基準 407 passed、1 skipped）。 |
| `VER-006` | 暫存消費端、禁網路：搜尋、design-system、tokens、中文預覽與 `validate_data.py` 正常；新增的旗標檢查回 exit 2；與更新前逐項比對，差異只在預期的新行為。 |
| `VER-007` | 新增行與資料列的靜態檢查沒有網路、子行程、寫檔或指令式內容；`npm test` 與 `npm run test:structure` 通過。 |
