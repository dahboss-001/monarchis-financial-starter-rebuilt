import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

const services = [
  ["Client account services", "Secure onboarding, account review and profile administration for registered users."],
  ["Financial planning information", "Structured educational guidance, portfolio framing and product review principles."],
  ["KYC information review", "Submit identity information for review. Document upload is unavailable until secure storage is approved — never email identity documents."],
  ["Client support", "Responsive assistance for onboarding, access, compliance and general enquiries."],
  ["Records", "Your payment requests, KYC submissions and support tickets, shown only from backend records."],
  ["Identity and eligibility review", "Controlled review of user status, onboarding conditions and access requirements."],
];

export default function Page() {
  return (
    <>
      <SiteNav />
      <header className="pagehead">
        <div className="eyebrow">SERVICES</div>
        <h1>Support built around your needs.</h1>
        <p className="lead">A professional digital experience designed around thoughtful onboarding, secure review and clear communication.</p>
      </header>
      <main className="content">
        <div className="cards">
          {services.map(([title, copy]) => (
            <article className="card" key={title}>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}