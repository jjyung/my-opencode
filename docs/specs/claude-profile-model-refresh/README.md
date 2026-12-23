# Feature: 預設模型同價換新版 + 新增 `claude` profile

更新各 profile 的預設模型，並新增走 `claude-agent`（Claude Code）provider 的 `claude` profile。

## 參照

- `docs/specs/provider-profile-tests/README.md`：`plugins/provider-profile.mjs` 的測試計畫（本次新增 T-1.5、T-2.6、T-3.7、T-4.7、T-5.10、T-11）
- `docs/specs/moc-standalone-launch/README.md`：launcher 測試計畫（本次新增 L-1.4、L-3.2、L-4.6、L-4.7、L-5）
- `docs/specs/opencode-profile-model-refresh/README.md`：先前的模型更新紀錄
- `docs/specs/uiux-agent/README.md`：`uiux` 固定使用各 profile 的中階 `model`

## Intake

| 欄位 | 值 |
|------|----|
| 需求 | 使用者：「更新預設模型」兩件事：1 更新、2 新增 claude profile |
| 來源 | 使用者要求（2026-12-22）；範圍由使用者在選項中確認 |
| Owner | team-lead（單一領域：profile 設定，直接實作，未委派 subagent） |
| 狀態 | 已驗證（2026-12-22），尚未 commit |

## 範圍（使用者確認）

只做「同價換新版」，不調整價位、不調整層級：

| 項目 | 舊 | 新 | 價格（每百萬 token 輸入/輸出） | 依據 |
|------|----|----|------|------|
| `copilot` heavy | `github-copilot/gpt-6.1-sol#medium` | `github-copilot/gpt-6.2-sol#medium` | 2/10 → 2/10 | 本機 `model.list`，variant 含 `medium` |
| `anthropic` heavy | `anthropic/claude-sonnet-5-5#high` | `anthropic/claude-sonnet-5-6#high` | 2/10 → 2/10 | models.dev（2026-12-21 發布）；本機未連線 `anthropic`，無法本機驗證 |
| `opencode.json` 靜態 `small_model`、`verifier` | `opencode-go/deepseek-v4-flash` | `opencode-go/deepseek-v4.1-flash` | — | 舊 ID 不在本機清單，也不在 models.dev |

> 舊 ID 不存在時，opencode 不報錯，而是靜默回退成預設模型（實測，見驗證表）。靜態設定的預設模型剛好也是 `deepseek-v4.1-flash`，所以直接執行 `opencode` 時 `verifier` 的實際行為沒有差別；修正的是設定本身指向不存在的模型，預設模型一換就會悄悄變成別的模型。`small_model` 同樣指向不存在的模型，回退行為未另外實測。

刻意不做：

- **`gpt-6.3-astra`**：價格約為 `gpt-6.2-sol` 的 4 倍（8/40），不屬於「同價換新版」。使用者要用可自行指定。
- **替 `frontend-dev`、`backend-dev`、`test-engineer`、`tech-writer` 釘層級**：使用者這一輪沒選；隔天（2026-12-23）使用者同意後另外完成，見 `docs/specs/agent-tier-pinning/README.md`。
- 其餘 profile 的模型已是各自家族最新版，不動。

## 新增 `claude` profile

| 層級 | 模型 | 套用的 agent |
|------|------|--------------|
| heavy | `claude-agent/opus#high` | `design-evidence`、`business-analyst`、`system-designer`、`code-reviewer`、`team-lead`、`architect` |
| model（中階） | `claude-agent/sonnet#high` | 預設 model、`uiux` |
| small | `claude-agent/haiku#high` | `verifier`、title |

設計決定：

- **provider 用 `claude-agent`**：它是 Claude Code 的 provider。`anthropic` profile 保留不動（走 `anthropic` provider，本機未連線）。
- **用別名 `opus` / `sonnet` / `haiku`，不寫死版本**：別名由 Claude Code 解析成各家族目前的最新版，2026-12-22 的本機清單顯示為 Opus 5.5、Sonnet 5.5、Haiku 5.5。模型升級時不必改 repo；代價是 profile 的實際版本會隨 Claude Code 更新而變。
- **三層各一個家族，一律 `high`**：與 `anthropic` profile 的層級慣例一致（heavy 最強、small 最輕）；`claude-agent` 的三個別名都提供 `low / medium / high / xhigh / max`，`#high` 是有效 variant。
- **三個別名都支援圖片輸入**：`uiux` 比對設計稿需要圖片。
- **不產生 `provider` 區塊**：variant 由 opencode 內建 catalog 提供，與 `openai`、`copilot`、`anthropic` 相同。
- **不設靜態後備**：靜態 `opencode.json` 與 profile 無關，只在直接執行 `opencode`（不經 `moc`）時使用，維持現狀。
- **名稱 `claude`**：opencode 的指令列表沒有同名子指令；且 launcher 會先把 `claude` 當 profile 處理，不會轉給 opencode。
- **不需要 ADR**：沿用既有 profile 機制，沒有新的架構取捨。

