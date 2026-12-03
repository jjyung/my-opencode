# CAVEMAN-SKILLS 驗證

| ID | 結果 | 證據 |
| --- | --- | --- |
| `VER-001` | 通過 | 22 個目錄及支援檔與釘選上游一致；授權及通知逐一比對，`skills/` 與 `.opencode/skills/` 無差異。npm 封裝 dry run 包含全部 skill 入口及授權通知。 |
| `VER-002` | 通過 | OpenCode v2.4.3 `/api/skill` 的 22 個 ID 均解析至本專案 `.opencode/skills/`。 |
| `VER-003` | 通過 | `npm test`：50 通過、0 失敗；`npm run test:structure` 通過。 |

獨立 verifier 的模型無法使用，由主工作階段完成驗證。未執行 Caveman CLI、外部服務或壓縮腳本。
