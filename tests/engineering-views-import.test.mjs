import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

// A missing import here only showed up when a visitor opened a view a model could not calculate.
test("app.js imports every shared Engineering name it uses",()=>{
  const app=readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
  const shell=readFileSync(new URL("../src/engineering/workspace-shell.js",import.meta.url),"utf8");
  const imported=app.match(/^import \{([^}]*)\} from "\.\/engineering\/workspace-shell\.js";/m)[1];
  for(const [,name] of shell.matchAll(/^export (?:const|function) (\w+)/gm)){
    if(new RegExp("(?<![.\\w])"+name+"\\b").test(app.replace(/^import .*$/gm,"")))
      assert.match(imported,new RegExp("\\b"+name+"\\b"),name+" is used but not imported");
  }
});
