import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {validateNTNUAutoCatalog} from "../src/courses/ntnu-autocatalog.js";
import {applyNTNUCourseVisibility} from "../src/courses/course-visibility.js";

test("pictures of a quiz are not listed as course files, the quiz is",()=>{
 const raw=JSON.parse(readFileSync(new URL("../data/ntnu-autocatalog.json",import.meta.url),"utf8"));
 const shown=applyNTNUCourseVisibility(validateNTNUAutoCatalog(raw),{schemaVersion:1,hiddenCourses:[]});
 const itgk=shown.semesters.find(item=>item.id===1).courses.find(item=>item.code==="itgk");
 assert.ok(itgk.resources.some(item=>item.kind==="QUIZ"));
 assert.ok(itgk.resources.some(item=>item.name.endsWith(".ipynb")));
 assert.ok(!itgk.resources.some(item=>item.relativePath.startsWith("quiz/bilder/")));
});
