import test from "node:test";
import assert from "node:assert/strict";
import {getYouTubeAPI} from "../src/vendor/youtube.js";

test("a failed YouTube script load can be tried again",async()=>{
  let script=null,added=0;
  globalThis.document={
    querySelector:()=>script,
    createElement:()=>({dataset:{},remove(){script=null}}),
    head:{append(node){script=node;added++;queueMicrotask(()=>node.onerror())}}
  };
  try{
    await assert.rejects(getYouTubeAPI(),/YouTube-spilleren/);
    await assert.rejects(getYouTubeAPI(),/YouTube-spilleren/);
    assert.equal(added,2);
  }finally{delete globalThis.document;delete globalThis.onYouTubeIframeAPIReady}
});
