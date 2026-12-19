import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import ClosurePreview from "@/components/ClosurePreview";
export const metadata = { title: "Account closure & transfers | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="CLOSURE & TRANSFERS" title="Leaving should be as easy as joining."
      lead="A real exit preview: close and withdraw, transfer holdings in specie, sell and transfer cash, or move part of an account — evaluated fail-closed. No account, partner or transfer rail is configured, so nothing can be closed or moved.">
      <InfoCards items={[
        ["In specie keeps you invested", "Transferring holdings without selling avoids time out of the market and usually avoids triggering tax — but fractional holdings and cash often cannot move that way."],
        ["Never type account details here", "This page asks about your situation only, never an account number or destination detail. A real transfer is verified between the two providers — anyone asking you to move money to a personal account to 'release' funds is running a scam."],
        ["Download your records first", "Statements and tax records should be saved before closing, because access afterwards is often limited. Closure is usually irreversible and exit fees must be documented before any real launch."],
      ]} />
      <ClosurePreview />
      <p>Related: <Link href="/funding">funding preview</Link>,
        {" "}<Link href="/statements">statements preview</Link>,
        {" "}<Link href="/safety">safety centre</Link> and
        {" "}<Link href="/launch-gates">launch gates</Link>.</p>
    </PublicPage>
  );
}
