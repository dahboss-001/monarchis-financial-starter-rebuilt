import test from "node:test";import assert from "node:assert/strict";
import {validAmount,validCurrency,validEmail,validIdempotencyKey,validString} from "../lib/validation.ts";
test("validation accepts bounded honest inputs",()=>{assert.equal(validString(" Ada ",1,10),"Ada");assert.equal(validEmail("ADA@Example.com"),"ada@example.com");assert.equal(validAmount(10.25),10.25);assert.equal(validCurrency("ngn"),"NGN");assert.equal(validIdempotencyKey("abc-12345"),"abc-12345")});
test("validation rejects unsafe inputs",()=>{assert.equal(validString("x".repeat(11),1,10),null);assert.equal(validEmail("not-email"),null);assert.equal(validAmount(-1),null);assert.equal(validAmount(1.001),null);assert.equal(validCurrency("BTC"),null);assert.equal(validIdempotencyKey("short"),null)});
