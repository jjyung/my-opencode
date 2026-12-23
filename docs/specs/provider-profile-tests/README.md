# 測試計畫：provider-profile.mjs

## 目標

為 `plugins/provider-profile.mjs`（provider profile 切換 plugin/resolver）建立自動化單元測試，
用 Node 內建 `node:test`（零依賴），補上之前 contract 提到「`resolveProfile` 是 pure function 可單元測試」但未實作的部分。

## 受測對象

- `plugins/provider-profile.mjs`（npm 發布來源，為受測主體）
- `.opencode/plugins/provider-profile.mjs`（本地運作副本，兩者必須保持同步，需有同步守衛測試）

公開 API：

| 匯出 | 型態 | 說明 |
|------|------|------|
| `resolveProfile(options)` | default export | 回傳 `{ model, small_model, agent_overrides }` |
| `buildProfileConfig(options)` | named | 回傳完整 config fragment `{ model, small_model, provider?, agent }` |
| `readPluginOptions(configPath)` | named | 從 opencode.json 的 plugin tuple 讀取 options |
| `ProviderProfilePlugin()` | named | runtime hook placeholder，回傳 `{}` |

## 測試案例清單

### T-1：Profile 選擇優先順序（pickProfile）

| ID | GIVEN | WHEN | THEN |
|----|-------|------|------|
| T-1.1 | 無 option、無 `OPENCODE_PROVIDER_PROFILE` | `resolveProfile()` | active profile = `opencode`（預設） |
| T-1.2 | option `{ profile: "openai" }` + env = `copilot` | `resolveProfile({ profile: "openai" })` | option 優先 → `openai` |
| T-1.3 | 無 option + env = `anthropic` | `resolveProfile()` | 採用 env → `anthropic` |
| T-1.4 | option `{ profile: " openai " }`（含空白） | `resolveProfile({ profile: " openai " })` | trim 後 → `openai` |
| T-1.5 | 無 option + env = `claude` | `resolveProfile()` | 採用 env → `claude` |

### T-2：各 profile 的 model 對應（resolveProfile）

| ID | Profile | model | small_model | heavy（6 agents） |
|----|---------|-------|-------------|-------------------|
| T-2.1 | opencode | `opencode-go/gpt-6-luna#max` | `opencode-go/deepseek-v4.1-flash#max` | `opencode-go/claude-haiku-5-5#max` |
| T-2.2 | openai | `openai/gpt-6.2-sol#low` | `openai/gpt-6.1-terra#medium` | `openai/gpt-6.2-sol#medium` |
| T-2.3 | ~~google~~ | 已移除（Gemini profile 於 2026-11 移除，見下方「移除紀錄」） |
| T-2.4 | copilot | `github-copilot/claude-haiku-5.5#xhigh` | `github-copilot/gpt-6-luna#max` | `github-copilot/gpt-6.2-sol#medium` |
| T-2.5 | anthropic | `anthropic/claude-haiku-5-5#max` | `anthropic/claude-haiku-5-5#high` | `anthropic/claude-sonnet-5-6#high` |
| T-2.6 | claude | `claude-agent/sonnet#high` | `claude-agent/haiku#high` | `claude-agent/opus#high` |

> `#<variant>` 為 opencode 的 `provider/model#variant` 語法（effort 指定）；anthropic 的 haiku 同時需要 `max` 與 `high`，故以 variant 區分，而非 provider 預設值。
>
> `claude` 走 `claude-agent` provider（Claude Code），三層使用別名 `opus`／`sonnet`／`haiku`。別名由 Claude Code 解析成各家族目前的最新版，所以 profile 不寫死版本 ID，模型升級時不必改 repo。

### T-3：agent_overrides 對應

