import test from "node:test";
import assert from "node:assert/strict";
import {withoutMagics} from "../src/viewers/adapters/notebook.js";

test("Jupyter commands are skipped and Python is left alone",()=>{
 assert.equal(withoutMagics("%matplotlib inline\nx=5%3\n  !pip install numpy\n%timeit f(2)\n%%time\ny=1"),
   "pass  # %matplotlib inline\nx=5%3\n  pass  # !pip install numpy\nf(2)\npass  # %%time\ny=1");
 assert.equal(withoutMagics('s="""\n%not a command\n"""'),'s="""\n%not a command\n"""');
 assert.equal(withoutMagics("z=(7\n  % 4)"),"z=(7\n  % 4)");
});
