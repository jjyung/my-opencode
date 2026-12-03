# PONYTAIL-SKILLS 驗證

| ID | 結果 | 證據 |
| --- | --- | --- |
| `VER-001` | 通過 | 六個目錄與釘選上游相符，附 MIT 授權，兩處副本一致，`npm pack --dry-run` 包含六組 `SKILL.md` 與 `LICENSE`。 |
| `VER-002` | 通過 | OpenCode v2.4.3 的 `/api/skill` 在本專案將所有六個 ID 由原有插件的套件路徑改為解析至 `.opencode/skills/`；未變更插件設定。 |
| `VER-003` | 通過 | `npm test`：50 通過、0 失敗；`npm run test:structure` 通過。 |

獨立 verifier 的模型無法使用，由主工作階段完成驗證。未執行 skill 或測試插件與斜線指令。