| ID | GIVEN | THEN |
|----|-------|------|
| T-3.1 | 任意 profile 的 `resolveProfile` | `design-evidence`、`business-analyst`、`system-designer`、`code-reviewer`、`team-lead`、`architect` 皆 = `heavy_model`（含 variant） |
| T-3.2 | 任意 profile 的 `resolveProfile` 與 `buildProfileConfig` | 小階層 agents（`verifier`、`test-engineer`、`tech-writer`）皆 = `small_model`（含 variant；`buildProfileConfig(...).agent.<name>.model` 同值），且 ≠ `heavy_model`、≠ `model`。沒設定模型的 subagent 會繼承父 session 的模型，所以必須明確釘住 |
| T-3.3 | anthropic | heavy agents = `anthropic/claude-sonnet-5-6#high`（最高） |
| T-3.4 | anthropic | `verifier` = `anthropic/claude-haiku-5-5#high`（最低） |
| T-3.5 | opencode | heavy agents = `opencode-go/claude-haiku-5-5#max`；`verifier` = `opencode-go/deepseek-v4.1-flash#max` |
| T-3.6 | 任意 profile 的 `resolveProfile` 與 `buildProfileConfig` | 中階層 agents（`uiux`、`frontend-dev`、`backend-dev`）皆 = `model`（預設／中等層級，含 variant；`buildProfileConfig(...).agent.<name>.model` 同值），且 ≠ `heavy_model`、≠ `small_model`。subagent 沒設定模型時會繼承父 session 的模型，無法保證落在中等層級，所以必須明確釘住 |
| T-3.7 | claude | 三層各用不同模型：heavy agents = `claude-agent/opus#high`（最高）、中階層 agents 與預設 `model` = `claude-agent/sonnet#high`（其次）、小階層 agents = `claude-agent/haiku#high`（最低） |
| T-3.8 | 任意 profile | `resolveProfile().agent_overrides` 與 `buildProfileConfig().agent` 的鍵集合都恰為 12 個被釘的 agent（heavy 6、中階 3、小階 3），同名 agent 的模型相同，且都是 `provider/model` 形式的非空字串。守衛「名單加了 agent、卻漏了對應模型，覆寫變成空物件、該 agent 靜默沿用父 session」這類漏改 |

三個層級與 agent 的對應（12 個）：

| 層級 | 使用的模型 | agents |
|------|-----------|--------|
| heavy（高階） | `heavy_model` | `design-evidence`、`business-analyst`、`system-designer`、`code-reviewer`、`team-lead`、`architect` |
| 中階 | `model` | `uiux`、`frontend-dev`、`backend-dev` |
| 小階 | `small_model` | `verifier`、`test-engineer`、`tech-writer` |

### T-4：buildProfileConfig 輸出結構

| ID | Profile | THEN |
|----|---------|------|
| T-4.1 | opencode | 有 `provider.opencode-go.models["deepseek-v4.1-flash"]`；`model` = `opencode-go/gpt-6-luna#max`；`agent` 含 12 個 overridden agents（heavy 6、中階 `uiux`／`frontend-dev`／`backend-dev`、小階 `verifier`／`test-engineer`／`tech-writer`） |
| T-4.6 | opencode | `provider.opencode-go.models` 不含 `gpt-6-luna` / `claude-haiku-5-5`（其 variant 由 opencode 內建 catalog 提供） |
| T-4.2 | ~~google~~ | 已移除 |
| T-4.3 | openai | 無 `provider` key（variant 由 opencode 內建 catalog 提供）；`model` / `small_model` 含 `#variant`；`agent` 含 12 個 overridden agents（heavy 6、中階 `uiux`／`frontend-dev`／`backend-dev`、小階 `verifier`／`test-engineer`／`tech-writer`） |
| T-4.4 | copilot | 無 `provider` key（variant 由 opencode 內建 catalog 提供）；`model` / `small_model` 含 `#variant`；`agent` 含 12 個 overridden agents（heavy 6、中階 `uiux`／`frontend-dev`／`backend-dev`、小階 `verifier`／`test-engineer`／`tech-writer`） |
| T-4.5 | anthropic | 無 `provider` key（variant 由 opencode 內建 catalog 提供）；`model` / `small_model` 含 `#variant`；`agent` 含 12 個 overridden agents（heavy 6、中階 `uiux`／`frontend-dev`／`backend-dev`、小階 `verifier`／`test-engineer`／`tech-writer`） |
| T-4.7 | claude | 無 `provider` key（`claude-agent` 的 effort variant 由 opencode 內建 catalog 提供）；`model` = `claude-agent/sonnet#high`、`small_model` = `claude-agent/haiku#high`；`agent` 含 12 個 overridden agents（heavy 6、中階 `uiux`／`frontend-dev`／`backend-dev`、小階 `verifier`／`test-engineer`／`tech-writer`） |

