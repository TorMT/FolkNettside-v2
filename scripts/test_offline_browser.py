#!/usr/bin/env python3
"""Use without a net, in a real browser against built trees served like GitHub Pages.

    python3 scripts/test_offline_browser.py [--short]

Needs playwright and Chrome. Builds three versions into a temporary folder and serves one at a time
under /FolkNettside-v2/, with the same caching header as Pages.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import shutil
import socket
import tempfile
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = "/FolkNettside-v2/"
spec = importlib.util.spec_from_file_location("build_preview", ROOT / "scripts" / "build_preview.py")
preview = importlib.util.module_from_spec(spec)
spec.loader.exec_module(preview)


class Server:
    """Serves one built tree. mode: "up", "down" (no answer), "slow" or "index-only"."""

    def __init__(self):
        self.tree = None
        self.mode = "up"
        self.requests: list[str] = []
        outer = self

        class Handler(SimpleHTTPRequestHandler):
            def log_message(self, *args):
                pass

            def do_GET(self):
                if not self.path.startswith(BASE):
                    return self.send_error(404)
                path = self.path[len(BASE):].partition("?")[0]
                outer.requests.append(self.path[len(BASE):])
                mode = outer.mode
                if mode == "down" or (mode == "index-only" and path not in ("", "index.html")):
                    self.close_connection = True
                    return self.connection.shutdown(socket.SHUT_RDWR)
                if mode == "slow":
                    time.sleep(7)
                self.directory = str(outer.tree)
                self.path = "/" + self.path[len(BASE):]
                try:
                    super().do_GET()
                except (BrokenPipeError, ConnectionResetError):
                    pass

            def end_headers(self):
                self.send_header("Cache-Control", "max-age=600")
                super().end_headers()

        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.httpd.daemon_threads = True
        threading.Thread(target=self.httpd.serve_forever, daemon=True).start()
        self.url = f"http://localhost:{self.httpd.server_port}{BASE}"


CACHED = """async()=>{const out={};for(const name of await caches.keys())
  out[name]=(await (await caches.open(name)).keys()).map(r=>r.url);return out}"""
LOADED = """()=>[...performance.getEntriesByType("resource").map(e=>e.name),
  ...[...document.querySelectorAll("script[src],link[href]")].map(e=>e.src||e.href)]"""


def versions(page) -> set[str]:
    return {url.split("?v=")[1].split("&")[0] for url in page.evaluate(LOADED) if "?v=" in url}


def check(condition, message):
    if not condition:
        raise AssertionError(message)
    print("  ok:", message, flush=True)


def until(page, script, message, timeout=60):
    end = time.time() + timeout
    while time.time() < end:
        if page.evaluate(script):
            return check(True, message)
        page.wait_for_timeout(250)
    raise AssertionError("Timed out: " + message)


def ready(page):
    page.wait_for_selector("#app header", timeout=40000)
    notice = page.locator(".analytics-consent-notice button", has_text="Ingen statistikk")
    if notice.count():
        notice.first.click()


def visit(page, server, route="portfolio", query="?sw=1"):
    page.goto("about:blank")
    page.goto(f"{server.url}{query}#/{route}", wait_until="load")
    ready(page)


def build_of(page):
    return page.evaluate("document.querySelector('meta[name=folk-offline]')?.content||''")


def coolprop_works(page, message):
    page.wait_for_selector("#cp-explore-run", state="attached", timeout=30000)
    page.click('[data-cp-tab="explore"]')
    page.click("#cp-explore-run")
    until(page, "/Tetthet/.test(document.querySelector('#cp-explore-results').textContent)", message)


SHELL_READY = """async()=>{const c=await caches.open("folk-offline-shell");
  return !!(await c.match(new URL("index.html",location.href.split(/[?#]/)[0]).href))&&!!navigator.serviceWorker.controller}"""


def offline(server, context, on=True):
    server.mode = "down" if on else "up"
    context.set_offline(on)


def run(short: bool):
    with tempfile.TemporaryDirectory(prefix="folk-offline-") as folder:
        work = Path(folder)
        for name in ("A", "B", "C"):
            preview.build(name, work / name)
            time.sleep(1.1)  # Last-Modified has whole seconds.
        preview.build("D", work / "D", offline=False)
        server = Server()
        with sync_playwright() as p:
            chrome = shutil.which("google-chrome") or shutil.which("chromium")
            browser = p.chromium.launch(executable_path=chrome)
            context = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
            # Nothing outside this machine takes part.
            context.route(lambda url: not url.startswith("http://localhost"), lambda route: route.abort())
            errors: list[str] = []
            page = context.new_page()
            page.on("pageerror", lambda error: errors.append(str(error)))

            print("first visit, build A")
            server.tree = work / "A"
            visit(page, server)
            until(page, SHELL_READY, "the worker controls the page and the shell is stored")
            check(page.evaluate("document.querySelector('link[rel=manifest]')!==null"), "the manifest is linked")
            page.wait_for_timeout(1500)

            listed = json.loads((work / "A" / "offline-files.json").read_text())
            files = [row[0] for row in listed["shell"]] + [row[0] for group in listed["groups"].values() for row in group["files"]]
            skipped = page.evaluate("""list=>list.filter(path=>{const url=new URL(path,location.href.split(/[?#]/)[0]);
              return /\\.php$|backup[^/]*\\.(json|enc|zip|bin)$|\\/(v2-api|includes|semestre)\\//i.test(url.pathname)})""", files)
            have = set(page.evaluate(CACHED)["folk-offline-shell"])
            missing = [row[0] for row in listed["shell"] if server.url + row[0] not in have]
            check(not skipped and not missing, "every listed shell file is stored " + str((skipped + missing)[:3]))

            print("offline start on the second visit")
            offline(server, context)
            visit(page, server)
            check(build_of(page) == "A" and versions(page) == {"A"}, "the start page opens from storage, all A")
            until(page, "!!document.querySelector('.net-line')", "the offline line is shown")
            check("Uten nett" in page.inner_text(".net-line"), "it says Uten nett")
            page.evaluate("location.hash='#/diverse/matpris'")
            until(page, "/matprisene/.test(document.querySelector('.net-line')?.textContent)", "Matpris says it needs a net")
            offline(server, context, False)

            print("deploy B")
            server.tree = work / "B"
            visit(page, server)
            check(build_of(page) == "B" and versions(page) == {"B"}, "the next load is B and only B")
            page.evaluate("location.hash='#/tools/coolprop'")
            coolprop_works(page, "a page loaded on demand works")
            check(versions(page) == {"B"}, "what it loaded is B too")

            print("save the tools")
            page.evaluate("location.hash='#/settings/offline'")
            page.wait_for_selector('[data-offline-save="tools"]', timeout=30000)
            size = page.inner_text('[data-offline-group="tools"] .offline-state')
            check("MB" in size, "the size is shown: " + size)
            page.click('[data-offline-save="tools"]')
            page.wait_for_selector('[data-offline-remove="tools"]', timeout=120000)
            until(page, "/Lagret,/.test(document.querySelector('[data-offline-group=tools]').textContent)", "saved")

            print("every page closed: the worker of B takes over")
            page.wait_for_timeout(1500)
            page.close()
            time.sleep(2)
            page = context.new_page()
            page.on("pageerror", lambda error: errors.append(str(error)))
            visit(page, server)
            until(page, """async()=>{for(const n of await caches.keys())
              if((await (await caches.open(n)).keys()).some(r=>r.url.includes("?v=A")))return false;return true}""",
                  "nothing of build A is left")

            print("tools without a net")
            offline(server, context)
            visit(page, server, "tools/coolprop")
            coolprop_works(page, "CoolProp calculates without a net")
            check(versions(page) == {"B"}, "from B")
            if not short:
                visit(page, server, "tools/python")
                page.click("[data-py-run]")
                until(page, "document.querySelector('.python-output-text').textContent.includes('Hei fra Python')",
                      "Python runs without a net", 120)
            offline(server, context, False)

            if not short:
                print("deploy C with something saved")
                server.tree = work / "C"
                visit(page, server)
                until(page, """async()=>{const c=await caches.open("folk-offline-saved");
                  return (await c.keys()).some(r=>r.url.includes("coolprop-tool.js?v=C"))}""",
                      "the saved tools are brought up to date", 120)
                # The new worker stores the new start page before it can be used without a net.
                until(page, """async()=>/content="C"/.test(await (await (await caches.open("folk-offline-shell"))
                  .match(new URL("index.html",location.href.split(/[?#]/)[0]).href)).text())""", "the new start page is stored", 90)
                offline(server, context)
                visit(page, server, "tools/coolprop")
                coolprop_works(page, "and they work without a net after the update")
                check(build_of(page) == "C" and versions(page) == {"C"}, f"all C: {build_of(page)} {versions(page)}")
                offline(server, context, False)

                print("the net fails in the middle of a load")
                server.mode = "index-only"
                context.set_offline(False)
                visit(page, server)
                check(versions(page) == {"C"}, "the stored files of the same build fill in")
                server.mode = "up"

                print("a very slow net")
                server.mode = "slow"
                start = time.time()
                visit(page, server)
                check(time.time() - start < 25, "the stored page opens after the time limit")
                until(page, "/lagret/.test(document.querySelector('.net-line')?.textContent)", "and says so")
                server.mode = "up"

            print("delete the saved tools")
            visit(page, server, "settings/offline")
            page.wait_for_selector('[data-offline-remove="tools"]', timeout=120000)
            page.click('[data-offline-remove="tools"]')
            page.wait_for_selector('[data-offline-save="tools"]')
            check(not page.evaluate(CACHED).get("folk-offline-saved"), "the saved files are gone")

            print("?proff")
            other = browser.new_context()
            proff = other.new_page()
            proff.goto(f"{server.url}?proff&sw=1#/portfolio")
            ready(proff)
            proff.wait_for_timeout(3000)
            check(proff.evaluate("navigator.serviceWorker.getRegistrations().then(l=>l.length)") == 0
                  and proff.evaluate("!document.querySelector('link[rel=manifest]')"),
                  "no worker and no install offer")
            proff.goto(f"{server.url}?sw=0#/settings/offline")
            ready(proff)
            other.close()

            print("kill switch")
            server.tree = work / "D"
            visit(page, server)
            page.wait_for_timeout(2000)
            visit(page, server)
            until(page, """async()=>(await navigator.serviceWorker.getRegistrations()).length===0
              &&!(await caches.keys()).some(n=>n.startsWith("folk-offline-"))""",
                  "the worker and its caches are removed")
            check(not errors, "no page errors " + str(errors[:3]))
            browser.close()
        server.httpd.shutdown()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--short", action="store_true")
    run(parser.parse_args().short)
    print("PASS")
