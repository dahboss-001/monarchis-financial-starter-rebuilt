import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
const read=p=>fs.readFileSync(p,"utf8");
test("demo/onboarding positioning above the fold, no deposit/return promise",()=>{
 const home=read("app/page.tsx");
 assert.match(home,/DEMO &amp; ONBOARDING|DEMO & ONBOARDING/);
 assert.match(home,/Live deposits, withdrawals and investments are not enabled/);
 assert.match(home,/no returns are promised/);
 assert.doesNotMatch(home,/WHY CLIENTS CHOOSE US|Portfolio oversight|Secure document workflow/);
 assert.match(read("components/SiteFooter.tsx"),/no deposits are accepted/);
 assert.match(read("components/DashboardShell.tsx"),/Demo \/ review mode/);
});
test("no destructive SQL or schema changes in app code (DB preservation)",()=>{
 const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+"/"+e.name):[d+"/"+e.name]);
 for(const f of [...walk("app"),...walk("lib")].filter(f=>/\.(ts|tsx)$/.test(f))){
  assert.doesNotMatch(read(f),/DROP TABLE|TRUNCATE|DELETE FROM|ALTER TABLE|CREATE TABLE/i,f);
 }
});
test("no guaranteed/target return or fake balance copy",()=>{
 const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+"/"+e.name):[d+"/"+e.name]);
 for(const f of [...walk("app"),...walk("components")].filter(f=>f.endsWith(".tsx"))){
  const s=read(f);
  assert.doesNotMatch(s,/target net return|guaranteed (daily|monthly|annual) (profit|return)|earn \d+%/i,f);
 }
});
