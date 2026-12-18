import Link from "next/link"; import SiteNav from "@/components/SiteNav"; import SiteFooter from "@/components/SiteFooter";
export default function NotFound(){return <><SiteNav/><main className="section"><div className="eyebrow">404</div><h1>Page not found.</h1><p>The page may have moved.</p><Link className="goldbtn" href="/">Return home</Link></main><SiteFooter/></>}
