# UIUX Agent

- Feature ID: `UIUX-AGENT`；owner: `team-lead`；狀態：依需求核准新增，並完成與 `verifier` 的分工與派工接線（[ADR-003](../../adr/003-uiux-review-role-split.md)）。
- 來源：使用者於對話中提供的 agent 規格（何時委派、職責、skill 調用建議、交付格式、邊界），以及後續五項調整：放行瀏覽器、與 `verifier` 切細分工、使用中階模型、補齊規格缺口、把 `brand`／`design-system` 匯入本 repo 並評估另外三個 skill；以及第二輪決定：impeccable 的審查 reference 先不採用、`brand`／`design-system`／`ui-ux-pro-max` 一起更新到較新的上游釘點、模型層級（其他 agent）由使用者另行處理。
- Design Evidence: not applicable（本次新增 agent 定義，並未設計 UI）。

## 內容

新增 subagent `uiux`（`agents/uiux.md`，登錄於 `opencode.json`，同步 `.opencode/` 副本）：比較已實作介面與指定設計來源，產出差距表與「必修／延後／範圍外」分類。規格正文照使用者提供內容，另外補了三處：

1. 差距表標題列後的 Markdown 分隔列，讓報告能正確渲染。
2. 「與 verifier 的分工」：對照表與判斷準則。視覺問題若讓操作無法完成（被遮住、被截斷、點不到）屬功能問題，在報告獨立一節列出、不編 `UX-*`、不分級，轉回 `verifier` 與 `frontend-dev`。
3. 規格缺口：預設報告路徑 `docs/specs/<feature>/uiux-review.md`；gap ID 格式 `UX-NNN`（三位數、自 001 起、同一 feature 內不重用、再審沿用同一批 ID）；瀏覽器取得流程。

流程接線：新增 `/uiux` 指令；`team-lead`、`dev-flow`、`orchestrate` 同步改寫；`verifier` 改為只驗功能面（Business、UI Function、API/Data、Security/Operations 與機械檢查），視覺與互動細節交給 `uiux`。`uiux` 在功能驗證通過、且有 Design Evidence 時才執行；`verifier` 與 `uiux` 互不簽收，必修範圍由需求方確認後，才交 `frontend-dev` 依 `UX-*` 修正並由 `uiux` 複查。ADR-003 記錄此決策並標註修訂 ADR-002。

## 權限

`read/grep/glob/bash/write/edit`。OpenCode 將 `write` 與 `edit` 解析為同一個 `edit` 權限（`opencode debug agents` 只出現 `edit` 規則），無法只開 write；因此與 `design-evidence` 相同，「不改產品碼、正式合約或設計 tokens」由 prompt 的「邊界」段落約束，而非權限強制。

## 模型

subagent 沒設定模型時會繼承父 session 的模型：煙霧測試中 `uiux` 的子 session 就沿用了父 session 的 `claude-agent/sonnet#max`。所以明確釘在中階層級（各 profile 的 `model`，介於 heavy 與 small 之間）：

- 透過 `moc` 啟動：由 `provider-profile` plugin 產生的設定覆寫，`opencode` → `opencode-go/gpt-6-luna#max`、`openai` → `openai/gpt-6.2-sol#low`、`copilot` → `github-copilot/claude-haiku-5.5#xhigh`、`anthropic` → `anthropic/claude-haiku-5-5#max`、`claude` → `claude-agent/sonnet#high`（`claude-agent` 的 `sonnet` 別名支援圖片輸入，本機 model 清單確認）。
- 直接執行 `opencode`：plugin 的 runtime hook 是 no-op，使用 `opencode.json` 的靜態後備 `opencode-go/deepseek-v4.1-flash`（與其他被覆寫的 agent 相同，支援圖片與工具）。

測試計畫與手動檢查見 `docs/specs/provider-profile-tests/README.md`（T-3.6 與 2026-12-22 紀錄）。

2026-12-23 起，`frontend-dev`、`backend-dev`（中階）與 `test-engineer`、`tech-writer`（小階）也一併釘層級，見 [`docs/specs/agent-tier-pinning/`](../agent-tier-pinning/README.md)。

## 瀏覽器

在 OpenCode 2.6.3，`browser` 不是 agent 層級的開關。依文件與實測：主機會在每個 agent 的權限清單最後附加 `browser *: deny`，只有 session 開在 OpenCode 桌面 app 時才會放行並附掛瀏覽器；設定檔只能否決，無法替單一 agent 放行（在暫存副本測試過，agent 層級的 allow 會被後面的 deny 蓋過）。因此不在設定裡加 allow 規則，改由 prompt 規定取得流程：先在 `execute` 內 `search({ namespace: "browser" })`；空的 `items` 或「No browser is attached」都不重試、不猜工具名稱，改做原始碼與靜態比對、標記「未驗」，並在報告寫明試過什麼。

## 候選 skill 評估與匯入

- 評估 `taste-skill`、`impeccable`、`hallmark`：見 [`skill-evaluation.md`](skill-evaluation.md)。結論都不整包匯入；唯一的最小方案是 impeccable 的審查 reference（改寫並標註來源），使用者於 2026-12-22 決定先不採用，三者都不匯入。
- `brand` 與 `design-system` 已匯入 `skills/`：見 [`docs/specs/brand-design-system/`](../brand-design-system/README.md)。2026-12-22 起兩者與 `ui-ux-pro-max` 一起更新到上游 `08bf7cb`（見 [`docs/specs/ui-ux-pro-max/`](../ui-ux-pro-max/README.md)）。

## 仍待處理

- 桌面 app 內的子 session 是否會附掛瀏覽器：需在桌面 app 驗證，目前未驗。
- `anthropic` profile 的中階模型：provider 未連線，無法確認是否支援圖片輸入。

| ID | 驗證 |
| --- | --- |
| `VER-001` | `agents/uiux.md` 與 `.opencode/agents/uiux.md`、`opencode.json` 與 `.opencode/opencode.json` 一致；frontmatter 與設定可解析，`{file:}` 路徑存在。 |
| `VER-002` | OpenCode 將 `uiux` 解析為 subagent，system prompt 與檔案本文一致、`edit` 為 allow；其餘既有 agent 的解析結果與 git HEAD 相比，只有 `team-lead`、`verifier` 依分工調整而不同。 |
| `VER-003` | `npm test` 與 `npm run test:structure` 通過，且結構驗證在 `uiux` 未登錄時會失敗（負向對照）。 |
| `VER-004` | 分工與接線：`dev-flow`、`orchestrate`、`team-lead`、`verifier`、`uiux` 互相引用的關鍵詞由結構驗證守衛；`/uiux` 指令已登錄；移除任一接線，驗證即失敗。 |
| `VER-005` | 模型：`opencode` / `openai` / `copilot` / `anthropic` / `claude` 五個 profile 與未設定 profile 時，`uiux` 都解析為預期的中階模型，且其他欄位不變（2026-12-22 新增 `claude`）。 |
| `VER-006` | 煙霧測試：以含已知缺陷的固定頁面委派 `uiux`（指定報告路徑，跑在父 session 的模型上），檢查 `UX-NNN` 格式、分級、功能性問題分流、瀏覽器退路與不越界。 |
| `VER-007` | 第二次煙霧測試：同一份固定頁面，不指定報告路徑，確認子 session 實際使用被釘住的中階模型，且報告寫到預設路徑、行為與 `VER-006` 一致。 |
