import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
export const metadata = { title: "No company media yet. | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="MEDIA GALLERY" title="No company media yet."
      lead="The gallery is empty until authentic Monarchis photography/video is supplied, or licensed stock is added clearly labelled illustrative. Actors will never be presented as employees or investors.">
      <InfoCards items={[
        ["Planned galleries", "Farms, crops, livestock, processing, warehousing, distribution and leadership \u2014 authentic only."],
        ["Video", "Company introduction, project walkthroughs, operations and progress reports with rights/consent recorded."],
        ["Illustrative labelling", "Stock imagery, if ever used, is labelled illustrative and never implies ownership."],
      ]} />
      <p>Related: <Link href="/operations">operations</Link>, <Link href="/agriculture/projects">projects</Link>.</p>
    </PublicPage>
  );
}
