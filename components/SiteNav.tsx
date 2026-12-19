import Link from "next/link";

export default function SiteNav() {
  return (
    <nav className="nav" aria-label="Primary">
      <Link className="brand" href="/">MONARCHIS<span> FINANCIAL</span></Link>
      <div className="navlinks">
        <Link href="/about">About</Link>
        <Link href="/personal-banking">Personal</Link><Link href="/business-banking">Business</Link><Link href="/investments">Investments</Link><Link href="/pricing">Pricing</Link>
        <Link href="/markets">Markets</Link>
        <Link href="/tools">Tools</Link>
        <Link href="/search">Search</Link>
        <Link href="/help">Help</Link>
        <Link href="/contact">Contact</Link>
        <Link className="navbtn" href="/auth">Client portal</Link>
      </div>
    </nav>
  );
}