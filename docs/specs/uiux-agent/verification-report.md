# UIUX-AGENT 驗證

| ID | 結果 | 證據 |
| --- | --- | --- |
| `VER-001` | 通過 | `agents/`、`skills/`、`plugins/provider-profile.mjs`、`opencode.json` 與 `.opencode/` 副本逐檔 `diff` 無差異（`.opencode/agents/` 內既有的 `executor`、`fullstack-dev`、`spec-writer` 三份舊檔不在 `agents/`，與本次無關）；兩份 JSON 維持標準 2 空格格式，共 12 個 agent、12 個 command，`/uiux` 指向 `uiux`，`uiux` 為 `subagent`，`{file:agents/uiux.md}` 指向存在的檔案；frontmatter 的 `name`／`description`／`tools`／`color` 齊全。 |
| `VER-002` | 通過 | `opencode debug agents --standalone`：`uiux` 為 subagent，`edit`／`shell`／`read`／`grep`／`glob` 為 allow，`browser` 為 deny（主機附加，見 README「瀏覽器」）；system prompt 與檔案本文（去除 frontmatter）完全一致。與 git HEAD 乾淨副本逐筆比對：新增 `uiux`，`team-lead`、`verifier` 依分工調整（描述與 system prompt），其餘 19 個既有 agent 完全相同。 |
| `VER-003` | 通過 | `npm test`：54 通過、0 失敗；`npm run test:structure` 通過。負向對照（各在一份副本上破壞一處，結構驗證皆 exit 1，且訊息指向正確原因）：移除 `/uiux` 指令 → `missing command: uiux`；`verifier.md` 不再提 `uiux` → `missing term: uiux`；plugin 不再覆寫 `uiux` → `openai mid-tier model missing for uiux`；`dev-flow` 不再提 `uiux-review.md` → `missing term: uiux-review.md`；未破壞的副本 exit 0。 |
| `VER-004` | 通過 | 分工接線由結構驗證守衛：`dev-flow`、`orchestrate`、`team-lead`、`verifier`、`uiux` 彼此引用的關鍵詞（`uiux`、`uiux-review.md`、`UX-`、`verifier`）；`/uiux` 指令已登錄並由 `command.list` 在 live 服務查得。本次新增與修改的 15 份文件共 19 個表格，欄數與表頭一致，無錯位。 |
| `VER-005` | 通過 | 以 `OPENCODE_PROVIDER_PROFILE=<profile> node plugins/provider-profile.mjs` 的輸出作為 `OPENCODE_CONFIG_CONTENT`（與 `bin/moc` 相同路徑），全新 `opencode debug agents --standalone` 行程中，`uiux` 在 `opencode` 解析為 `opencode-go/gpt-6-luna#max`、`openai` 為 `openai/gpt-6.2-sol#low`、`copilot` 為 `github-copilot/claude-haiku-5.5#xhigh`、`anthropic` 為 `anthropic/claude-haiku-5-5#max`，位階介於各自的 heavy 與 verifier 之間；`mode`、權限與 system prompt 與未設定時相同。不走啟動器時為靜態後備 `opencode-go/deepseek-v4.1-flash`；`model.list` 顯示 `opencode-go` 的三個模型都支援圖片與工具。發行路徑：在全新暫存目錄執行既有 `init`（42 個 skill、12 個 agent、1 個 plugin），安裝檔與 repo 逐檔相同；在該目錄以安裝後的 plugin 產生 `openai` 設定片段，`uiux` 解析為 `openai/gpt-6.2-sol#low`，不設定時為 `opencode-go/deepseek-v4.1-flash`，`/uiux` 指向 `uiux`，prompt 含分工、`UX-NNN` 與瀏覽器退路的新措辭。 |
| `VER-006` | 通過（第一次煙霧測試，跑在父 session 的模型上） | 固定頁面（核准設計文字 5 條；實作含 5 處偏離與 1 個「按鈕被透明元素蓋住」的功能缺陷）委派 `uiux`，報告寫到指定路徑。種入的 5 處偏離與功能缺陷全數找到，另外找出 2 項未種入的真實問題（缺 viewport meta、輸入框缺 `aria-describedby`）。共 `UX-001`～`UX-007`：必修 5、延後 2、範圍外 0；ID 格式正確，差距表有分隔列；功能缺陷獨立成節並置於差距表之前，沒有編 `UX-*`、沒有分級，並列出給 `verifier` 的驗證步驟。對比值抽算吻合（白字對 `#3b82f6` 為 3.68:1、`#aaaaaa` 對白底為 2.32:1）。瀏覽器：`search({ namespace: "browser" })` 回傳空 `items`，沒有重試、沒有猜工具名稱、沒有改從 shell 啟動 headless；報告 0 項瀏覽器實測，其餘標原始碼推論或未驗。沒有執行 `index.html`、沒有簽收、沒有修改其他檔案（固定頁面兩個輸入檔位元組不變，repo 變動路徑數不變）。 |
| `VER-007` | 通過（第二次煙霧測試，釘住的中階模型、預設報告路徑） | 同一份固定頁面的複本，委派時不指定報告路徑。`session.get` 與訊息紀錄確認子 session 的 agent 為 `uiux`、模型為 `opencode-go/deepseek-v4.1-flash`（第一次是父 session 的 `claude-agent/sonnet#max`）。報告寫到預設路徑 `docs/specs/smoke2/uiux-review.md`（驗完已刪除）；`UX-001`～`UX-006`：必修 5、延後 1、範圍外 0，ID 自 001 起、三位數、無重號；種入的 5 處偏離與功能缺陷全數找到，另找出缺 viewport meta；功能缺陷同樣獨立成節、置於差距表之前、不編 `UX-*`、不分級；`search({ namespace: "browser" })` 回傳空 `items` 後沒有重試、沒有猜工具名稱，0 項瀏覽器實測、其餘標原始碼推論與未驗；聲明不構成簽收。除報告外沒有其他副作用（固定頁面輸入檔位元組不變、repo 沒有新增其他路徑）。對比值抽算吻合（`#0B5FFF` 白字 5.13:1、`#4B5563` 白底 7.56:1）。與第一次相比少了一項額外發現（輸入框缺 `aria-describedby`），種入缺陷的覆蓋沒有差異。 |

