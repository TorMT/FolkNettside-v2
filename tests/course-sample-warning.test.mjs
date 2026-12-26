import test from "node:test";
import assert from "node:assert/strict";
import {courseCatalogWarningHTML} from "../src/courses/course-catalog-availability.js";

test("sample courses on the public copy are announced",()=>{
  assert.match(courseCatalogWarningHTML({mode:"preview",status:"demo",catalogSource:"example"}),/bare eksempler/);
  assert.equal(courseCatalogWarningHTML({mode:"preview",status:"demo",failedSemesters:[]}),"");
});
