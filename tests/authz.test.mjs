import test from "node:test";import assert from "node:assert/strict";
import {isAdminEmail,parseAdminEmails} from "../lib/admin-allowlist.ts";
test("admin allowlist is exact, case/space-insensitive only",()=>{
 assert.deepEqual(parseAdminEmails(" A@x.com, b@y.com ,,"),["a@x.com","b@y.com"]);
 assert.equal(isAdminEmail(" Admin@Example.com ","admin@example.com,other@example.com"),true);
 assert.equal(isAdminEmail("admin@example.com.evil.com","admin@example.com"),false);
 assert.equal(isAdminEmail("xadmin@example.com","admin@example.com"),false);
 assert.equal(isAdminEmail(null,"admin@example.com"),false);
 assert.equal(isAdminEmail("admin@example.com",""),false);
 assert.equal(isAdminEmail("admin@example.com",undefined),false);
});
test("every API route enforces auth or is health/auth handler",async()=>{
 const fs=await import("node:fs");const path=await import("node:path");
 const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.name==="route.ts"?[path.join(d,e.name)]:[]);
 for(const f of walk("app/api")){
  const s=fs.readFileSync(f,"utf8");
  if(f.includes("api/auth/")||f.includes("api/health/")||f.includes("api/status/"))continue; // status: public read-only demo state, no DB (asserted in dashboard-tools tests)
  assert.match(s,/getCurrentSessionUser|requireAdminSession/,f+" must check session server-side");
  if(f.includes("api/admin/")||f.includes("api/products/"))assert.match(s,/requireAdminSession/,f+" must require admin");
  if(/export async function (POST|PATCH|PUT|DELETE)/.test(s)){assert.match(s,/csrfGuard/,f+" write needs CSRF guard");assert.match(s,/rateLimit/,f+" write needs rate limit");assert.match(s,/readJson/,f+" write needs bounded JSON");}
 }
});
test("ownership: dashboard queries are scoped by session identity, never body email",async()=>{
 const fs=await import("node:fs");
 for(const f of ["app/api/support/route.ts","app/api/transactions/route.ts","app/api/kyc/route.ts","app/api/dashboard/summary/route.ts"]){
  const s=fs.readFileSync(f,"utf8");
  assert.doesNotMatch(s,/body\.email|body\.ownerId|searchParams.*email/,f);
  assert.match(s,/session\.user|s\.user/,f);
 }
});