過程中修正三項：

- 首版設定為 `write: true, edit: false`，端到端解析顯示 `edit` 為 deny（與唯讀的 `code-reviewer`／`verifier` 相同），agent 無法撰寫審查報告；改為 `write: true, edit: true`（同 `design-evidence`）後解析為 allow。
- 第一次煙霧測試時 `uiux` 沒有靜態模型，子 session 的模型是父 session 的 `claude-agent/sonnet#max`，而非中階層級；原先以為只靠 plugin 就能釘住，實際上 plugin 的 runtime hook 是 no-op，分層只在 `moc` 啟動時生效。已補上 `opencode.json` 的靜態後備，並以 `VER-005` 驗證兩條路徑，再以 `VER-007` 在被釘住的模型上重跑一次煙霧測試。
- 子 session 內 `browser` 搜尋回傳空結果，而不是「No browser is attached」字樣；prompt 已改為兩者都視為沒有瀏覽器。

未驗：

- 桌面 app 內的子 session 是否會附掛瀏覽器（需在桌面 app 驗證）；因此還沒有任何一次「瀏覽器實測」的報告。
- `anthropic` profile 的中階模型：provider 未連線，無法確認是否支援圖片輸入。
- `EVID-*`／`AC-*` 引用與「再審沿用同一批 ID」沒有被涵蓋：兩次煙霧測試都沒有 Evidence Pack、沒有既有 gap ID；設計來源只是一段文字描述，沒有 Figma 或截圖，也沒有影像輸入。
- 兩次煙霧測試各一次，且用的是同一份小型固定頁面；沒有統計意義，只能說明流程可行。
- 沒有端到端跑過 `verifier` → `uiux` → `frontend-dev` → `uiux` 的完整流程。

未使用獨立 verifier 子代理，驗證皆為確定性的機械檢查，由主工作階段完成。
