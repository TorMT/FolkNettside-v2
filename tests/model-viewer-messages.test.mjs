import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {norwegianMessage} from "../src/engineering/messages.js";

const source=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");

test("viewer errors reach visitors in Norwegian",()=>{
  assert.equal(norwegianMessage(new Error("LWL is required")),"Skriv inn lengden i vannlinjen (større enn null).");
  assert.equal(norwegianMessage(new Error("File is not a readable STL (neither ASCII nor binary STL)")),"Filen er ikke en lesbar STL-fil.");
  assert.match(norwegianMessage(new Error("RAO CSV columns must be: a,b")),/kolonnene a,b/);
});

test("glTF preview stands the model upright and OBJ keeps its panel scrollable",()=>{
  assert.match(source("src/viewers/adapters/gltf.js"),/rotation\.x=Math\.PI\/2/);
  assert.match(source("src/viewers/model-workbench.js"),/visualPreviewOnly\?/);
  assert.match(source("assets/pages-tools.css"),/\.viewer-canvas>\.obj-viewer\{height:100%/);
});
