# Bear Island Auto-Dev Watcher（Issue #6）

本目錄提供每 10 分鐘自動巡檢 GitHub Issue 並交由本機 Antigravity 在隔離分支實作、測試、開 PR 的工具與範本。

## 檔案說明

- `tools/auto-dev-watch.sh`：輪詢主腳本
- `tools/examples/bear-island-auto-dev.service` / `.timer`：Linux `systemd --user` 每 10 分鐘定時器範本
- `tools/examples/bear-island-auto-dev.cron`：傳統 `crontab` 範本

## 接單條件（必須同時成立，缺一不接）

1. Issue 狀態為 `open`
2. 作者為 `wucaleb`
3. 具備 `auto-dev` 標籤
4. 本機狀態檔（`~/.local/state/bear-island-auto-dev/processed.json`）尚未記錄已派發
5. 目前開啟中的 PR 尚未連結該 Issue（如 `#N` 或 `issue-N`）
6. **目前沒有任何開啟中（未合併／未關閉）且對應 `auto-dev` Issue 的 PR**（PR title/body/head ref 含該 `auto-dev` Issue 編號，或 head ref 為 `issue-<num>` 形式；只要前一張 `auto-dev` PR 仍開著，本輪會等待並於 log 寫明等待哪張 PR，不接下一張新 Issue，避免分支衝突）

每次執行最多只派發 **編號最小** 的 1 張合格 Issue，並呼叫 `/home/caleb/.gemini/antigravity/bin/agentapi new-conversation` 在獨立 `git worktree` 開發後開 PR（**絕不直接修改 `main`、絕不繞過 CI 硬合併**）。若因既有 `auto-dev` PR 未合併而等待，`--dry-run` 也會印出等待原因且不假裝派發。

## PR 自動合併流程（Auto-Merge）

1. Worker 完成驗證並開出 PR 後，會執行 `bear-island-gh auto-merge <PR 編號或網址>`，透過本機既有 Token（`~/.config/bear-island-bot/token`）呼叫 GitHub API 啟用 auto-merge（僅採 merge commit，不使用 squash 或 rebase），待 CI 全數通過後由 GitHub 自動合併進 `main`。
2. 若 `bear-island-gh auto-merge` 失敗（例如 PAT 權限不足、repo 尚未開啟 Allow auto-merge 或 Ruleset / 分支保護條件未符合），不會硬合併也不會直推 `main`，而是保持 PR 開啟並在 PR 留言寫明失敗原因，留待人工處理。

## 安全規範

- 腳本只讀取本機既有的最小權限 Token 檔（`~/.config/bear-island-bot/token`，強制 `0600`），**不把任何 Token 寫入腳本、命令列參數或 log**。
- 狀態與 log 皆保存在 repo 之外的 `~/.local/state/bear-island-auto-dev/`，不會污染工作區。

## 常用指令

```bash
# Dry-run 預覽會接哪張單（不寫狀態檔、不開分支、不開 PR）
./tools/auto-dev-watch.sh --dry-run --verbose

# 若某張單需重跑，可手動移除狀態紀錄
./tools/auto-dev-watch.sh --reset 7
```

## 啟用 10 分鐘排程（二選一）

- **方式 A（Antigravity Automations Dashboard）**：使用預設的排程設定（每 10 分鐘透過 `bear-island-gh pending --label auto-dev` 接單）。
- **方式 B（Linux `systemd --user` Timer）**：
  ```bash
  mkdir -p ~/.config/systemd/user
  cp tools/examples/bear-island-auto-dev.service tools/examples/bear-island-auto-dev.timer ~/.config/systemd/user/
  systemctl --user daemon-reload
  systemctl --user enable --now bear-island-auto-dev.timer
  ```
  電腦關機或休眠時不會觸發；未合併的 `auto-dev` Issue 會留在 GitHub，開機後下一次輪詢再接手。

# 美術投遞箱 Art Inbox（Issue #155）

下載的美術檔不用再手動找專案資料夾：丟進固定投遞箱 `~/Downloads/bear-island-inbox/`（不存在時工具會自動建立），再執行：

```bash
tools/art-inbox.sh --dry-run   # 先看預計動作，不搬移任何檔案
tools/art-inbox.sh             # 實際歸位
```

歸位規則：

| 投遞箱內的檔案 | 去向 |
| --- | --- |
| 與 `assets/interiors/` 既有檔案同名的圖片（例如 `clothing-shop.webp`） | 覆蓋該檔；舊檔先備份到 `投遞箱/backup/<時間戳>/` |
| 檔名含 `-sheet` 的圖片（素材表） | `assets/incoming/` |
| `.zip` | 安全檢查後解壓到 `assets/incoming/<zip 名稱>/`，原 zip 移到 `投遞箱/processed/<時間戳>/` |
| 其他檔案、資料夾、符號連結 | 留在原地，log 說明原因 |

安全：只搬移投遞箱內的檔案；覆蓋前一律備份；zip 內含絕對路徑、`../` 或符號連結時整包拒絕；解壓檔不保留執行權限；不執行任何下載內容；不 commit、不 push、不開 Issue。若 `assets/interiors/` 有新圖，log 會提示下一步可開接入單。

可用 `--inbox <路徑>`、`--repo <路徑>`（或環境變數 `BEAR_ISLAND_ART_INBOX`、`BEAR_ISLAND_REPO_DIR`）覆寫預設位置。測試：`node tests/art-inbox.mjs`（已納入 CI）。
