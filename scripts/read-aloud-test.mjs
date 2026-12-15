import assert from "node:assert/strict";
import {compareReading,remainingDelay} from "../src/lib/read-aloud.ts";
const ref="I would like a cup of coffee, please.";
for(const [text,expected] of [
  ["I'd like a cup of coffee please",true],
  ["I would like a cup of coffee",true],
  ["I would like a cup of tea please",false],
  ["I would not like a cup of coffee please",false],
  ["Coffee",false],
  ["Today is Sunday",false],
]) assert.equal(compareReading(ref,text).pass,expected,text);
assert.equal(compareReading("Table for 2.","Table for two!").pass,true);
assert.equal(compareReading("No sugar.","Sugar.").pass,false);
assert.equal(compareReading("I am ready.","I'm ready").pass,true);
assert.equal(remainingDelay(100,300,true,true),1300);
assert.equal(remainingDelay(100,4900,true,true),0);
assert.equal(remainingDelay(100,300,true,false),1000);
assert.equal(remainingDelay(100,300,false,false),400);
console.log("PASS reading alignment, short phrases, numbers, negation and reply pacing");
