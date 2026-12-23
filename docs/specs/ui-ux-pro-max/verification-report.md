# UI-UX-PRO-MAX 驗證

`VER-001`～`VER-003` 是 2026-12 首次匯入（釘在 `1edeab8`）的紀錄；`VER-004` 起是 2026-12-22 更新至 `08bf7cb` 的紀錄。

| ID | 結果 | 證據 |
| --- | --- | --- |
| `VER-001` | 通過 | 與釘選上游內容一致（排除上游測試，另附 MIT 授權），兩處副本一致；npm dry run 包含匯入的全部檔案。 |
| `VER-002` | 通過 | `/api/skill` 指向本專案 `.opencode/skills/ui-ux-pro-max/SKILL.md`。在暫存目錄執行 `node bin/cli.js init` 後，Python 3 可查詢 UX 指南並產生可解析的 DTCG tokens JSON。 |
| `VER-003` | 通過 | `npm test`：50 通過；`npm run test:structure` 通過。 |
| `VER-004` | 通過 | 與上游 `08bf7cb` 逐檔 `diff -rq`：只多 `LICENSE`、少 `scripts/tests/`（43 檔，含 fixtures），其餘位元組相同；`LICENSE` 與上游根目錄 `LICENSE` 相同（兩個釘點之間沒有變動）。`skills/` 與 `.opencode/skills/` 逐檔相同（50 檔），兩處都沒有 symlink。`npm pack --dry-run`：283 檔，`skills/ui-ux-pro-max/` 50 檔，不含 `scripts/tests/`、`__pycache__`、`.pyc`。`skill.list` 將 `ui-ux-pro-max` 解析至本專案 `.opencode/skills/ui-ux-pro-max/SKILL.md`，frontmatter `name` 與目錄名相同。 |
| `VER-005` | 通過 | 上游測試套件（上游 CI 的指令 `python3 -m pytest .claude/skills`），在完整上游目錄（`.claude/skills`、`src`、`scripts`、`cli/assets`，以 sparse checkout 取得）上執行；從空目錄以 `python3 -I` 啟動，`sandbox-exec` 禁止網路，`HOME` 指向暫存目錄。新版 `08bf7cb`：608 passed、1 skipped、12,676 subtests passed（143 秒）；舊版 `1edeab8` 作為基準：407 passed、1 skipped、8,457 subtests passed（69 秒）。兩版的 skip 相同（`test_ime_composition.py`，原因是 quick reference 沒有隨腳本安裝）。測試對象是上游檔案，與 repo 副本位元組相同（`VER-004`），結果適用於副本。 |
| `VER-006` | 通過 | 在暫存消費端 `node bin/cli.js init` 後、`sandbox-exec` 禁止網路（對照組 `curl` exit 6）：`--domain ux --json` 與 `--stack react --json` 的 JSON 可解析；`--design-system` 輸出 65 行；`--tokens dtcg` 的 JSON 可解析；`--density 8 --format markdown` 的輸出提到 app-shell；`--preview --lang zh-Hant -o <dir>` 產生 `<html lang="zh-Hant">`，字型含 Noto Sans TC；`validate_data.py` exit 0，輸出 `OK: validated 12 domain files, 23 stack files, and ui-reasoning.csv`（與舊版相同）。同一組指令也對更新前的副本執行（用舊版三個 skill 組成的套件根目錄），差異只有預期的新行為：`--density 8` 舊版不提 app-shell；`--lang zh-Hant` 舊版沒有 CJK 字型；`--domain` 加 `--stack`、`--density` 沒有 `--design-system`、`--page` 沒有 `--persist`，新版 exit 2 並印出原因，舊版都 exit 0 默默忽略；`--design-system -n 5` 新版 exit 0 並在 stderr 註明忽略。 |
| `VER-007` | 通過 | 新增行掃描（以比對腳本計：`core.py` 241、`design_system.py` 417、`preview.py` 18、`search.py` 74、`validate_data.py` 1，共 751 行）：網路 API、子行程、刪檔或改權限、環境變數與家目錄、寫檔、URL 字面值皆 0 命中；另外 10 行命中的動態程式碼與網路類規則全是誤報（`re.compile(...)`，以及名為 `requests` 的區域變數與註解）。新增或修改的 99 列 stack 資料（`nuxt-ui` 新增 9 列、83 列的適用版本由 4.12.0 改為 4.13.3、1 列內容修改；其他三個 CSV 共改 7 列）：URL 的主機是 `ui.nuxt.com`（92）、`threejs.org`、`developer.apple.com`、`developer.android.com`，都在 `validate_data.py` 的網域清單中且該腳本 exit 0；`cdn.jsdelivr.net` 與 `cdnjs.cloudflare.com` 只出現在程式碼範例欄，舊資料已有；另有 `example.com` 與 `...` 佔位。指令式或憑證類關鍵字只命中 1 列，是 Three.js 的 `npm install three@0.185.1` 一般建議（Do／Don't 對照，Don't 是舊版 CDN 全域腳本）。`SKILL.md`、兩份 reference、`data-provenance.json`、`catalog-summary.json` 的差異已逐項閱讀：措辭與目錄、1 個來源網址、驗證日與條數，沒有新增要執行或下載的指示。`npm test`：54 通過、0 失敗；`npm run test:structure` 通過。 |

過程中處理兩件事：

- 第一次只匯出 `.claude/skills` 就跑上游測試，新舊兩版各有 6 與 5 個測試檔在收集階段出錯（找不到上游 repo 根目錄的 `src/`、`scripts/`、`cli/assets/`），與版本無關；補齊目錄後消失。
- 上游測試在暫存目錄寫出的 `__pycache__` 留在暫存目錄；repo 內沒有快取檔。

未驗：

- `core.py`（+242 行）與 `design_system.py`（+417 行）的新增邏輯沒有逐行審閱，只經掃描、上游測試與上面的煙霧測試。
- `--persist` 與 `--page` 寫檔路徑沒有在消費端執行，只經上游的 `test_persist_slug.py` 等測試涵蓋。
- 中文預覽只檢查了 HTML 標籤與字型名稱，沒有在瀏覽器渲染。
- 新增的 stack 資料內容正確性（例如 Nuxt UI 元件說明）沒有逐列比對各框架官方文件，只檢查結構與可疑內容。

未使用獨立 verifier 子代理，驗證皆為確定性的機械檢查，由主工作階段完成。未做瀏覽器預覽或 UI 實作驗證。