### T-5：reasoning effort variants 結構

| ID | THEN |
|----|------|
| T-5.1 | openai 的 `model` 為 `openai/gpt-6.2-sol#low`，`heavy_model` 為 `openai/gpt-6.2-sol#medium`，`small_model` 為 `openai/gpt-6.1-terra#medium`（variant 皆由 catalog 提供，無 provider 覆寫） |
| T-5.2 | openai 不再引用 `gpt-5.6-luna`；config 中不含 `gpt-5.6` 字樣 |
| T-5.3 | copilot 的 `model` 為 `github-copilot/claude-haiku-5.5#xhigh`，`heavy_model` 為 `github-copilot/gpt-6.2-sol#medium`，`small_model` 為 `github-copilot/gpt-6-luna#max`；config 不含 `gpt-5.6` 字樣，也不再引用 `gpt-6.1-sol` |
| T-5.4 | ~~google~~ | 已移除 |
| T-5.5 | opencode 的 `deepseek-v4.1-flash` variants 含 `low` / `high` / `max`，各對應 `{ reasoningEffort: <同名> }` |
| T-5.6 | opencode 的 `deepseek-v4.1-flash` `options.reasoningEffort` = `max`（預設） |
| T-5.7 | anthropic 的 `model` 為 `anthropic/claude-haiku-5-5#max`，`small_model` 為 `anthropic/claude-haiku-5-5#high`（`#` 後綴即 variant） |
| T-5.8 | ~~無 variant 的 profile（google）~~ | 已移除（現存所有 profile 皆使用 variant） |
| T-5.9 | opencode 的 `small_model` 為 `opencode-go/deepseek-v4.1-flash#max`；team-lead（heavy）為 `opencode-go/claude-haiku-5-5#max`；不再引用已下架的 `opencode-go/deepseek-v4-flash` |
| T-5.10 | claude 的所有模型引用（`model`、`small_model`、每個 overridden agent）都符合 `claude-agent/(opus\|sonnet\|haiku)#high`：只用 `claude-agent` provider 與別名，不含 `anthropic/` provider，也不寫死版本 ID |

### T-6：錯誤處理

| ID | GIVEN | WHEN | THEN |
|----|-------|------|------|
| T-6.1 | 未知 profile | `resolveProfile({ profile: "bogus" })` | 拋錯，訊息含 `"Must be one of: opencode, openai, copilot, anthropic, claude"` |

### T-7：readPluginOptions

| ID | GIVEN | WHEN | THEN |
|----|-------|------|------|
| T-7.1 | 暫存 config 含 tuple plugin `[".../provider-profile.mjs", { "profile": "openai" }]` | `readPluginOptions(tmpPath)` | 回傳 `{ profile: "openai" }` |
| T-7.2 | 暫存 config 無 provider-profile plugin | `readPluginOptions(tmpPath)` | 回傳 `{}` |
| T-7.3 | 暫存 config 為非法 JSON | `readPluginOptions(tmpPath)` | 回傳 `{}`（不拋錯） |
| T-7.4 | configPath 不存在 | `readPluginOptions(missingPath)` | 回傳 `{}`（不拋錯） |

### T-8：ProviderProfilePlugin placeholder

| ID | THEN |
|----|------|
| T-8.1 | `ProviderProfilePlugin()` 回傳 `{}` |

### T-9：來源同步守衛

| ID | THEN |
|----|------|
| T-9.1 | `plugins/provider-profile.mjs` 與 `.opencode/plugins/provider-profile.mjs` 內容完全一致 |

### T-10：plugin 路徑解析（opencode.json）

opencode 會把 `plugins/x.mjs` 這種普通相對路徑當成 npm 套件規格（會去執行 `git`/`npm install`，失敗時出現 `Plugin failed to load`）。
本地檔案必須寫成 `./plugins/x.mjs`，其路徑相對於**設定檔所在目錄**（即 `.opencode/`）。

| ID | GIVEN | THEN |
|----|-------|------|
| T-10.1 | 根目錄 `opencode.json` 的 `plugin` 陣列 | 含 `./plugins/provider-profile.mjs`，且不含不以 `./` 開頭的 `plugins/...` 路徑 |
| T-10.2 | `.opencode/opencode.json` 的 `plugin` 陣列 | 與根目錄 `opencode.json` 完全相同（mirror 一致） |
| T-10.3 | 以 `.opencode/opencode.json` 為基準解析 `./plugins/provider-profile.mjs` | 解析結果 `.opencode/plugins/provider-profile.mjs` 存在 |

