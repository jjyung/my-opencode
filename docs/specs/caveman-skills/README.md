# Caveman skills 匯入

- Feature ID: `CAVEMAN-SKILLS`；owner: `team-lead`；狀態：依需求核准匯入。
- 來源：[JuliusBrussee/caveman@41d4d9a](https://github.com/JuliusBrussee/caveman/tree/41d4d9afb04a62a4ced3285326998b44895493b1/skills)，Apache-2.0；保留上游 `NOTICE` 與歷史 MIT 授權。
- Design Evidence: not applicable（純 skill 匯入，無 UI）。

以釘選版本 `skills/` 下直接含 `SKILL.md` 的 22 個目錄為準，連同各目錄的支援檔匯入；`skills/` 用於套件安裝，`.opencode/skills/` 供本專案直接使用。維持上游 skill ID 與 frontmatter。

不安裝上游 CLI、Cloud gateway、MCP、插件、hooks、斜線指令或 agents。部分 skill 仍需那些工具或服務才可完整執行；`caveman-compress` 執行時會把選定檔案內容送到設定的模型服務，匯入本身不會送出資料。

- `VER-001`：匯入範圍、授權、支援檔、專案副本與 npm 封裝齊全。
- `VER-002`：OpenCode 從本專案 `.opencode/skills/` 解析 22 個 ID。
- `VER-003`：既有 `npm test` 與結構檢查通過。
