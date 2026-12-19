import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { AGRI_CATEGORIES, AGRI_PLANS, AGRI_PROJECTS, CRYPTO_ENABLED, FEATURE_CLASSIFICATION, canPublishProject, distributionShare, evaluateCryptoDeposit, evaluateCryptoWithdrawal, mediaBlockers, planBlockers, projectPublishBlockers, testimonialBlockers, validTxHash, validateLedger } from "../lib/agriculture-platform.ts";
import { PUBLIC_ROUTES } from "../lib/site-routes.ts";
import { SEARCH_INDEX } from "../lib/search-index.ts";
test("agriculture catalogue honest-empty, publish guards fail-closed",()=>{
 assert.equal(AGRI_CATEGORIES.length,8); assert.deepEqual(AGRI_PROJECTS,[]); assert.deepEqual(AGRI_PLANS,[]);
 assert.ok(projectPublishBlockers({}).length>=10); assert.equal(canPublishProject({}),false);
 const full={name:"X",category:"poultry",description:"d",location:"L",operatingCompany:"C",objectives:"o",minimumUsd:100,durationMonths:12,fundingTargetUsd:1000,fundedUsd:0,assumptions:"a",risks:"r",distributionMethod:"pro-rata",documents:["doc"],photos:["p"],evidenceVerified:true,legalCleared:true,partnerVerified:true};
 assert.equal(canPublishProject(full),true);
 assert.match(projectPublishBlockers({...full,fundedUsd:2000}).join(" "),/inconsistent/);
});
test("plans refuse guaranteed returns; distribution only from realised funds",()=>{
 assert.match(planBlockers({name:"P",minimumUsd:100,durationMonths:12,returnMethodology:"actual",fees:"documented",projectIds:["x"],available:true,guaranteedReturnPercent:2}).join(" "),/Guaranteed-return/);
 assert.equal(distributionShare(100,1000,500),50); assert.equal(distributionShare(100,1000,0),null);
});
test("crypto disabled, screenshot/duplicate/wrong-network refused, hash formats",()=>{
 assert.equal(CRYPTO_ENABLED,false);
 const d=evaluateCryptoDeposit({symbol:"USDT",network:"ethereum",amountUsd:100,evidence:"screenshot",kycApproved:true,reference:"r1",seenReferences:["r1"]});
 assert.equal(d.creditable,false); assert.match(d.blockers.join(" "),/screenshot never credits/); assert.match(d.blockers.join(" "),/Duplicate/);
 assert.match(evaluateCryptoDeposit({symbol:"BTC",network:"ethereum",amountUsd:1,evidence:"onchain"}).blockers.join(" "),/not configured/);
 assert.equal(validTxHash("ethereum","0x"+"a".repeat(64)),true); assert.equal(validTxHash("bitcoin","zz"),false);
 assert.match(evaluateCryptoWithdrawal({symbol:"USDT",network:"tron",amountUsd:10,verifiedBalanceUsd:5,ownWallet:false,twoFactor:false,adminApproved:false}).blockers.join(" "),/exceeds/);
});
test("ledger balances; media/testimonial authenticity guards",()=>{
 assert.equal(validateLedger([{account:"partner-cash",debitUsd:100,creditUsd:0},{account:"investor-liability",debitUsd:0,creditUsd:100}]).ok,true);
 assert.equal(validateLedger([{account:"a",debitUsd:100,creditUsd:0}]).ok,false);
 assert.match(mediaBlockers({kind:"photo",origin:"licensed-stock",labelledIllustrative:false,consentRecorded:true}).join(" "),/labelled illustrative/);
 assert.match(testimonialBlockers({verifiedCustomer:false,consent:false,moderated:false,claimsReturns:true}).join(" "),/verified customers/);
});
test("routes/search/footer/pages/classification honest",()=>{
 const routes=["/agriculture","/agriculture/projects","/agriculture/plans","/how-it-works","/operations","/performance","/leadership","/media","/testimonials","/crypto-payments","/aml-kyc","/crypto-policy","/withdrawal-policy","/news"];
 for(const r of routes){assert.ok(PUBLIC_ROUTES.includes(r),r);assert.ok(SEARCH_INDEX.some(e=>e.href===r),r);assert.match(fs.readFileSync("components/SiteFooter.tsx","utf8"),new RegExp(r.replaceAll("/","\\/")));}
 assert.match(fs.readFileSync("app/agriculture/projects/page.tsx","utf8"),/honestly empty/);
 assert.match(fs.readFileSync("app/performance/page.tsx","utf8"),/No performance to report/);
 assert.match(fs.readFileSync("app/admin/agriculture/page.tsx","utf8"),/requireAdminPage/);
 assert.ok(FEATURE_CLASSIFICATION.some(([,c])=>c==="awaiting-legal"));
 assert.ok(FEATURE_CLASSIFICATION.some(([,c])=>c==="blocked"));
});
