#!/usr/bin/env python3
"""Bear Island 美術投遞箱（Issue #155）。

掃描固定投遞箱（預設 ~/Downloads/bear-island-inbox/），依檔名規則把美術檔歸位：

- 與 assets/interiors/ 既有檔案同名的圖片 → 覆蓋該檔（舊檔先備份到投遞箱 backup/<時間戳>/）。
- 檔名含 "-sheet" 的圖片（素材表） → assets/incoming/。
- .zip → 安全檢查後解壓到 assets/incoming/<zip 名稱>/；原 zip 移到投遞箱 processed/<時間戳>/。
- 其他檔案一律留在原地，並在 log 說明原因。

安全原則：只搬移投遞箱內的檔案；覆蓋前備份；zip 內絕對路徑、../、符號連結一律拒絕整包；
不執行任何下載內容；不 commit、不 push、不開 Issue。
"""

from __future__ import annotations

import argparse
import datetime as _dt
import os
import shutil
import stat
import sys
import zipfile
from pathlib import Path, PurePosixPath

IMAGE_EXTS = {".webp", ".png", ".jpg", ".jpeg"}
RESERVED_DIRS = {"backup", "processed"}
MAX_ZIP_ENTRIES = 2000
MAX_ZIP_TOTAL_BYTES = 512 * 1024 * 1024


