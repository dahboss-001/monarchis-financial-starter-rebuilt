import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
test("landmarks, skip link, nav labels, viewport",()=>{
 assert.match(fs.readFileSync("app/layout.tsx","utf8"),/skip-link/);
 assert.match(fs.readFileSync("app/layout.tsx","utf8"),/viewport/);
 assert.match(fs.readFileSync("components/SiteNav.tsx","utf8"),/aria-label="Primary"/);
 assert.match(fs.readFileSync("components/DashboardShell.tsx","utf8"),/aria-current/);
 assert.match(fs.readFileSync("components/SiteFooter.tsx","utf8"),/aria-label="Footer"/);
});
test("mobile nav is not hidden; reduced motion + touch targets",()=>{
 const css=fs.readFileSync("app/globals.css","utf8");
 assert.match(css,/prefers-reduced-motion/);
 assert.match(css,/min-height:44px/);
 assert.doesNotMatch(css.slice(css.indexOf("QA pass"),css.indexOf("@media print")),/display:\s*none/); // print stylesheet may hide chrome; screen nav must not
});
test("tables use scoped headers",()=>{
 assert.match(fs.readFileSync("components/RecordTables.tsx","utf8"),/scope="col"/);
});
