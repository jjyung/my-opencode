# BRAND-DESIGN-SYSTEM 驗證

`VER-001`～`VER-004` 是首次匯入（釘在 `1edeab8`）的紀錄；`VER-005` 起是 2026-12-22 更新至 `08bf7cb` 的紀錄。

| ID | 結果 | 證據 |
| --- | --- | --- |
| `VER-001` | 通過 | 與釘選上游 `1edeab8` 逐檔 `diff -rq`：`brand` 多 `LICENSE`、少 `scripts/tests/`（1 檔）；`design-system` 多 `LICENSE`、少 `scripts/tests/`（3 檔）；兩份 `LICENSE` 與上游根目錄 `LICENSE`（MIT，Copyright (c) 2024 Next Level Builder）逐位元相同。`skills/` 與 `.opencode/skills/` 逐檔相同（18 與 27 檔）。`npm pack --dry-run`：283 檔，`skills/brand/` 18、`skills/design-system/` 27，含兩份 `LICENSE`，不含 `scripts/tests/`、`__pycache__`、`.pyc`。 |
| `VER-002` | 通過 | `skill.list`：兩者都解析至本專案 `.opencode/skills/<name>/SKILL.md`，frontmatter `name` 與目錄名相同。在暫存消費端 `node bin/cli.js init` 後，以 `sandbox-exec` 禁止網路執行（對照組 `curl` exit 6，確認禁網生效）：`generate-tokens.cjs` 產出 3,698 bytes 的 CSS（`:root` ×3、96 行自訂屬性）；`validate-tokens.cjs` 對含 `#ff0000` 的 CSS exit 1 並列出硬編碼值；`search-slides.py` 的 JSON 可解析、`--context` 輸出 62 行；`fetch-background.py hero --json` exit 0 並輸出 Pexels 網址；`inject-brand-context.cjs --json` 的 JSON 可解析；`sync-brand-to-tokens.cjs` exit 0，產生 `assets/design-tokens.css` 與 `.json`，並經姊妹 skill 重新產生（確認 `.opencode/skills/` 版面下的相對路徑正確）；`validate-asset.cjs` 與 `slide-token-validator.py` 對刻意構造的壞檔 exit 1 並回報違規；`extract-colors.cjs --palette` exit 0。所有輸出都沒有 traceback。 |
| `VER-003` | 通過 | `grep` 式靜態掃描（兩個 skill 的 `scripts/`）：網路 API 0 命中（僅 `fetch-background.py` 以 `urllib.parse.quote` 組一個搜尋網址字串）；`eval`、`new Function`、`os.system`、`__import__` 0 命中；子行程只有兩處，`sync-brand-to-tokens.cjs` 的 `execFileSync('node', [...])` 與 `slide-token-validator.py` 的 `subprocess.run([sys.executable, ...])`，皆為固定參數、無 shell；寫入只有 `generate-tokens.cjs` 的 `-o` 檔與 `sync-brand-to-tokens.cjs` 的 `assets/design-tokens.*`。 |
| `VER-004` | 通過 | `npm test`：54 通過、0 失敗；`npm run test:structure` 通過。 |
| `VER-005` | 通過 | 與上游 `08bf7cb` 逐檔 `diff -rq`：`brand` 多 `LICENSE`、少 `scripts/tests/`（2 檔）；`design-system` 多 `LICENSE`、少 `scripts/tests/`（8 檔）；兩份 `LICENSE` 與上游根目錄 `LICENSE` 逐位元相同（根 `LICENSE` 在兩個釘點之間沒有變動）。`skills/` 與 `.opencode/skills/` 逐檔相同（18 與 27 檔），兩處都沒有 symlink。`npm pack --dry-run`：283 檔，`skills/brand/` 18、`skills/design-system/` 27，不含這兩個 skill 的 `scripts/tests/`、`__pycache__`、`.pyc`。`skill.list` 仍將兩者解析至本專案 `.opencode/skills/<name>/SKILL.md`。 |
| `VER-006` | 通過 | 上游自己的測試，在完整上游目錄（`.claude/skills`、`src`、`scripts`、`cli/assets`，以 sparse checkout 取得）上，從空目錄以 `python3 -I` 啟動，`sandbox-exec` 禁止網路、`HOME` 指向暫存目錄。只跑 `brand` 與 `design-system`：新版 `08bf7cb` 144 passed、11 subtests passed；舊版 `1edeab8` 基準 35 passed。上游 CI 的整套指令 `python3 -m pytest .claude/skills`：新版 608 passed、1 skipped；舊版 407 passed、1 skipped（skip 與這兩個 skill 無關）。測試對象是上游檔案，與 repo 副本位元組相同（`VER-005`），結果適用於副本。 |
| `VER-007` | 通過 | 暫存消費端、禁止網路，用更新前的三個 skill 組成的套件根目錄當基準，跑同一份煙霧腳本：全部步驟的 exit code 與輸出摘要相同，只有 `generate-tokens.cjs` 的輸出由 3,698 bytes／96 行自訂屬性增為 3,887 bytes／103 行，來自範本新增的 `card`、`secondary-foreground` token。另外在新版消費端執行：`generate-slide.py --demo` exit 0，寫出 `assets/designs/slides/demo-pitch-*.html`，其 tokens 連結解析到 `assets/design-tokens.css`（存在）；`generate-slide.py --json … --output out/deep/x.html` 的連結為 `../../assets/design-tokens.css`，同樣解析到該檔；`embed-tokens.cjs` 無參數、`--minimal`、`--style` 都 exit 0，從子目錄執行也能往上找到專案根目錄；在專案根目錄的輸出長度與舊版相同（`--minimal` 只有標頭註解，舊版也一樣，是既有行為）。 |
| `VER-008` | 通過 | 兩個 skill 的 9 個實質檔案差異已逐項閱讀。新增行掃描（7 個腳本共 251 行）：網路 API、子行程、刪檔或改權限、環境變數與家目錄、寫檔、URL 字面值皆 0 命中；`generate-slide.py` 新增的 `os`（`os.path.relpath` 算相對路徑）與 `urllib.parse.quote`（只做網址字串編碼）沒有 I/O。`npm test`：54 通過、0 失敗；`npm run test:structure` 通過。 |

