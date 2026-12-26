import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

test("figures are drawn without the page: a worker has no document",async()=>{
 const source=await readFile(new URL("../src/viewers/python-runtime-init.py",import.meta.url),"utf8");
 assert.ok(source.indexOf('_viewer_os.environ["MPLBACKEND"] = "agg"')>0);
 assert.ok(source.indexOf('environ["MPLBACKEND"]')<source.indexOf("_builtins.__import__ = _viewer_import"));
 assert.match(source,/package\.use = lambda/);
});
