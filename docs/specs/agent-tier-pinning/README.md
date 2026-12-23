# Feature: 替 frontend-dev / backend-dev / test-engineer / tech-writer 釘層級

把原本沒設定模型的四個 agent 釘到各 profile 的中階或小階，讓全部 12 個 agent 都有明確層級。

## 參照

- `docs/specs/provider-profile-tests/README.md`：測試計畫（新增 T-3.8；調整 T-3.2、T-3.6、T-3.7、T-4、T-5.10；2026-12-23 紀錄）
- `docs/specs/claude-profile-model-refresh/README.md`：前一輪。當時使用者選擇先不釘這四個
- `docs/specs/uiux-agent/README.md`：`uiux` 的中階釘選與原因

## Intake

| 欄位 | 值 |
|------|----|
| 需求 | 使用者「ok go」，同意替四個 agent 釘層級 |
| 來源 | 使用者（2026-12-23）。層級意向先前已提供；`tech-writer` 於同日確認照建議歸初階 |
| Owner | team-lead（單一領域：profile 設定，直接實作，未委派 subagent） |
| 狀態 | 已驗證（2026-12-23），尚未 commit |

## 為什麼要釘

沒設定模型的 subagent 會繼承父 session 的模型（`uiux` 的煙霧測試驗證過）。由 `team-lead`（heavy）派工時，這四個 agent 會跟著用 heavy，與預期的中階／初階不符，成本也較高。

## 層級

| 層級 | 使用的模型 | agents |
|------|-----------|--------|
| heavy | `heavy_model` | `design-evidence`、`business-analyst`、`system-designer`、`code-reviewer`、`team-lead`、`architect` |
| 中階 | `model` | `uiux`、**`frontend-dev`**、**`backend-dev`** |
| 小階 | `small_model` | `verifier`、**`test-engineer`**、**`tech-writer`** |

粗體為本次新增。各 profile 的結果：

| Profile | 中階（`frontend-dev`、`backend-dev`） | 小階（`test-engineer`、`tech-writer`） |
|---------|------|------|
| `opencode` | `opencode-go/gpt-6-luna#max` | `opencode-go/deepseek-v4.1-flash#max` |
| `openai` | `openai/gpt-6.2-sol#low` | `openai/gpt-6.1-terra#medium` |
| `copilot` | `github-copilot/claude-haiku-5.5#xhigh` | `github-copilot/gpt-6-luna#max` |
| `anthropic` | `anthropic/claude-haiku-5-5#max` | `anthropic/claude-haiku-5-5#high` |
| `claude` | `claude-agent/sonnet#high` | `claude-agent/haiku#high` |

層級依據是使用者的規則：依規劃撰寫者用初階，做設計者用中階以上。

- `frontend-dev`、`backend-dev`：依已核准的合約實作，中階（使用者先前提供的意向）。
- `test-engineer`：初階（同上）。
- `tech-writer`：prompt 是依現有程式碼與既有慣例寫文件、不做設計（ADR 歸 `architect`），歸初階。使用者於 2026-12-23 確認照此建議。風險是「寫 why」需要推斷意圖；若它的註解只複述 what，再升中階。

## 取捨

- **派工時的行為改變**：由 `team-lead` 派出的實作 agent，原本跟著用 heavy，現在用中階。`copilot` 與 `anthropic` profile 的中階是 haiku 系列（沿用該 profile 既有的「預設 implementation agents」設計，沒有新增模型）。要讓實作 agent 用更強的模型，改 profile 的 `model`，而不是不釘。
- **在 TUI 手動換模型**：經 `moc` 啟動後，這四個 agent 不再跟著使用者在 TUI 選的模型，而是固定在層級上。
- **靜態 `opencode.json` 不動**：直接執行 `opencode`（不經 `moc`）時，這四個 agent 仍沿用目前 session 的模型。`team-lead` 在靜態設定裡本來就沒有釘模型，原因相同。

## 實作

`plugins/provider-profile.mjs`：

- `MID_AGENTS` 加入 `frontend-dev`、`backend-dev`；新增 `SMALL_AGENTS`（`verifier`、`test-engineer`、`tech-writer`）。
- `resolveProfile` 的 `agent_overrides` 改由三份名單產生，取代原本手寫的物件。原本 `buildProfileConfig` 的名單與 `agent_overrides` 的物件是兩份各自維護的清單，名單加了 agent 卻漏了物件，覆寫會變成空物件，該 agent 靜默沿用父 session。T-3.8 守衛這點。
- 各 profile 區塊的 `small` 註解補上 `tests / docs`。

## 異動檔案

| 檔案 | 異動 |
|------|------|
| `plugins/provider-profile.mjs`、`.opencode/plugins/provider-profile.mjs` | 如上（兩份內容必須一致，T-9.1） |
| `test/provider-profile.test.mjs` | 依測試計畫新增與調整 |
| `docs/specs/provider-profile-tests/README.md` | 測試計畫與 2026-12-23 紀錄 |
| `README.md`、`plugins/README.md` | 三層級與 agent 對應 |
| `docs/specs/uiux-agent/README.md`、`docs/specs/claude-profile-model-refresh/README.md` | 移除過時的「這四個沒釘」敘述 |

`opencode.json` 與 `scripts/validate-role-flow.mjs` 沒有修改。

## 驗證（2026-12-23）

| 檢查 | 結果 |
|------|------|
| 紅燈：新測試對尚未修改的 plugin | `provider-profile.test.mjs` 54 項中 22 項失敗（T-3.2、T-3.6、T-3.8 各 5 個 profile，T-3.7，T-4 五個，T-5.10），其餘 32 項通過 |
| 綠燈 | `npm test` 75/75（原 70 + T-3.8 的 5 個）；`npm run test:structure` 通過 |
| opencode 解析設定（`opencode debug agents --standalone`，以各 profile 的輸出作為 `OPENCODE_CONFIG_CONTENT`） | 五個 profile 都是：heavy 6 個、中階 3 個、小階 3 個，各層級內所有 agent 解析到同一個 `provider/model#variant`，與上表一致 |
| 沒有多出空殼 agent | 加與不加 profile 時，agent 名稱集合相同（22 個，含內建） |
| 模型是否存在 | 每個 profile 引用三個不同的模型，以最新的 `opencode api model.list` 逐一對照：已連線 provider 的 12 個引用全部存在且 variant 有效，0 項缺失；`anthropic` 的 3 個因 provider 未連線，無法在本機驗證 |

## 未驗證

- 沒有用這些 agent 實際跑一輪（沒有對任何模型發請求）。確認的是設定解析與模型目錄。
- `anthropic` profile 的模型因 provider 未連線，無法在本機驗證。
