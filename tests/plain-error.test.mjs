import test from "node:test";
import assert from "node:assert/strict";
import {plainError} from "../src/platform/plain-error.js";

test("browser and service errors are shown in Norwegian",()=>{
  assert.match(plainError(new TypeError("Failed to fetch")),/^Får ikke kontakt/);
  assert.equal(plainError(new Error("Passphrase must have 12 to 1024 characters")),"Passfrasen må ha 12–1024 tegn.");
  assert.match(plainError(new Error("Cannot unlock private vault: incorrect passphrase or damaged data.")),/feil passfrase/);
  assert.match(plainError(new SyntaxError("Unexpected token o in JSON at position 1")),/gyldig sikkerhetskopi/);
  assert.equal(plainError(new Error("HTTP 502")),"Serveren svarte med feil 502.");
  assert.equal(plainError(new Error("Something is not right")),"Noe gikk galt. Prøv igjen.");
  assert.equal(plainError(new Error("Mengde må være null eller mer")),"Mengde må være null eller mer");
});
