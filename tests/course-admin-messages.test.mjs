import test from "node:test";
import assert from "node:assert/strict";
import {courseAdminMessage} from "../src/courses/admin-page.js";

test("course admin errors are shown in Norwegian",()=>{
  assert.equal(courseAdminMessage(Error("FolkNet metadata HTTP 500")),"Tjeneren svarte med en feil (HTTP 500).");
  assert.match(courseAdminMessage(Error("No matching course-label override was removed")),/ingenting å tilbakestille/);
  assert.equal(courseAdminMessage(Error("Admin access denied")),"Kontoen har ikke administratorrettigheter.");
  assert.match(courseAdminMessage(new TypeError("Failed to fetch")),/Sjekk nettet/);
});
