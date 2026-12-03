# Grill skills 匯入

- Feature ID: `GRILL-SKILLS`；owner: `team-lead`；狀態：依需求核准匯入。
- 來源：[mattpocock/skills@fe3b143](https://github.com/mattpocock/skills/tree/fe3b143d813e0d9f0b22531e4e4c5f239745d643)，MIT。
- Design Evidence: not applicable（純 skill 匯入，無 UI）。

| Skill | 用途 |
| --- | --- |
| `grilling` | 分輪追問設計分支，直到雙方確認共識。 |
| `grill-me` | 手動入口，載入 `grilling`。 |
| `grill-with-docs` | 手動入口，載入 `grilling` 與 `domain-modeling`。 |
| `domain-modeling` | `grill-with-docs` 的必要相依；包含 glossary 與 ADR 格式。 |

`skills/` 是 npm 安裝來源；`.opencode/skills/` 保留同一份內容，供本專案直接使用。各目錄附上游授權，讓單獨安裝的 skill 也保留授權聲明。保留兩個手動入口的上游設定，可用 `@grill-me` 或 `@grill-with-docs` 明確叫用。

- `VER-001`：兩處副本一致，上游相依與授權齊全。
- `VER-002`：OpenCode 在本專案註冊四個 ID。
- `VER-003`：既有 `npm test` 與結構檢查通過。