（發現紀錄：2026-11-18，lighthouse 專案 `plugins/provider-profile.mjs` 載入失敗，ref `err_ccd4bf54`。）

### T-11：opencode.json 靜態後備模型

plugin 的 runtime hook 是 no-op，直接執行 `opencode`（不經 `moc`）時，用的是 `opencode.json` 的靜態 `model`、`small_model` 與 `agent.*.model`。靜態值指向不存在的模型時，opencode 不會報錯，而是靜默回退成預設模型（2026-12-22 以 `opencode run --agent verifier` 實測：不存在的 ID 與已下架的 `deepseek-v4-flash` 都回退成預設模型，有效的 `deepseek-v4.1-flash` 則照設定使用），錯誤不容易被發現，所以需要守衛。是否存在於 provider 的模型清單需要登入的 opencode，不在單元測試範圍；單元測試只守衛已知的壞值與兩份副本的一致性。

| ID | GIVEN | THEN |
|----|-------|------|
| T-11.1 | 根目錄 `opencode.json` | 不含 `deepseek-v4-flash`（該模型已不在 opencode-go 的清單與 models.dev；現行為 `deepseek-v4.1-flash`） |
| T-11.2 | 根目錄與 `.opencode/opencode.json` | `model`、`small_model` 與每個 `agent.*.model` 逐項相同（mirror 一致） |

## Out of Scope（明確排除）

- ❌ 真實 opencode 啟動與 config 載入（需 opencode binary + 已登入 provider）
- ❌ `variant_cycle` 快捷鍵在 TUI 的實際行為
- ❌ `reasoningEffort` 是否被 GitHub Copilot / OpenAI API 接受（需 live API call）
- ❌ `moc` launcher 的快取/轉發整合測試（見 `docs/specs/moc-standalone-launch/README.md`，案例 L-1～L-5）
- ❌ `claude-agent` 別名實際解析到哪個版本，以及 Claude Code 是否已登入（由 Claude Code 決定，別名會隨其更新）
- ❌ `anthropic` provider 的 `claude-sonnet-5-6` 是否存在於使用者帳號（該 provider 本機未連線；存在性以 models.dev 的公開目錄確認，見 `docs/specs/claude-profile-model-refresh/README.md`）

## 執行方式

```bash
npm test
# 等價於 node --test test/
```

## 移除紀錄

- **2026-11-18**：移除 `google` profile（Gemini）。原因：目前 opencode 的 Google API 金鑰回報 `API key not valid`，無法使用。
  - 受影響案例：T-1.3（改用 anthropic）、T-2.3、T-4.2、T-5.4、T-5.8（已移除）、T-6.1（訊息更新）、T-7.1（改用 openai）。
  - 同步移除：`bin/moc`、`bin/moc.js`、`bin/cli.js` 說明、`scripts/validate-role-flow.mjs`（改用 openai 驗證）、README 與 plugins/README。
  - 歷史 spec（`docs/specs/google-profile-model-refresh/` 等）保留為決策紀錄，不改寫。

## 新增紀錄