過程中處理：

- 首次匯入：驗證時在 repo 內直接執行 `search-slides.py`，Python 在 `skills/design-system/scripts/` 產生了 `__pycache__`；已刪除，並在刪除後才取得 `VER-001` 的檔案數與封裝結果。先前對 `fetch-background.py` 的描述（「爬取 pexels.com」）不正確：它沒有任何網路呼叫，只輸出寫死的網址與 CSS，已更正於 README。
- 本次更新：比對新舊版時，我把新版煙霧測試在已有 `assets/` 的目錄上重跑第二次，`sync-brand-to-tokens.cjs` 因此 exit 1，一度像是退化。實際上新舊版都一樣：第二次起它拒絕覆寫既有 token 檔（`Refusing to create or replace token files … re-run with --force`），是覆寫保護；改用全新目錄比對後，新舊版一致（`VER-007`）。已把這個行為補進 README 的使用須知。
- 本次更新：上游測試在暫存目錄寫出的 `__pycache__` 留在暫存目錄；repo 內沒有快取檔。

未驗：

- `fetch-background.py` 輸出的 Pexels 圖片網址目前是否仍可存取。
- 沒有變動的腳本沿用首次匯入的 `grep` 式掃描，沒有逐行審閱；本次新增的 251 行與 9 個實質檔案的差異已逐項閱讀。兩個 `SKILL.md` 沒有變動，「Script Paths」等本專案採用的內容沿用首次匯入的檢查。
- `generate-slide.py` 只在消費端跑了 `--demo` 與一份只有標題頁的 JSON，其他版型（例如長條圖）只經上游測試；`validate-asset.cjs` 的尺寸檢查沒有用真實的 JPEG、GIF、WebP 檔在消費端跑，只經上游的 `test_validate_asset.py`。

未使用獨立 verifier 子代理，驗證皆為確定性的機械檢查，由主工作階段完成。
