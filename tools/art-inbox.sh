#!/usr/bin/env bash
# 小熊島美術投遞箱（Issue #155）：掃描 ~/Downloads/bear-island-inbox/ 並把美術檔歸位。
# 用法：tools/art-inbox.sh [--dry-run] [--inbox <path>] [--repo <path>]
set -euo pipefail
exec python3 "$(dirname "${BASH_SOURCE[0]}")/art-inbox.py" "$@"
