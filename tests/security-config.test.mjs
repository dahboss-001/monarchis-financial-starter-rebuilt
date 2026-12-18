import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
test("production auth fails closed and health does not query DB",()=>{
 const auth=fs.readFileSync("lib/auth/server.ts","utf8");assert.match(auth,/isProduction/);assert.match(auth,/at least 32/);assert.doesNotMatch(auth,/development-cookie-secret-change-me/);
 const health=fs.readFileSync("app/api/health/database/route.ts","utf8");assert.doesNotMatch(health,/databaseIsReachable|SELECT/);
 const config=fs.readFileSync("next.config.ts","utf8");for(const h of["Content-Security-Policy","X-Frame-Options","Strict-Transport-Security"])assert.match(config,new RegExp(h));
});
test("financial copy stays honest",()=>{
 const tx=fs.readFileSync("app/dashboard/transactions/page.tsx","utf8");assert.match(tx,/No funds moved|does not prove/);
 const admin=fs.readFileSync("app/admin/payments/page.tsx","utf8");assert.match(admin,/does not move money/);
});
