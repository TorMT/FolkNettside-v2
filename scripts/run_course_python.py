"""Opens every public Python file and notebook of the courses in the real viewer, presses Kjør and records what happens.

  python scripts/run_course_python.py --part 0 --parts 4 --out result.json            the published site
  python scripts/run_course_python.py --local .deploy ...                             this build, at the address of the published site

Prints file names (public in data/ntnu-autocatalog.json), the outcome and the last line of an error. Never the code itself.
"""
import argparse, json, mimetypes, pathlib, time
from urllib.parse import unquote, urlparse
from playwright.sync_api import sync_playwright

SITE = "https://tormt.github.io/FolkNettside-v2/"
ROOT = pathlib.Path(__file__).resolve().parents[1]
# Answers for input(): plain numbers first, so most exercises get through.
ANSWERS = "\n".join(["5", "3", "2", "10", "4", "1", "7", "6", "8", "9"] * 6)

READ = """() => {
  const cells=[...document.querySelectorAll('.python-cell')];
  return cells.map(cell=>({
    status:cell.querySelector('.python-cell-status')?.textContent||'',
    images:cell.querySelectorAll('.python-output-figures img').length,
    files:cell.querySelectorAll('.python-output-files a').length,
    text:cell.querySelector('.python-output-text')?.textContent||''
  }));
}"""


def catalogue():
    data = json.loads((ROOT / "data/ntnu-autocatalog.json").read_text(encoding="utf-8"))
    return [unquote(urlparse(item["url"]).path)
            for semester in data["semesters"] for course in semester["courses"] for item in course["resources"]
            if item["name"].lower().endswith((".py", ".ipynb"))]


def serve_local(context, folder):
    def answer(route):
        path = unquote(urlparse(route.request.url).path).removeprefix("/FolkNettside-v2/") or "index.html"
        file = (folder / path).resolve()
        if file.is_dir():
            file = file / "index.html"
        if not file.is_relative_to(folder.resolve()) or not file.is_file():
            return route.fulfill(status=404, body="")
        kind = "text/javascript" if file.suffix in (".js", ".mjs") else mimetypes.guess_type(file.name)[0] or "application/octet-stream"
        route.fulfill(status=200, body=file.read_bytes(), headers={"content-type": kind})
    context.route(SITE + "**", answer)


def run_file(page, path, limit):
    semester, course, *_ = path.removeprefix("/semestre/").split("/")
    name, result = path.rsplit("/", 1)[1], {"path": path}
    # The number of a file in its course is found on the course page, as a visitor finds it.
    page.goto("about:blank")
    page.goto(f"{SITE}?sweep=1#/courses/{semester}/{course}")
    page.wait_for_selector("main [data-resource]", timeout=45000, state="attached")
    page.wait_for_timeout(700)
    route = page.evaluate("""async path=>{
      const rows=[...document.querySelectorAll('main [data-resource]')];
      const wanted=path.normalize('NFC');
      for(const row of rows){
        const link=[row,...row.querySelectorAll('a[href]'),...(row.parentElement?.querySelectorAll('a[href]')||[])]
          .map(item=>item.href||'').find(href=>href.startsWith('https://tormt.folk.ntnu.no/')&&decodeURIComponent(new URL(href).pathname).normalize('NFC')===wanted);
        if(link)return row.dataset.resource;
      }
      return null;
    }""", path)
    if route is None:
        return result | {"outcome": "not listed"}
    page.goto(f"{SITE}?sweep=1#/viewer/{semester}/{course}/{route}")
    try:
        page.wait_for_selector(".python-cell", timeout=30000)
    except Exception:
        return result | {"outcome": "not opened", "error": page.evaluate("document.querySelector('main')?.innerText.slice(-200)||''")}
    notebook = name.endswith(".ipynb")
    page.fill("[data-nb-stdin]" if notebook else "#python-stdin", ANSWERS)
    page.click("[data-nb-run-all]" if notebook else "[data-py-run]")
    started = time.time()
    while True:
        page.wait_for_timeout(500)
        cells = page.evaluate(READ)
        failed = [cell for cell in cells if cell["status"].startswith("Feil")]
        busy = any(cell["status"].endswith("…") for cell in cells) or (page.locator("[data-nb-run-all]").is_disabled() if notebook else False)
        if not busy and (failed or time.time() - started > 1):
            break
        if time.time() - started > limit:
            break
    result |= {"seconds": round(time.time() - started, 1), "cells": len(cells), "done": sum(cell["status"] == "Ferdig" for cell in cells),
               "images": sum(cell["images"] for cell in cells), "files": sum(cell["files"] for cell in cells)}
    if failed:
        lines = [line for line in failed[0]["text"].splitlines() if line.strip()]
        where = [line.strip() for line in lines if line.startswith("  File ")]
        return result | {"outcome": "error", "cell": cells.index(failed[0]) + 1, "magic": any(line.strip()[:1] in "%!?" for line in lines[-4:]), "error": lines[-1][:240] if lines else "", "where": next((line for line in reversed(where) if "<exec>" in line), where[-1] if where else "")[:160]}
    if busy:
        return result | {"outcome": "still running"}
    warnings = [line for cell in cells for line in cell["text"].splitlines() if "Warning:" in line]
    return result | {"outcome": "ok" if result["done"] == len(cells) else "not run", **({"warning": warnings[0][-200:]} if warnings else {})}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--part", type=int, default=0)
    parser.add_argument("--parts", type=int, default=1)
    parser.add_argument("--only", default="")
    parser.add_argument("--limit", type=int, default=150)
    parser.add_argument("--local")
    parser.add_argument("--out", default="result.json")
    args = parser.parse_args()
    files = [path for path in catalogue() if args.only in path][args.part::args.parts]
    results = []
    with sync_playwright() as play:
        browser = play.chromium.launch()
        for path in files:
            context = browser.new_context(viewport={"width": 1366, "height": 860}, service_workers="block")
            if args.local:
                serve_local(context, pathlib.Path(args.local))
            page = context.new_page()
            problems = []
            page.on("pageerror", lambda error: problems.append(str(error)[:200]))
            try:
                result = run_file(page, path, args.limit)
            except Exception as error:
                result = {"path": path, "outcome": "sweep failed", "error": str(error).splitlines()[0][:200]}
            if problems:
                result["page_error"] = problems[0]
            results.append(result)
            print("RESULT " + json.dumps(result, ensure_ascii=False), flush=True)
            context.close()
        browser.close()
    pathlib.Path(args.out).write_text(json.dumps(results, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
