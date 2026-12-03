# Ponytail skills 匯入

- Feature ID: `PONYTAIL-SKILLS`；owner: `team-lead`；狀態：依需求核准匯入。
- 來源：[DietrichGebert/ponytail@ebd8654](https://github.com/DietrichGebert/ponytail/tree/ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10/skills)；保留上游授權。
- Design Evidence: not applicable（純 skill 匯入，無 UI）。

將 `ponytail`、`ponytail-audit`、`ponytail-debt`、`ponytail-gain`、`ponytail-help`、`ponytail-review` 匯入 `skills/` 並同步到 `.opencode/skills/`。保留上游 skill ID 與內容，不安裝插件、hooks、斜線指令或全域元件。

- `VER-001`：六個 skill 與上游一致、附授權，專案副本一致且可打包。
- `VER-002`：OpenCode 從本專案 `.opencode/skills/` 解析六個 ID。
- `VER-003`：既有 `npm test` 與結構檢查通過。
