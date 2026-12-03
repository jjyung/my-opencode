# UI-UX-PRO-MAX 驗證

| ID | 結果 | 證據 |
| --- | --- | --- |
| `VER-001` | 通過 | 與釘選上游內容一致（排除上游測試，另附 MIT 授權），兩處副本一致；npm dry run 包含匯入的全部檔案。 |
| `VER-002` | 通過 | `/api/skill` 指向本專案 `.opencode/skills/ui-ux-pro-max/SKILL.md`。在暫存目錄執行 `node bin/cli.js init` 後，Python 3 可查詢 UX 指南並產生可解析的 DTCG tokens JSON。 |
| `VER-003` | 通過 | `npm test`：50 通過；`npm run test:structure` 通過。 |

獨立 verifier 的模型無法使用，由主工作階段完成驗證。未做瀏覽器預覽或 UI 實作驗證。