- **2026-12-22**：新增「中等層級」覆寫 `uiux`（UI/UX 審查 subagent），固定使用各 profile 的 `model`。原因：subagent 沒設定模型時會繼承父 session 的模型，無法保證不落在 heavy 或其他層級。
  - 新增案例：T-3.6。
  - 受影響案例：T-4.1、T-4.3、T-4.4、T-4.5（overridden agents 由 7 個改為 8 個）。
  - 同步更新：`plugins/provider-profile.mjs` 與 `.opencode/plugins/provider-profile.mjs`（T-9.1 守衛）、`scripts/validate-role-flow.mjs`、README 的層級說明。
  - 啟動路徑：plugin 的 runtime hook 是 no-op，分層只在 `moc`（`OPENCODE_CONFIG_CONTENT` = `node plugins/provider-profile.mjs`）啟動時生效；直接執行 `opencode` 用的是 `opencode.json` 的靜態 `model`。因此 `uiux` 也在 `opencode.json` 補上與 `design-evidence` 等相同的靜態後備（`opencode-go/deepseek-v4.1-flash`，支援圖片與工具）。靜態值不在單元測試範圍，以下列手動檢查代替。
  - 手動檢查（`opencode debug agents --standalone`，不需登入 provider）：以 `OPENCODE_PROVIDER_PROFILE=<profile> node plugins/provider-profile.mjs` 的輸出作為 `OPENCODE_CONFIG_CONTENT`，`uiux` 在四個 profile 分別解析為 `opencode-go/gpt-6-luna#max`、`openai/gpt-6.2-sol#low`、`github-copilot/claude-haiku-5.5#xhigh`、`anthropic/claude-haiku-5-5#max`，且 `mode`、`edit` 權限與 system prompt 與未設定時相同；不設定時為 `opencode-go/deepseek-v4.1-flash`。`frontend-dev` 等未列入覆寫的 agent 兩種情況都不設模型，沿用父 session。
- **2026-12-22（第二筆）**：新增 `claude` profile，並把三處模型換成同家族較新版本。詳見 `docs/specs/claude-profile-model-refresh/README.md`。
  - 新增案例：T-1.5、T-2.6、T-3.7、T-4.7、T-5.10、T-11.1、T-11.2。`moc` launcher 的 L-1.4、L-3.2、L-4.6、L-4.7、L-5.1、L-5.2 記在 `docs/specs/moc-standalone-launch/README.md`。
  - 受影響案例：T-2.4、T-3.1、T-5.3（copilot heavy `gpt-6.1-sol` → `gpt-6.2-sol`）；T-2.5、T-3.3（anthropic heavy `claude-sonnet-5-5` → `claude-sonnet-5-6`）；T-6.1（支援清單多一個 `claude`）；T-2、T-3.1、T-3.2、T-3.6 的逐 profile 迴圈自動涵蓋 `claude`。
  - 靜態後備：`opencode.json` 的 `small_model` 與 `verifier` 原指向不存在的 `opencode-go/deepseek-v4-flash`，改為 `deepseek-v4.1-flash`；以 T-11 守衛。實際行為沒有差別（opencode 會靜默回退成預設模型，而靜態設定的預設模型剛好也是 `deepseek-v4.1-flash`），但設定本身指向不存在的模型，預設模型一換就會悄悄變成別的模型。
  - 手動檢查：以 `OPENCODE_PROVIDER_PROFILE=<profile> node plugins/provider-profile.mjs` 的輸出作為 `OPENCODE_CONFIG_CONTENT`，在 `opencode debug agents --standalone` 確認 `claude`、`copilot`、`anthropic` 的 heavy、`uiux`、`verifier` 解析為預期的 provider、model 與 variant；再以 `opencode api model.list` 逐一確認每個模型引用與 variant 真的存在（opencode 對不存在的模型會靜默回退成預設模型，所以不能只看設定解析）。
- **2026-12-23**：替原本沒釘模型的四個 agent 釘層級（使用者確認：`frontend-dev`、`backend-dev` 中階，`test-engineer`、`tech-writer` 小階）。詳見 `docs/specs/agent-tier-pinning/README.md`。原因同上：沒設定模型的 subagent 會繼承父 session 的模型，由 `team-lead`（heavy）派工時會跟著用 heavy。
  - 新增案例：T-3.8。
  - 受影響案例：T-3.2（`verifier` → 小階層三個 agent）、T-3.6（`uiux` → 中階層三個 agent）、T-3.7、T-4.1、T-4.3、T-4.4、T-4.5、T-4.7（overridden agents 由 8 個改為 12 個）、T-5.10（claude 的模型引用由 10 個改為 14 個）。
  - 靜態後備：`opencode.json` 不動。這四個 agent 在直接執行 `opencode`（不經 `moc`）時仍沿用父 session 的模型，使用者可在 TUI 自行切換。
  - 手動檢查：以各 profile 的輸出作為 `OPENCODE_CONFIG_CONTENT`，`opencode debug agents --standalone` 確認 12 個 agent 的模型與 variant 符合層級，且沒有多出只有 `model` 的空殼 agent；再以 `opencode api model.list` 逐一確認模型引用存在。
