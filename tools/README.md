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

每次執行最多只派發 **編號最小** 的 1 張合格 Issue，並呼叫 `/home/caleb/.gemini/antigravity/bin/agentapi new-conversation` 在獨立 `git worktree` 開發後開 PR（**絕不直接修改 `main`、絕不自動 Merge**）。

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
