# my-opencode

為 [opencode](https://opencode.ai) 生態打造的高品質開發流程 skill 與 agents 集合。

> 參考業界知名 agentic coding repo 的設計哲學，提煉出一套符合 opencode 架構的模組化、可組合的開發技能包。

---

## 快速安裝（npm）

```bash
# 在專案中安裝（產生 .opencode/，並提供 moc launcher）
npm install my-opencode

# 或只初始化 .opencode/
npx my-opencode init

# 安裝到指定專案
npx my-opencode init ./my-project

# 覆寫既有檔案（升級用）
npx my-opencode init --force
```

這會在你的專案下建立 `.opencode/`，包含 `skills/`、`agents/`、`plugins/`、`opencode.json`。

opencode 會自動發現 `.opencode/opencode.json`，無需額外設定。

### 升級到最新版

```bash
# 1. 更新 npm 套件
npm install my-opencode@latest

# 2. 覆寫既有 .opencode/ 檔案（預設會跳過已存在檔案）
npx my-opencode init --force
```

> ⚠️ `init` 預設「已存在就跳過」以保護你客製化的檔案。
> `--force`（alias `-f` / `--overwrite`）才會覆寫 skills/agents/plugins/opencode.json。
> 若只想保留自己改過的 `opencode.json`，可先備份再執行 `--force`。

---

### 本地開發（git clone）

如果直接 clone 本 repo 做開發或試用：

```bash
git clone https://github.com/jjyung/my-opencode.git
cd my-opencode
npm link    # 將 bin/moc 註冊到 PATH，讓 moc 指令全域可用
```

`npm link` 完成後，`moc` 即可在任何目錄使用。
新的 npm bin 入口是跨平台的 `bin/moc.js`；repo 內仍保留 `bin/moc` 給直接 shell 執行情境使用。

---

安裝完成後，`moc` 會成為主要入口：

```bash
moc               # 預設 opencode profile
moc openai        # 切到 OpenAI profile
moc copilot       # 切到 Copilot profile
moc claude        # 切到 Claude Code（claude-agent）profile
moc --help        # 透明轉發到 opencode --help
```

Windows（cmd、PowerShell）現在也支援直接執行 `moc`；npm 會自動建立對應 shim，無需額外安裝 `.cmd` 或 `.ps1` 檔案。

其他指令：

```bash
npx my-opencode list    # 列出可用 skills 與 agents
npx my-opencode help    # 顯示說明
```

## Provider Profile 切換

內建 `provider-profile` plugin / resolver，主要透過 `moc` 切換整套模型配置。

支援值：`opencode`（預設）、`openai`、`copilot`、`anthropic`、`claude`

| Profile | Primary / heavy | Small / verifier |
|---------|------------------|------------------|
| `opencode` | model：`opencode-go/gpt-6-luna#max`；heavy：`opencode-go/claude-haiku-5-5#max` | `opencode-go/deepseek-v4.1-flash#max` |
| `openai` | heavy：`openai/gpt-6.2-sol#medium`；model：`openai/gpt-6.2-sol#low` | `openai/gpt-6.1-terra#medium` |
| `copilot` | heavy：`github-copilot/gpt-6.2-sol#medium`；model：`github-copilot/claude-haiku-5.5#xhigh` | `github-copilot/gpt-6-luna#max` |
| `anthropic` | heavy：`anthropic/claude-sonnet-5-6#high`；default：`anthropic/claude-haiku-5-5#max` | `anthropic/claude-haiku-5-5#high` |
| `claude` | heavy：`claude-agent/opus#high`；model：`claude-agent/sonnet#high` | `claude-agent/haiku#high` |

> 💡 `anthropic` profile 以 `#variant` 指定 effort（opencode 的 `provider/model#variant` 語法）：
> heavy agents（SA / SD / reviewer / team-lead / architect）用 `sonnet-5-6#high`（最高）；
> 其餘 implementation agents 預設 `haiku-5-5#max`（其次）；verifier / test-engineer / tech-writer 與 title 用 `haiku-5-5#high`（最低）。
>
> 💡 `opencode` profile 全部使用 `max` effort：預設 implementation agents 用 `gpt-6-luna#max`；heavy agents（SA / SD / reviewer / team-lead / architect）用 `claude-haiku-5-5#max`；verifier / test-engineer / tech-writer 與 title 用 `deepseek-v4.1-flash#max`（最輕量）。
> `deepseek-v4.1-flash` 的 effort 可在 opencode 內用 `variant_cycle` 快捷鍵循環切換（low / high / max）。
>
> 💡 `openai` profile 以 `#variant` 指定 effort：heavy agents（SA / SD / reviewer / team-lead / architect）用 `gpt-6.2-sol#medium`（最高）；
> 其餘 implementation agents 預設 `gpt-6.2-sol#low`（其次）；verifier / test-engineer / tech-writer 與 title 用 `gpt-6.1-terra#medium`（最低）。
>
> 💡 `copilot` profile 以 `#variant` 指定 effort：heavy agents（SA / SD / reviewer / team-lead / architect）用 `gpt-6.2-sol#medium`（最高）；
> 其餘 implementation agents 預設 `claude-haiku-5.5#xhigh`（其次）；verifier / test-engineer / tech-writer 與 title 用 `gpt-6-luna#max`（最低）。
>
> 💡 `claude` profile 走 `claude-agent` provider（Claude Code），三層用別名 `opus` / `sonnet` / `haiku`，以 `#variant` 指定 effort：
> heavy agents（SA / SD / reviewer / team-lead / architect）用 `opus#high`（最高）；
> 其餘 implementation agents 預設 `sonnet#high`（其次）；verifier / test-engineer / tech-writer 與 title 用 `haiku#high`（最低）。
> 別名由 Claude Code 解析成各家族目前的最新版（2026-12 為 Opus 5.5 / Sonnet 5.5 / Haiku 5.5），模型升級時不必改 repo。
>
> 💡 plugin 把 12 個 agent 明確釘在三個層級。沒設定模型的 subagent 會繼承父 session 的模型，由 `team-lead` 派工時就會跟著用 heavy，所以必須明確釘住：
>
> - heavy：`design-evidence`、`business-analyst`、`system-designer`、`code-reviewer`、`team-lead`、`architect`
> - 中階（各 profile 的 `model`）：`uiux`、`frontend-dev`、`backend-dev`
> - 小階（各 profile 的 `small_model`）：`verifier`、`test-engineer`、`tech-writer`
>
> 分層只在透過 `moc` 啟動時生效。直接執行 `opencode` 時改用 `opencode.json` 的靜態設定：`team-lead`、`frontend-dev`、`backend-dev`、`test-engineer`、`tech-writer` 沒有設定模型，沿用目前 session 的模型；其餘用靜態後備 `opencode-go/deepseek-v4.1-flash`。

```bash
# 預設 profile（opencode）
moc

# 切到 OpenAI
moc openai

# 切到 Anthropic
moc anthropic

# 切到 Claude Code（claude-agent）
moc claude

# 轉發額外參數
moc openai --list-agents
```

`moc` 會在目前工作目錄尋找 `.opencode/plugins/provider-profile.mjs` 與 `.opencode/opencode.json`。
對 `opencode` / `openai` / `copilot` / `anthropic` / `claude` 這五個 profile，會把產生出的 `OPENCODE_CONFIG_CONTENT` 快取到 `.opencode/cache/provider-profile/`；只要 profile、plugin mtime、config mtime 都沒變，就直接重用快取，不再重新跑 Node。若 plugin 缺失，則會警告並回退為 plain `opencode`。

若你直接用 repo 內的 `bin/moc`，仍會走既有 POSIX shell launcher；透過 npm 安裝、`npm link`、`npx` 取得的 `moc` 則會走跨平台的 `bin/moc.js`。

若要在 script 中直接使用環境變數，也可以：

```bash
OPENCODE_PROVIDER_PROFILE=openai \
OPENCODE_CONFIG_CONTENT="$(node .opencode/plugins/provider-profile.mjs)" \
opencode
```

如果想固定專案 profile，可把 `.opencode/opencode.json` 的 plugin 設定改成 tuple：

```json
{
  "plugin": [
    ["./plugins/provider-profile.mjs", { "profile": "openai" }]
  ]
}
```

此 tuple 會覆寫 `OPENCODE_PROVIDER_PROFILE`。

## Evidence-First Development

新功能依序經過 Design Evidence、SA、SD、Frontend/Backend slices、Review、Verify 與 UI/UX Review：

```text
Design Evidence → Business Requirements → Technical Design
                                      ├→ Frontend slice
                                      └→ Backend slice
                                               ↓
                                      Review → QA / Verify → UI/UX Review
```

`verifier` 只驗功能面（對契約判 pass／fail）；與設計的差距、響應式品質、互動與無障礙細節交給 `uiux`，產出 `UX-*`（必修／延後／範圍外）。兩者互不簽收，必修範圍由需求方確認。

可用的專用 commands：

```text
/evidence           # 建立 evidence-pack.md
/business-spec      # 建立 SA business-requirements.md
/technical-design   # 建立 SD technical/frontend/backend contracts
/frontend           # 實作 frontend slice
/backend            # 實作 backend slice
/verify             # 執行四層功能 QA 與機械驗證
/uiux               # 比對設計差距，產出 uiux-review.md（UX-*）
```

每個 feature 的持久文件位於 `docs/specs/<feature>/`，使用 `EVID-*`、`BR-*`、`API-*`、`DATA-*`、`AC-*`、`VER-*` 互相追蹤。Screenshot-only 或 wireframe-only 輸入必須標成 `prototype`，不可直接視為 implementation-ready。

### 發布（維護者專用）

#### Token 設定

發布前需要建立一個 **Access Token**（繞過 2FA）：

1. 到 https://www.npmjs.com/settings/~/tokens
2. Generate New Token → Granular Access Token
3. 勾選 bypass two-factor authentication
4. 設定 Read and Write 權限
5. 將產生的 token 寫入專案 `.npmrc`：

```bash
echo "//registry.npmjs.org/:_authToken=npm_xxxxxxxxxxxx" > .npmrc
```

> ⚠️ `.npmrc` 已加入 `.gitignore`，不會被 commit。

#### 發布指令

```bash
npm publish
```

---

## 靈感來源

| 專案 | Stars | 核心啟發 |
|------|-------|----------|
| [affaan-m/everything-claude-code](https://github.com/affaan-m/everything-claude-code) | 170K+ | 超大型 skill 生態系統，40+ skill 模組，跨平台設計 |
| [Yeachan-Heo/oh-my-claudecode](https://github.com/Yeachan-Heo/oh-my-claudecode) | 31K+ | 多 agent 編排模式（Team / Autopilot / Pipeline），plan→prd→exec→verify→fix 流程 |
| [wshobson/agents](https://github.com/wshobson/agents) | 35K+ | 185+ 專用 agent、153 skill、單一職責 plugin 架構 |
| [alirezarezvani/claude-skills](https://github.com/alirezarezvani/claude-skills) | 15K+ | 313+ skill 跨 12 種 AI 編碼工具，零依賴 Python 工具 |
| [coleam00/second-brain-skills](https://github.com/coleam00/second-brain-skills) | 700+ | 漸進式上下文揭露（progressive disclosure）哲學 |
| [coleam00/your-claude-engineer](https://github.com/coleam00/your-claude-engineer) | 125+ | 多 agent 編排 + MCP 工具閘道整合 |
| [cablate/claude-code-research](https://github.com/cablate/claude-code-research) | 130+ | Claude Code 內部機制逆向分析，75 份 deep-dive 報告 |

---

## 本地參考原始碼

`ref/` 下以 `git submodule` 追蹤上述專案的原始碼，方便快速瀏覽、對照設計：

```
ref/
├── everything-claude-code/   → affaan-m/everything-claude-code
├── oh-my-claudecode/         → Yeachan-Heo/oh-my-claudecode
├── wshobson-agents/          → wshobson/agents
├── claude-skills/            → alirezarezvani/claude-skills
├── second-brain-skills/      → coleam00/second-brain-skills
└── claude-code-research/     → cablate/claude-code-research
```

**同步到最新：**
```bash
git submodule update --remote --merge
```

**首次 clone 本專案：**
```bash
git clone --recurse-submodules <repo-url>
# 或事後初始化
git submodule update --init --recursive
```

---

## 目標

1. **提煉通用流程** — 從上述專案中萃取「開發者真正需要的」工作流程模式，轉化為 opencode skill
2. **Evidence-First** — 先將設計輸入整理為有來源的 Evidence Pack，再由 SA／SD 形成持久契約，支援前後端平行開發
3. **模組化設計** — 每個 skill 單一職責、可組合、可替換，避免大而全的 monolith
4. **opencode 原生** — 充分利用 opencode 的 skill/subagent/permission/MCP 機制，而非直接移植他廠格式
5. **團隊協作就緒** — 支援 adr → contract → code → review → verify → deploy 的完整開發生命週期

---

## 結構規劃

```
my-opencode/
├── ref/                     # 參考專案（git submodule）
│   ├── everything-claude-code/
│   ├── oh-my-claudecode/
│   ├── wshobson-agents/
│   ├── claude-skills/
│   ├── second-brain-skills/
│   └── claude-code-research/
├── docs/                    # 探索記錄與設計文件
│   ├── references/          # 各 repo 分析筆記（6 份）
│   ├── patterns.md          # 跨 repo 可複用模式
│   └── design-decisions.md  # opencode 生態取捨
├── skills/                  # opencode skill（單一職責）
│   ├── adr/                 # [done] ADR：架構決策記錄
│   ├── dev-flow/            # [done] 開發流程：evidence → SA → SD → code → verify
│   ├── design-evidence/     # [new] Design Evidence Pack 規範
│   ├── pr-review/           # [done] PR 審查：5 維度分析
│   ├── test-gen/            # [done] 測試生成：框架偵測 + 多語言模式
│   ├── orchestrate/          # [done] 多 agent 編排：分解、平行派送、綜合
│   └── docs-gen/             # [done] 文件生成：註解、API、README、ADR
├── agents/                  # 組合多個 skill 的完整 agent
│   ├── architect.md         # [new] 架構師 agent（ADR 產生）
│   ├── design-evidence.md   # Design Evidence Pack 萃取
│   ├── business-analyst.md  # SA 業務需求與 acceptance intent
│   ├── system-designer.md   # SD 技術設計與角色契約
│   ├── frontend-dev.md      # Frontend slice 實作
│   ├── backend-dev.md       # Backend slice 實作
│   ├── verifier.md          # 驗證 agent（唯讀+Bash）
│   ├── code-reviewer.md     # 程式碼審查 agent（唯讀）
│   ├── uiux.md              # UI/UX 設計差距審查 agent（唯讀＋審查報告）
│   ├── test-engineer.md     # 測試工程師 agent（讀寫）
│   ├── tech-writer.md       # 技術文件 agent（讀寫）
│   └── team-lead.md         # 技術主管 agent（多 agent 交響樂指揮）
├── CONTRIBUTING.md          # 貢獻指南
├── LICENSE                  # MIT License
├── opencode.json            # opencode 整合設定：agent + command + skill 註冊
├── plugins/                 # opencode plugin（保留）
└── templates/               # skill / agent 建立範本
```

---

## 關鍵設計原則

- **Progressive Disclosure** — 初期只載入必要 context，深入時才揭露細節
- **Single Responsibility** — 每個 skill 只做一件事，做好
- **Model Agnostic** — 不綁定特定模型，支援 opencode 支援的所有 LLM
- **Zero Heavy Dependency** — 盡量使用 stdlib / 現有工具，避免非必要的 npm/pip 依賴
- **可測試** — 每個 skill 附帶測試場景（eval set），可用 opencode eval 驗證

---

## 現狀

- [x] 專案初始化
- [x] ref/ 參考專案 submodule（6 個）
- [x] docs/ 探索紀錄（6 份 notes + patterns.md + design-decisions.md）
- [x] skill: adr（架構決策記錄，Michael Nygard 輕量格式）
- [x] skill: dev-flow（開發流程，含 evidence → SA → SD → role contracts → code → verify）
- [x] skill: design-evidence（設計輸入、信心與 traceability）
- [x] agents: design-evidence, business-analyst, system-designer, frontend-dev, backend-dev, verifier, code-reviewer, uiux, test-engineer, team-lead, architect
- [x] skill: pr-review（PR 審查，含 5 維度分析 + 安全檢查表）
- [x] skill: test-gen（測試生成，含框架偵測 + 多語言測試模式）
- [x] skill: orchestrate（多 agent 編排）
- [x] skill: docs-gen（文件生成，含多語言註解風格 + ADR/CHANGELOG 範本）
- [x] agent: tech-writer
- [x] opencode.json 整合設定（含 12 個 agent + 12 個 command）
- [x] CONTRIBUTING.md / LICENSE / plugins / templates
- [ ] 自我驗證：用本工具跑自己的開發流程

---

## 授權

MIT