class Inbox:
    def __init__(self, inbox: Path, repo: Path, dry_run: bool, stamp: str):
        self.inbox = inbox
        self.repo = repo
        self.dry_run = dry_run
        self.stamp = stamp
        self.interiors = repo / "assets" / "interiors"
        self.incoming = repo / "assets" / "incoming"
        self.backup_dir = inbox / "backup" / stamp
        self.processed_dir = inbox / "processed" / stamp
        self.updated_interiors: list[str] = []
        self.moved = 0
        self.skipped = 0
        self.rejected = 0

    def log(self, msg: str) -> None:
        prefix = "[dry-run] " if self.dry_run else ""
        print(f"{prefix}{msg}", flush=True)

    def rel(self, p: Path) -> str:
        for base, label in ((self.repo, ""), (self.inbox, "inbox/")):
            try:
                return label + str(p.relative_to(base))
            except ValueError:
                continue
        return str(p)

    # ---- 基本動作 -------------------------------------------------------
    def backup(self, target: Path) -> None:
        if not target.exists():
            return
        dest = self.backup_dir / self.rel(target).replace(os.sep, "__")
        self.log(f"  備份舊檔 {self.rel(target)} → {self.rel(dest)}")
        if not self.dry_run:
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(target, dest)

    def place(self, src: Path, target: Path) -> None:
        self.backup(target)
        self.log(f"歸位 {src.name} → {self.rel(target)}")
        if not self.dry_run:
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(str(src), str(target))
        self.moved += 1

    # ---- zip ------------------------------------------------------------
    def check_zip(self, zf: zipfile.ZipFile) -> str | None:
        infos = zf.infolist()
        if len(infos) > MAX_ZIP_ENTRIES:
            return f"檔案數 {len(infos)} 超過上限 {MAX_ZIP_ENTRIES}"
        total = 0
        for info in infos:
            name = info.filename
            if "\\" in name:
                return f"含反斜線路徑：{name}"
            pp = PurePosixPath(name)
            if pp.is_absolute() or (pp.parts and pp.parts[0].endswith(":")):
                return f"含絕對路徑：{name}"
            if ".." in pp.parts:
                return f"含路徑穿越（..）：{name}"
            mode = (info.external_attr >> 16) & 0xFFFF
            if stat.S_ISLNK(mode):
                return f"含符號連結：{name}"
            total += info.file_size
        if total > MAX_ZIP_TOTAL_BYTES:
            return "解壓後總大小超過上限"
        return None

    def handle_zip(self, src: Path) -> None:
        try:
            zf = zipfile.ZipFile(src)
        except zipfile.BadZipFile:
            self.log(f"略過 {src.name}：不是有效的 zip，留在原地")
            self.rejected += 1
            return
        with zf:
            reason = self.check_zip(zf)
            if reason:
                self.log(f"拒絕 {src.name}：{reason}；整包不解壓，留在原地")
                self.rejected += 1
                return
            dest_root = self.incoming / src.stem
            root_resolved = dest_root.resolve()
            for info in zf.infolist():
                if info.is_dir():
                    continue
                parts = [p for p in PurePosixPath(info.filename).parts if p not in ("", ".")]
                if not parts or parts[0] == "__MACOSX" or parts[-1] == ".DS_Store":
                    continue
                target = dest_root.joinpath(*parts)
                # 二次防護：解析後仍須位於目的資料夾內
                if root_resolved not in target.resolve().parents:
                    self.log(f"拒絕 {src.name}：項目 {info.filename} 解析後超出目的地；中止")
                    self.rejected += 1
                    return
            for info in zf.infolist():
                if info.is_dir():
                    continue
                parts = [p for p in PurePosixPath(info.filename).parts if p not in ("", ".")]
                if not parts or parts[0] == "__MACOSX" or parts[-1] == ".DS_Store":
                    continue
                target = dest_root.joinpath(*parts)
                self.backup(target)
                self.log(f"  解壓 {src.name}:{info.filename} → {self.rel(target)}")
                if not self.dry_run:
                    target.parent.mkdir(parents=True, exist_ok=True)
                    with zf.open(info) as fin, open(target, "wb") as fout:
                        shutil.copyfileobj(fin, fout)
                    os.chmod(target, 0o644)  # 不保留可執行權限
        dest_zip = self.processed_dir / src.name
        self.log(f"歸位 {src.name} 解壓完成，原檔移到 {self.rel(dest_zip)}")
        if not self.dry_run:
            dest_zip.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(str(src), str(dest_zip))
        self.moved += 1

    # ---- 主流程 ---------------------------------------------------------
    def classify(self, src: Path) -> None:
        name = src.name
        ext = src.suffix.lower()
        if ext == ".zip":
            self.handle_zip(src)
            return
        if ext in IMAGE_EXTS and (self.interiors / name).is_file():
            self.place(src, self.interiors / name)
            self.updated_interiors.append(name)
            return
        if ext in IMAGE_EXTS and "-sheet" in name.lower():
            self.place(src, self.incoming / name)
            return
        if ext in IMAGE_EXTS:
            why = "不是 assets/interiors/ 既有檔名，也不是 *-sheet* 素材表"
        else:
            why = f"不支援的副檔名 {ext or '(無)'}"
        self.log(f"略過 {name}：{why}；留在原地")
        self.skipped += 1

    def run(self) -> int:
        if not self.inbox.exists():
            self.log(f"建立投遞箱 {self.inbox}")
            if not self.dry_run:
                self.inbox.mkdir(parents=True, exist_ok=True)
        if not self.interiors.is_dir():
            print(f"錯誤：找不到 {self.interiors}，請確認 --repo 指向小熊島專案", file=sys.stderr)
            return 2
        entries = sorted(self.inbox.iterdir()) if self.inbox.exists() else []
        files = []
        for p in entries:
            if p.name.startswith("."):
                continue
            if p.is_symlink():
                self.log(f"略過 {p.name}：符號連結不處理；留在原地")
                self.skipped += 1
            elif p.is_dir():
                if p.name not in RESERVED_DIRS:
                    self.log(f"略過 {p.name}/：資料夾不處理（請改用 zip）；留在原地")
                    self.skipped += 1
            elif p.is_file():
                files.append(p)
        if not files:
            self.log("投遞箱沒有待處理的檔案")
        for p in files:
            self.classify(p)
        self.log(f"完成：歸位 {self.moved}、略過 {self.skipped}、拒絕 {self.rejected}")
        if self.updated_interiors:
            self.log("提示：assets/interiors/ 有新圖（" + ", ".join(self.updated_interiors)
                     + "），下一步可開接入單確認畫面；本工具不 commit、不 push、不開 Issue。")
        return 0


def main(argv: list[str] | None = None) -> int:
    here = Path(__file__).resolve().parent
    ap = argparse.ArgumentParser(description="小熊島美術投遞箱：自動取件歸位")
    ap.add_argument("--inbox", default=os.environ.get("BEAR_ISLAND_ART_INBOX",
                                                      str(Path.home() / "Downloads" / "bear-island-inbox")))
    ap.add_argument("--repo", default=os.environ.get("BEAR_ISLAND_REPO_DIR", str(here.parent)))
    ap.add_argument("--dry-run", action="store_true", help="只列出預計動作，不搬移任何檔案")
    args = ap.parse_args(argv)
    stamp = _dt.datetime.now().strftime("%Y%m%d-%H%M%S")
    return Inbox(Path(args.inbox).expanduser(), Path(args.repo).expanduser().resolve(),
                 args.dry_run, stamp).run()


if __name__ == "__main__":
    sys.exit(main())
