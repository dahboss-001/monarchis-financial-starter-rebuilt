"use client";
import { useState } from "react";
import { ASSET_CATEGORIES, CATEGORY_LABELS, type AssetCategory } from "@/lib/platform";
import { validateWaitlist, WAITLIST_NOTICE } from "@/lib/partner-onboarding";
const KEY = "monarchis-waitlist-entry";
export default function WaitlistForm() {
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [country, setCountry] = useState("NG"); const [cats, setCats] = useState<AssetCategory[]>([]);
  const [consent, setConsent] = useState(false); const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  function toggle(c: AssetCategory) { setCats((v) => v.includes(c) ? v.filter((x) => x !== c) : [...v, c]); setSaved(false); }
  function prepare() {
    const entry = { name: name.trim(), email: email.trim(), country: country.trim().toUpperCase(), categories: cats, consent };
    const errs = validateWaitlist(entry); setErrors(errs);
    if (errs.length) { setSaved(false); return; }
    try { localStorage.setItem(KEY, JSON.stringify(entry)); } catch { /* device storage unavailable */ }
    setSaved(true);
  }
  function clear() { try { localStorage.removeItem(KEY); } catch {} setSaved(false); }
  return (
    <section className="panel" aria-labelledby="waitlist-heading">
      <h2 id="waitlist-heading">Register interest</h2>
      <p className="notice" role="note">{WAITLIST_NOTICE}</p>
      <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
      <label>Email<input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" /></label>
      <label>Country code (2 letters)<input value={country} onChange={(e) => setCountry(e.target.value)} maxLength={2} /></label>
      <fieldset><legend>Categories of interest</legend>
        {ASSET_CATEGORIES.map((c) => (
          <label key={c}><input type="checkbox" checked={cats.includes(c)} onChange={() => toggle(c)} /> {CATEGORY_LABELS[c]}</label>
        ))}
      </fieldset>
      <label><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I consent to preparing this entry on my device. I understand it is not submitted and creates no account or eligibility.</label>
      {errors.length > 0 && <div role="alert"><ul>{errors.map((e) => <li key={e}>{e}</li>)}</ul></div>}
      <p><button type="button" onClick={prepare}>Prepare entry on this device</button>{" "}
      <button type="button" onClick={clear}>Clear saved entry</button></p>
      {saved && <p role="status">Entry prepared and saved on this device only. Nothing was sent to Monarchis. We cannot contact you from this entry until a real waitlist service is launched with your consent.</p>}
    </section>
  );
}
