#!/usr/bin/env python3
"""Siving-Mon (V8 A1): eierlogg, bytter, gamle klienter, dubletter, idempotens og migrering.

Starter en isolert PHP-server med en midlertidig SQLite-fil. Kontakter aldri NTNU.
"""
from __future__ import annotations

import json
import os
import shutil
import socket
import sqlite3
import subprocess
import tempfile
import time
import unittest
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
API_DIR = ROOT / "server" / "ntnu-v2-api"


def mon(uid, sp=1, lv=5):
    return {"uid": uid, "species": sp, "level": lv, "xp": 100, "moves": []}


def save(party, box=()):
    return {"v": 2, "party": list(party), "box": list(box), "dex": {"seen": [], "caught": []}, "flags": {}, "bag": {}, "money": 100}


@unittest.skipUnless(shutil.which("php"), "PHP CLI is needed for integration tests")
class SivingMonOwnershipTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory(prefix="sivingmon-owner-")
        base = Path(cls.tmp.name)
        www = base / "www"
        shutil.copytree(API_DIR, www)
        cls.db = base / "sm.sqlite"
        # Gammel database fra før eierloggen: en dublett uten bytte og et åpent tilbud
        con = sqlite3.connect(cls.db)
        con.executescript("""
            CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL COLLATE NOCASE, pass_hash TEXT NOT NULL, token TEXT, created INTEGER NOT NULL);
            CREATE TABLE saves (user_id INTEGER PRIMARY KEY, data TEXT NOT NULL, rev INTEGER NOT NULL DEFAULT 1, updated INTEGER NOT NULL);
            CREATE TABLE trades (id INTEGER PRIMARY KEY AUTOINCREMENT, from_user INTEGER NOT NULL, offer_mon TEXT NOT NULL, want TEXT NOT NULL DEFAULT '', to_user INTEGER, reply_mon TEXT, status TEXT NOT NULL DEFAULT 'open', created INTEGER NOT NULL, closed INTEGER, target INTEGER);
        """)
        con.execute("INSERT INTO users VALUES (1,'gammel1','x','t1',0),(2,'gammel2','x','t2',0)")
        con.execute("INSERT INTO saves VALUES (1,?,1,0),(2,?,1,0)", (json.dumps(save([mon("dup1"), mon("egen1")])), json.dumps(save([mon("dup1"), mon("egen2")]))))
        con.execute("INSERT INTO trades (from_user,offer_mon,created) VALUES (1,?,0)", (json.dumps(mon("deponi1")),))
        con.commit()
        con.close()
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0))
            cls.port = s.getsockname()[1]
        env = dict(os.environ, SIVINGMON_DB=str(cls.db), SIVINGMON_TEST_WEEKDAY="6")
        cls.proc = subprocess.Popen(["php", "-S", f"127.0.0.1:{cls.port}", "-t", str(www)], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(50):
            try:
                with socket.create_connection(("127.0.0.1", cls.port), timeout=0.2):
                    break
            except OSError:
                time.sleep(0.1)

    @classmethod
    def tearDownClass(cls):
        cls.proc.terminate()
        cls.proc.wait(5)
        cls.tmp.cleanup()

    def call(self, action, **kw):
        data = {k: (json.dumps(v) if isinstance(v, (dict, list)) else str(v)) for k, v in kw.items()}
        data["action"] = action
        req = Request(f"http://127.0.0.1:{self.port}/sivingmon.php", data=urlencode(data).encode())
        try:
            with urlopen(req, timeout=10) as r:
                return json.loads(r.read())
        except HTTPError as e:
            return {"_status": e.code, **json.loads(e.read() or b"{}")}

    def rows(self):
        con = sqlite3.connect(self.db)
        try:
            return {r[0]: (r[1], r[2]) for r in con.execute("SELECT uid, owner, state FROM mon_owner")}
        finally:
            con.close()

    @staticmethod
    def uids(s):
        return [m["uid"] for m in s["party"] + s["box"]]

    def test_1_migration(self):
        self.call("leaderboard")
        rows = self.rows()
        self.assertEqual(rows["dup1"], (None, "contested"))
        self.assertEqual(rows["egen1"], (1, "held"))
        self.assertEqual(rows["egen2"], (2, "held"))
        self.assertEqual(rows["deponi1"], (1, "escrow"))
        con = sqlite3.connect(self.db)
        self.assertEqual(con.execute("SELECT COUNT(*) FROM quarantine WHERE reason='contested'").fetchone()[0], 2)
        con.close()

    def test_2_trade_flow(self):
        a = self.call("register", username="anna", password="Sterkt-pass-9")["token"]
        b = self.call("register", username="bjorn", password="Sterkt-pass-9")["token"]
        ra = self.call("save", token=a, save=save([mon("a1"), mon("a2")]), rev=0)
        self.call("save", token=b, save=save([mon("b1"), mon("b2")]), rev=0)
        self.assertNotIn("save", ra)
        tc = self.call("trade_create", token=a, mon="a1", want="", rev=ra["rev"], idem="idem-create-1")
        self.assertNotIn("a1", self.uids(tc["save"]))
        again = self.call("trade_create", token=a, mon="a1", want="", rev=ra["rev"], idem="idem-create-1")
        self.assertTrue(again.get("replayed"))
        self.assertEqual(len([t for t in self.call("trades", token=a)["trades"] if t["status"] == "open" and t["mine"]]), 1)
        # Gammel enhet lagrer med a1 i laget: fjernes (i deponi)
        ld = self.call("load", token=a)
        s = ld["save"]
        s["party"].append(mon("a1"))
        r = self.call("save", token=a, save=s, rev=ld["rev"])
        self.assertIn({"uid": "a1", "reason": "in_escrow"}, r["removed"])
        tid = self.call("trades", token=b)["trades"][0]["id"]
        acc = self.call("trade_accept", token=b, id=tid, mon="b1", rev=self.call("load", token=b)["rev"], idem="idem-acc-1")
        self.assertEqual(acc["received"], "a1")
        self.assertTrue(self.call("trade_accept", token=b, id=tid, mon="b1", rev=acc["rev"], idem="idem-acc-1").get("replayed"))
        self.assertEqual(self.call("trade_accept", token=b, id=tid, mon="b2", rev=acc["rev"], idem="idem-acc-2").get("_status"), 400)
        la = self.call("load", token=a)
        self.assertIn("b1", self.uids(la["save"]))
        # Byttet bort monster kan ikke gjeninnføres selv med riktig (ny) rev
        s = la["save"]
        s["party"].append(mon("a1"))
        r = self.call("save", token=a, save=s, rev=la["rev"])
        self.assertIn({"uid": "a1", "reason": "not_owner"}, r["removed"])
        self.assertEqual(self.uids(self.call("load", token=b)["save"]).count("a1"), 1)
        self.assertEqual(self.uids(self.call("load", token=a)["save"]).count("a1"), 0)
        # Trekk tilbake: monsteret kommer tilbake og kan lagres igjen
        lb = self.call("load", token=b)
        self.call("trade_create", token=b, mon="b2", want="", rev=lb["rev"], idem="idem-create-b")
        tid = [t for t in self.call("trades", token=b)["trades"] if t["status"] == "open" and t["mine"]][0]["id"]
        cc = self.call("trade_cancel", token=b, id=tid, idem="idem-cancel-b")
        self.assertIn("b2", self.uids(cc["save"]))
        self.assertNotIn("removed", self.call("save", token=b, save=cc["save"], rev=cc["rev"]))

    def test_3_validation(self):
        t = self.call("register", username="cato", password="Sterkt-pass-9")["token"]
        s = save([mon("x1"), mon("x1")] + [mon(f"y{i}") for i in range(7)] + [{"uid": "bad", "species": "x", "level": 5}])
        r = self.call("save", token=t, save=s, rev=0)
        self.assertEqual(len(r["save"]["party"]), 6)
        self.assertGreaterEqual(len(r["save"]["box"]), 1)
        self.assertEqual({x["reason"] for x in r["removed"]}, {"duplicate", "invalid"})
        # Monstre eid av andre (fra testen over) tas ikke inn
        r = self.call("save", token=t, save=save([mon("z1"), mon("egen1")]), rev=r["rev"])
        self.assertIn({"uid": "egen1", "reason": "not_owner"}, r["removed"])
        # Omstridte monstre kan ikke byttes, men blir der de er
        r = self.call("save", token="t1", save=save([mon("dup1"), mon("egen1")]), rev=self.call("load", token="t1")["rev"])
        self.assertNotIn("dup1", [x["uid"] for x in r.get("removed", [])])
        res = self.call("trade_create", token="t1", mon="dup1", want="", rev=r["rev"])
        self.assertEqual(res.get("_status"), 400)


    def test_4_accounts(self):
        weak = self.call("register", username="dora", password="kort")
        self.assertEqual(weak.get("_status"), 400)
        self.assertEqual(self.call("register", username="dora", password="passord1").get("_status"), 400)
        t1 = self.call("register", username="dora", password="Sterkt-pass-9")["token"]
        t2 = self.call("login", username="dora", password="Sterkt-pass-9")["token"]
        # To enheter samtidig: begge økter gyldige
        self.assertIn("rev", self.call("load", token=t1))
        self.assertIn("rev", self.call("load", token=t2))
        con = sqlite3.connect(self.db)
        self.assertEqual(con.execute("SELECT COUNT(*) FROM sessions WHERE token_hash = ?", (t1,)).fetchone()[0], 0, "tokens lagres bare som hash")
        con.close()
        self.call("logout", token=t1)
        self.assertEqual(self.call("load", token=t1).get("_status"), 401)
        self.assertIn("rev", self.call("load", token=t2))
        # Bytt passord: andre økter ut, denne beholdes
        t3 = self.call("login", username="dora", password="Sterkt-pass-9")["token"]
        self.assertTrue(self.call("password", token=t2, old="Sterkt-pass-9", new="Enda-sterkere-7").get("ok"))
        self.assertEqual(self.call("load", token=t3).get("_status"), 401)
        self.assertIn("rev", self.call("load", token=t2))
        # Gammelt token fra users.token godtas og flyttes inn som økt
        self.assertIn("rev", self.call("load", token="t2"))
        self.assertIn("rev", self.call("load", token="t2"))
        # Ratebegrensning: feil passord mange ganger for samme bruker
        codes = [self.call("login", username="dora", password=f"feil-{i}-xyz").get("_status") for i in range(10)]
        self.assertEqual(codes[0], 401)
        self.assertIn(429, codes)

    def test_5_duel_version(self):
        a = self.call("register", username="erik", password="Sterkt-pass-9")["token"]
        b = self.call("register", username="frida", password="Sterkt-pass-9")["token"]
        for t, n in ((a, "e1"), (b, "f1")):
            self.call("save", token=t, save=save([mon(n)]), rev=0)
            self.call("ping", token=t)
        old = self.call("duel_challenge", token=a, user="frida")
        self.assertEqual(old.get("_status"), 409, "klient uten regelhash avvises")
        d = self.call("duel_challenge", token=a, user="frida", rules="0123abcd0123abcd", proto=2)
        r = self.call("duel_respond", token=b, id=d["id"], accept=1, rules="ffffeeee0123abcd", proto=2)
        self.assertEqual(r.get("_status"), 409)
        self.assertTrue(r.get("version"))
        d = self.call("duel_challenge", token=a, user="frida", rules="0123abcd0123abcd", proto=2)
        r = self.call("duel_respond", token=b, id=d["id"], accept=1, rules="0123abcd0123abcd", proto=2)
        self.assertEqual(r.get("id"), d["id"])


    def test_6_weather(self):
        # Uten nett i testmiljøet gir serveren 503 (klienten bruker simulert vær); med nett et gyldig MET-svar.
        r = self.call("weather")
        if r.get("_status") == 503:
            con = sqlite3.connect(self.db)
            cache = json.loads(con.execute("SELECT v FROM meta WHERE k = 'weather'").fetchone()[0])
            con.close()
            self.assertGreaterEqual(cache["nextFetch"], int(time.time()) + 1700, "venter minst 30 min før neste forsøk")
        else:
            self.assertIn(r["weather"], {"clear", "cloudy", "rain", "fog", "snow", "sleet", "thunder"})
            self.assertEqual(r["source"], "MET-varsel")


    def test_7_admin(self):
        # Reservert navn: kan ikke registreres uten oppsettfilen i den private datamappen
        self.assertEqual(self.call("register", username="admin", password="Testpass-77").get("_status"), 400)
        setup = self.db.parent / "admin-setup"
        setup.write_text("")
        r = self.call("register", username="admin", password="Testpass-77")
        self.assertTrue(r.get("admin"))
        self.assertFalse(setup.exists(), "oppsettfilen slettes etter bruk")
        t = r["token"]
        self.assertTrue(self.call("load", token=t).get("admin"))
        self.assertTrue(self.call("login", username="admin", password="Testpass-77").get("admin"))
        self.assertFalse(self.call("login", username="erik", password="Sterkt-pass-9").get("admin"))
        self.call("save", token=t, save=save([mon("adm1"), mon("adm2")]), rev=0)
        self.assertEqual(self.call("trade_create", token=t, mon="adm1", want="", rev=1).get("_status"), 403)
        self.assertNotIn("admin", [str(p.get("name") or p.get("user") or p.get("username")) for p in self.call("leaderboard").get("players", [])])
        self.assertTrue(self.call("leaderboard").get("players"), "andre spillere vises fortsatt")


    def test_8_social(self):
        # V15: hybelbesøk, fiskekonkurranse (lørdag i testen), turnering bare fredag, og posisjon i hub-områdene
        a = self.call("register", username="vera", password="Sterkt-pass-9")["token"]
        b = self.call("register", username="wilma", password="Sterkt-pass-9")["token"]
        sv = save([mon("v1", 104, 12)]); sv["v8d"] = {"decor": {"placed": {"3,1": "sonarprint", "<x>": "hack", "4,1": "<script>"}}, "titles": ["Fast studiegruppe"], "guilds": ["taakeluren"]}
        self.call("save", token=a, save=sv, rev=0)
        self.call("save", token=b, save=save([mon("w1", 106, 9)]), rev=0)
        v = self.call("visit", token=b, user="vera")
        self.assertEqual(v["decor"], {"3,1": "sonarprint"})
        self.assertEqual(v["titles"], ["Fast studiegruppe"]); self.assertEqual(v["guilds"], ["taakeluren"])
        self.assertEqual(v["team"][0]["species"], 104)
        r = self.call("fish_score", token=a, points=500)
        self.assertEqual(r["points"], 60)
        self.assertEqual(self.call("fish_score", token=a, points=5).get("_status"), 429)
        top = self.call("fish_board")["top"]
        self.assertEqual(top[0], {"username": "vera", "points": 60})
        self.assertEqual(self.call("tour_ghosts", token=a).get("_status"), 409)
        self.call("ping", token=a, map="samfundet", x=5, y=6)
        online = self.call("ping", token=b)["online"]
        me = [o for o in online if o["username"] == "vera"][0]
        self.assertEqual((me["map"], me["x"], me["y"]), ("samfundet", 5, 6))

    def test_9_coop(self):
        # V15: felles bosskamp. Begge må være pålogget; maks 60 % per kamp og to kamper hver; ferdig ved 100 %.
        a = self.call("register", username="xena", password="Sterkt-pass-9")["token"]
        b = self.call("register", username="yrja", password="Sterkt-pass-9")["token"]
        self.assertEqual(self.call("coop_start", token=a, user="yrja").get("_status"), 400)   # yrja er ikke pålogget
        self.call("ping", token=a); self.call("ping", token=b)
        st = self.call("coop_start", token=a, user="yrja")
        self.assertEqual((st["partner"], st["progress"], st["done"]), ("yrja", 0, False))
        self.assertEqual(self.call("coop_start", token=b, user="xena").get("_status"), 409)
        self.assertEqual(self.call("coop_state", token=b)["partner"], "xena")
        self.assertEqual(self.call("coop_hit", token=a, pct=95)["progress"], 60)
        self.assertEqual(self.call("coop_hit", token=a, pct=10).get("_status"), 429)
        r = self.call("coop_hit", token=b, pct=45)
        self.assertEqual((r["progress"], r["done"]), (100, True))
        self.assertEqual(self.call("coop_hit", token=b, pct=10).get("_status"), 404)
        self.assertTrue(self.call("coop_state", token=a)["done"])

    def test_9_live_friends(self):
        a = self.call("register", username="live_a", password="Sterkt-pass-9")["token"]
        b = self.call("register", username="live_b", password="Sterkt-pass-9")["token"]
        base = dict(map="trondheim", x=10, y=12, dir="left", path="11,12;10,12", n=2, species=1, skin="standard", status="idle")
        self.assertEqual(self.call("live", token=a, **base)["peers"], [])
        peer = self.call("live", token=b, **base)["peers"][0]
        self.assertEqual((peer["username"], peer["x"], peer["y"], peer["dir"], peer["path"], peer["n"]), ("live_a", 10, 12, "left", "11,12;10,12", 2))
        # Ugyldige verdier renses, andre kart ser ingenting, reaksjoner kommer frem
        self.call("live", token=a, map="trondheim", x=9999, y=-3, dir="<b>", path="1,1;<script>", n=3, emote=99)
        peer = self.call("live", token=b, **base)["peers"][0]
        self.assertEqual((peer["x"], peer["y"], peer["dir"], peer["path"], peer["emote"]), (999, 0, "down", "", 4))
        self.assertEqual(self.call("live", token=b, **{**base, "map": "hybel"})["peers"], [])
        # Skjult spiller: raden slettes, men hun ser fortsatt de andre
        self.call("live", token=b, **base)
        self.assertEqual([p["username"] for p in self.call("live", token=a, map="trondheim", hidden=1)["peers"]], ["live_b"])
        self.assertEqual(self.call("live", token=b, **base)["peers"], [])
        self.assertEqual(self.call("live", map="trondheim").get("_status"), 401)


if __name__ == "__main__":
    unittest.main()
