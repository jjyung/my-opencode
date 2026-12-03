# UI UX Pro Max 匯入

- Feature ID: `UI-UX-PRO-MAX`；owner: `team-lead`；狀態：依需求核准匯入。
- 來源：[nextlevelbuilder/ui-ux-pro-max-skill@1edeab8](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/1edeab8d34078fe4d785c80889de447ed1c9fa86/.claude/skills/ui-ux-pro-max)，MIT。
- Design Evidence: not applicable（本次匯入工具，並未設計 UI）。

只匯入主 skill `ui-ux-pro-max`。採用上游可攜的 `SKILL.md`（不依賴 `.claude` 路徑），保留 references、Python 腳本、資料庫、資料來源與授權。排除上游測試 fixtures、其他 skills、CLI、插件與安裝器。需要 Python 3；不變更 npm 安裝路徑或全域設定。

| ID | 驗證 |
| --- | --- |
| `VER-001` | 專案副本一致；npm 封裝含 skill、授權與執行所需支援檔。 |
| `VER-002` | OpenCode 解析至本專案；從暫存消費端用既有 `init` 安裝後，以 Python 3 離線查詢 UX 指南並產生 design-system tokens。 |
| `VER-003` | `npm test` 與 `npm run test:structure` 通過。 |