## 異動檔案

| 檔案 | 異動 |
|------|------|
| `plugins/provider-profile.mjs`、`.opencode/plugins/provider-profile.mjs` | 新增 `claude`；copilot、anthropic heavy 換新版（兩份內容必須一致，T-9.1） |
| `bin/moc`、`bin/moc.js` | 已知 profile 清單與 `case` 加入 `claude` |
| `bin/cli.js` | 說明文字加入 `moc claude` |
| `opencode.json`、`.opencode/opencode.json` | 靜態 `small_model`、`verifier` 改為 `deepseek-v4.1-flash` |
| `test/provider-profile.test.mjs`、`test/moc-launcher.test.mjs`、`test/plugin-spec.test.mjs` | 依測試計畫新增與調整 |
| `README.md`、`plugins/README.md` | profile 清單、表格、說明 |
| `docs/specs/provider-profile-tests/`、`docs/specs/moc-standalone-launch/`、`docs/specs/uiux-agent/` | 測試計畫與相關說明 |

`scripts/validate-role-flow.mjs` 只檢查 `openai`，本次不受影響，沒有修改。

## 守衛：launcher 與 plugin 的 profile 清單

支援的 profile 名稱寫在 `plugins/provider-profile.mjs`、`bin/moc`、`bin/moc.js` 三處。新增 L-5 比對兩個 launcher 對未知 profile 的錯誤訊息與 plugin 自己的錯誤訊息，解析出的 profile 集合必須相同。之後新增或移除 profile 漏改任何一處，測試就會失敗。

## 驗證（2026-12-22）

| 檢查 | 結果 |
|------|------|
| 紅燈：新測試對尚未修改的程式碼執行 | 70 個測試中 18 項失敗（另有 12 個 `describe` 群組連帶標為失敗），失敗原因都是舊值（`gpt-6.1-sol`、`claude-sonnet-5-5`、`deepseek-v4-flash`）或 `Unknown provider profile "claude"`；L-5 當時通過（四個 profile 三處一致） |
| 守衛有效性：只改 plugin、不改 launcher | `provider-profile.test.mjs` 49/49 通過；L-5.1、L-5.2 如預期失敗（plugin 認得 `claude`、launcher 不認得），同時 L-1.4、L-3.2、L-4.6、L-4.7 失敗 |
| 綠燈：全部改完後 `npm test` | 70/70 通過（原 54 + 新增 16） |
| `npm run test:structure` | 通過 |
| 全新 process 解析五個 profile | `node plugins/provider-profile.mjs` 輸出的 model、small、heavy、`uiux`、`verifier` 皆符合預期 |
| `moc doctor claude`、`moc print-config claude` | `bin/moc` 與 `bin/moc.js` 都接受；兩者的 print-config 輸出位元組相同；未知 profile 的錯誤訊息列出五個名稱 |
| opencode 解析設定（`opencode debug agents --standalone`，以各 profile 的輸出作為 `OPENCODE_CONFIG_CONTENT`；只顯示設定被如何解析，不證明模型存在） | `claude`：六個 heavy agent = `claude-agent/opus` variant `high`；`uiux` = `sonnet` `high`；`verifier` = `haiku` `high`。`copilot` heavy = `gpt-6.2-sol` `medium`。`anthropic` heavy = `claude-sonnet-5-6` `high`。`frontend-dev`、`backend-dev`、`test-engineer`、`tech-writer` 當時仍不設模型（繼承父 session；2026-12-23 起已釘層級） |
| 模型是否存在：五個 profile 輸出的每個 `provider/model#variant`，逐一對照 `opencode api model.list`（opencode 對不存在的模型會靜默回退，所以不能只看設定解析） | `opencode`、`openai`、`copilot`、`claude` 全部存在且 variant 有效，0 項缺失。`anthropic` 的三個引用（含未更動的 `claude-haiku-5-5`）因 provider 未連線，本機無法驗證 |
| 不存在的 agent 模型的行為（`opencode run --standalone --agent verifier`，沙箱禁止對外連線、放行 localhost，所以沒有實際呼叫任何模型） | 不存在的 ID（`this-model-does-not-exist`）與舊的 `deepseek-v4-flash` 都回退成預設模型（實驗中設為 `gpt-6-luna`）；有效的 `deepseek-v4.1-flash` 照設定使用 |
| 兩份副本一致 | `opencode.json`、plugin 內容與 mirror 相同（T-9.1、T-11.2） |

## 未驗證與風險

- **`anthropic/claude-sonnet-5-6` 是否存在於使用者帳號**：`anthropic` provider 本機未連線，只能以 models.dev 的公開目錄確認（存在、同價、2026-12-21 發布、支援 reasoning）。實際可用與 `#high` variant 需在連線後確認。
- **`claude-agent` 別名會浮動**：目前指向 5.5 系列，Claude Code 更新後會自動換版，不需改 repo，但價格與能力可能隨之改變。
- **「手動檢查」只涵蓋設定解析**：沒有用 `claude` profile 實際跑完整的 `team-lead` 流程。
