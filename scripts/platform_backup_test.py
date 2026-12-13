"""Integration test against a disposable encrypted local repository, never the configured one."""
from contextlib import closing
import os
from pathlib import Path
import secrets
import sqlite3
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import platform_backup as backup


class BackupTest(unittest.TestCase):
    def test_failure_alert(self):
        with patch.dict(os.environ, VERBA_BACKUP_ALERT="https://example.invalid/alert"), \
                patch("urllib.request.urlopen") as send:
            backup.alert("scheduled-job")
            self.assertEqual(send.call_count, 1)
            self.assertEqual(send.call_args.args[0].data,
                             b'{"event": "verba_backup_failed", "action": "scheduled-job"}')

    def test_personal(self):
        self.round_trip("personal")

    def test_production(self):
        self.round_trip("production")

    def round_trip(self, profile):
        with tempfile.TemporaryDirectory() as base:
            root = Path(base)
            source = root / "live"
            (source / "users").mkdir(parents=True)
            key = root / "key"
            key.write_text(secrets.token_hex(32))
            env = {k: v for k, v in os.environ.items() if not k.startswith(("RESTIC_", "VERBA_BACKUP_"))}
            env.update(VERBA_BACKUP_PROFILE=profile, RESTIC_REPOSITORY=str(root / "repository"), RESTIC_PASSWORD_FILE=str(key),
                       RESTIC_CACHE_DIR=str(root / "cache"), VERBA_BACKUP_HOST="test",
                       VERBA_BACKUP_SOURCE=str(source))
            with patch.dict(os.environ, env, clear=True):
                backup.restic("init")
                audio = source / "user-audio" / "2" / ("a" * 32 + ".webm")
                audio.parent.mkdir(parents=True)
                audio.write_bytes(b"sample")
                for path in ("verba.db", "users/user_2.db"):
                    with closing(sqlite3.connect(source / path)) as db:
                        db.executescript("""
                            PRAGMA journal_mode=WAL;
                            CREATE TABLE words(id INTEGER);
                            CREATE TABLE speaking_messages(role TEXT, audio_url TEXT);
                            CREATE TABLE background_tasks(state TEXT);
                            INSERT INTO background_tasks VALUES('running');
                        """)
                        if path == "verba.db":
                            db.executescript("""
                                CREATE TABLE users(id INTEGER);
                                INSERT INTO users VALUES(1),(2);
                                CREATE TABLE login_sessions(id INTEGER);
                                INSERT INTO login_sessions VALUES(1);
                            """)
                        else:
                            db.execute("INSERT INTO speaking_messages VALUES('user',?)",
                                       (backup.PREFIX + audio.name,))
                        db.commit()
                with closing(sqlite3.connect(source / "verba.db")) as live:
                    backup.run("backup")
                    live.execute("INSERT INTO words VALUES(42)")
                    live.commit()
                    backup.run("backup")
                    with patch.dict(os.environ, VERBA_BACKUP_PROFILE="personal" if profile=="production" else "production"):
                        with self.assertRaises(subprocess.CalledProcessError):
                            backup.run("restore", root / "wrong-profile")
                    backup.run("drill")
                    target = root / "restored"
                    backup.run("restore", target)
                    with self.assertRaises(FileExistsError):
                        backup.run("restore", source)
                    self.assertEqual(live.execute("SELECT * FROM login_sessions").fetchall(), [(1,)])
                    with closing(sqlite3.connect(target / "verba.db")) as db:
                        self.assertEqual(db.execute("SELECT * FROM login_sessions").fetchall(), [])
                        self.assertEqual(db.execute("SELECT * FROM words").fetchall(), [(42,)])
                        self.assertEqual(db.execute("SELECT * FROM background_tasks").fetchone(), ("unknown",))
                    self.assertEqual((target / audio.relative_to(source)).read_bytes(), b"sample")
                    audio.unlink()
                    with self.assertRaises(ValueError):
                        backup.run("backup")
                    with self.assertRaises(ValueError):
                        backup.run("restore", root / "incomplete")
                    self.assertFalse((root / "incomplete").exists())
                    key.write_text(secrets.token_hex(32))
                    with self.assertRaises(subprocess.CalledProcessError):
                        backup.run("restore", root / "wrong-key")


if __name__ == "__main__":
    unittest.main()
