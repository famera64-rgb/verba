"""Host-side Verba snapshots. Use a dedicated, pre-initialized Restic repository."""
import argparse
from contextlib import closing
import json
import os
from pathlib import Path
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import urllib.request

TAG = "verba-v1"
KEY = re.compile(r"(?:\d{10,16}-[a-f0-9]{12}|[a-f0-9]{32})\.(?:webm|ogg|m4a)")
PREFIX = "/api/speaking/audio?file="


def restic(*args, cwd=None):
    subprocess.run([os.getenv("VERBA_RESTIC", "restic"), *args], cwd=cwd, check=True,
                   stdin=subprocess.DEVNULL, timeout=3600)


def stores(root):
    yield "1", Path("verba.db")
    users = root / "users"
    if users.is_symlink():
        raise ValueError("Unexpected users link")
    if users.exists():
        for file in sorted(users.iterdir()):
            match = re.fullmatch(r"user_([1-9]\d*)\.db", file.name)
            if match and match[1] != "1":
                yield match[1], file.relative_to(root)
            elif file.name.endswith(".db"):
                raise ValueError("Unexpected database name")


def validate(db):
    if db.execute("PRAGMA integrity_check").fetchall() != [("ok",)]:
        raise ValueError("Database integrity error")
    if db.execute("PRAGMA foreign_key_check").fetchone():
        raise ValueError("Database reference error")
    db.execute("SELECT id FROM words LIMIT 1")
    return {row[0] for row in db.execute(
        "SELECT audio_url FROM speaking_messages WHERE role='user' AND audio_url IS NOT NULL")}


def recordings(root, dest, uid, links):
    missing = 0
    for url in links:
        name = url.removeprefix(PREFIX)
        if not url.startswith(PREFIX) or not KEY.fullmatch(name):
            missing += 1
            continue
        rel = Path("user-audio", uid, name)
        source = root / rel
        if source.parent.is_symlink() or source.is_symlink():
            raise ValueError("Unexpected audio link")
        try:
            if not source.is_file() or not source.stat().st_size:
                missing += 1
                continue
            if dest:
                (dest / rel).parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, dest / rel)
        except FileNotFoundError:
            missing += 1
    return missing


def snapshot(root, dest):
    if (root / "user-audio").is_symlink():
        raise ValueError("Unexpected audio directory")
    missing = 0
    inventory = list(stores(root))
    for uid, rel in inventory:
        source = root / rel
        if source.is_symlink() or not source.is_file():
            raise ValueError("Missing database")
        target = dest / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        with closing(sqlite3.connect(source.as_uri() + "?mode=ro", uri=True)) as live, \
                closing(sqlite3.connect(target)) as copy:
            live.backup(copy, pages=256)
            links = validate(copy)
            if uid == "1":
                owners = {str(row[0]) for row in copy.execute("SELECT id FROM users")}
            elif uid not in owners:
                raise ValueError("Unknown database owner")
        missing += recordings(root, dest, uid, links)
    if inventory != list(stores(root)):
        raise RuntimeError("Account stores changed, retry backup")
    # Preserve quarantined legacy files offline. Never assign them to a user.
    for folder in ("user-audio", "user-audio/unassigned"):
        path = root / folder
        if path.is_symlink():
            raise ValueError("Unexpected legacy directory")
        if path.is_dir():
            for file in path.iterdir():
                if KEY.fullmatch(file.name) and file.is_file() and not file.is_symlink():
                    offline = dest / "user-audio/unassigned" / file.name
                    if offline.exists():
                        raise ValueError("Duplicate quarantined recording")
                    offline.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(file, offline)
    (dest / "verba-snapshot.json").write_text(json.dumps({
        "version": 1, "stores": [uid for uid, _ in inventory], "missing": missing
    }), encoding="utf8")
    return missing


def recover(target, filters, revision):
    target.mkdir(mode=0o700, exist_ok=False)
    restic("restore", revision, *filters, "--target", str(target), "--verify")
    meta = json.loads((target / "verba-snapshot.json").read_text(encoding="utf8"))
    inventory = list(stores(target))
    if meta != {"version": 1, "stores": [uid for uid, _ in inventory], "missing": 0}:
        raise ValueError("Incomplete snapshot")
    for uid, rel in inventory:
        with closing(sqlite3.connect((target / rel).as_uri() + "?mode=rw", uri=True)) as db:
            if recordings(target, None, uid, validate(db)):
                raise ValueError("Missing restored recording")
            with db:
                if uid == "1":
                    db.execute("DELETE FROM login_sessions")
                    if db.execute("SELECT 1 FROM sqlite_master WHERE name='first_use'").fetchone():
                        db.execute("UPDATE first_use SET ticket=NULL")
                db.execute("UPDATE background_tasks SET state='unknown' WHERE state='running'")
    print("Verified databases:", len(inventory))


def run(action, target=None, revision="latest"):
    host = os.environ["VERBA_BACKUP_HOST"]
    if not re.fullmatch(r"[a-zA-Z0-9_.-]+", host) or not os.environ.get("RESTIC_REPOSITORY"):
        raise ValueError("Missing repository or host")
    profile = os.getenv("VERBA_BACKUP_PROFILE", "production")
    if profile not in ("personal", "production"):
        raise ValueError("Unknown backup profile")
    personal = profile == "personal"
    filters = ["--host", host, "--tag", TAG + "-personal" if personal else TAG]
    if action == "restore":
        if not target or not re.fullmatch(r"latest|[a-f0-9]{8,64}", revision):
            raise ValueError("Supply a fresh target and a valid snapshot")
        output = Path(target).absolute()
        if output.exists() or output.is_symlink():
            raise FileExistsError("Target must not exist")
        with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
            staged = Path(tmp) / "data"
            recover(staged, filters, revision)
            staged.rename(output)
        return
    with tempfile.TemporaryDirectory(prefix="verba-") as tmp:
        if action == "drill":
            restic("check")
            recover(Path(tmp) / "recovered", filters, "latest")
            restic("prune")
            return
        root = Path(os.environ["VERBA_BACKUP_SOURCE"]).resolve(strict=True)
        if personal:
            repo = Path(os.environ["RESTIC_REPOSITORY"])
            if not repo.is_absolute() or repo.resolve().is_relative_to(root):
                raise ValueError("Personal repository must be a local path outside app data")
        missing = snapshot(root, Path(tmp))
        restic("backup", *filters, "--group-by", "host,tags", "--force", ".", cwd=tmp)
        if missing:
            raise ValueError("Incomplete recording set, retention suspended")
        retention = (["--keep-daily", "7", "--prune"] if personal else
                     ["--keep-hourly", "24", "--keep-daily", "30", "--keep-monthly", "6"])
        restic("forget", *filters, "--group-by", "host,tags", *retention)


def alert(action):
    url = os.environ["VERBA_BACKUP_ALERT"]
    if not url.startswith("https://"):
        raise ValueError("HTTPS alert endpoint required")
    payload = json.dumps({"event": "verba_backup_failed", "action": action}).encode()
    req = urllib.request.Request(url, payload, {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=10):
        pass


if __name__ == "__main__":
    os.umask(0o077)
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["backup", "drill", "restore", "alert"])
    parser.add_argument("--target")
    parser.add_argument("--snapshot", default="latest")
    args = parser.parse_args()
    try:
        if args.action == "alert":
            alert("scheduled-job")
        else:
            run(args.action, args.target, args.snapshot)
    except Exception as error:
        reason = str(error) if type(error) in (ValueError, RuntimeError) else type(error).__name__
        print("Verba", args.action, "failed:", reason, file=sys.stderr)
        sys.exit(1)
