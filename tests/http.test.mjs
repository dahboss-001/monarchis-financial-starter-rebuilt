import test from "node:test";import assert from "node:assert/strict";
import {readJsonCore as readJson,rateLimitCore as rateLimit,sameOrigin,csrfGuardCore as csrfGuard} from "../lib/http-core.ts";
const req=(body,headers={})=>new Request("https://example.com/api/x",{method:"POST",headers:{"content-type":"application/json",...headers},body});
test("readJson accepts object, rejects malformed/array/oversized",async()=>{
 assert.deepEqual((await readJson(req('{"a":1}'))).body,{a:1});
 assert.equal((await readJson(req("{nope"))).error.status,400);
 assert.equal((await readJson(req("[1,2]"))).error.status,400);
 assert.equal((await readJson(req(JSON.stringify({x:"y".repeat(20000)})))).error.status,413);
});
test("sameOrigin/csrfGuard",()=>{
 assert.equal(sameOrigin(req("{}",{origin:"https://example.com"})),true);
 assert.equal(sameOrigin(req("{}",{origin:"https://evil.example"})),false);
 assert.equal(csrfGuard(req("{}",{origin:"https://evil.example"})).status,403);
 assert.equal(csrfGuard(req("{}",{origin:"https://example.com"})),null);
});
test("rateLimit allows then 429s with Retry-After",()=>{
 const scope="test-"+Date.now();
 assert.equal(rateLimit(req("{}"),scope,2),null);
 assert.equal(rateLimit(req("{}"),scope,2),null);
 const blocked=rateLimit(req("{}"),scope,2);
 assert.equal(blocked.status,429);assert.ok(blocked.retryAfter>0);
});
