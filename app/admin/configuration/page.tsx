import DashboardShell from "@/components/DashboardShell";
import { requireAdminPage } from "@/lib/admin-page";
import { ROLE_PERMISSIONS, type StaffRole } from "@/lib/staff-permissions";
export const dynamic = "force-dynamic";
export default async function Page() {
  await requireAdminPage();
  const rows = [["Database URL", Boolean(process.env.DATABASE_URL)], ["Neon Auth base URL", Boolean(process.env.NEON_AUTH_BASE_URL)], ["Neon Auth cookie secret", Boolean(process.env.NEON_AUTH_COOKIE_SECRET)], ["Admin allowlist", Boolean(process.env.ADMIN_EMAILS)], ["Payment gateway", false], ["KYC document storage", false], ["Support replies schema", false], ["Staff roles schema", false]] as const;
  const roles = Object.keys(ROLE_PERMISSIONS) as StaffRole[];
  const perms = [...new Set(roles.flatMap((r) => ROLE_PERMISSIONS[r]))];
  return <DashboardShell admin><div className="eyebrow">ADMINISTRATION</div><h1>Configuration status</h1>
    <p>Values are never displayed. Missing items require owner-approved configuration/migration.</p>
    <div className="table-wrap"><table><caption className="sr-only">Configuration status</caption><tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v ? "Configured" : "Not configured"}</td></tr>)}</tbody></table></div>
    <h2>Staff permission model</h2>
    <p className="notice">Enforced today: only the ADMIN_EMAILS allowlist (full admin), checked server-side on every admin page and API. The roles below are the target model and grant nothing until a staff-roles schema is approved and enforced server-side. Ordinary staff must not access admin functions.</p>
    <div className="table-wrap"><table><caption className="sr-only">Target staff permission matrix</caption><thead><tr><th scope="col">Permission</th>{roles.map((r) => <th scope="col" key={r}>{r}</th>)}</tr></thead>
    <tbody>{perms.map((perm) => <tr key={perm}><th scope="row">{perm}</th>{roles.map((r) => <td key={r}>{ROLE_PERMISSIONS[r].includes(perm) ? "Yes" : "—"}</td>)}</tr>)}</tbody></table></div>
  </DashboardShell>;
}
