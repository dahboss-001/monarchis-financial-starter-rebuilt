import SiteNav from "./SiteNav"; import SiteFooter from "./SiteFooter";
export default function PublicPage({eyebrow,title,lead,children}:{eyebrow:string;title:string;lead:string;children:React.ReactNode}){
 return <><SiteNav/><main><section className="pagehead"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="lead">{lead}</p></section><section className="section">{children}</section></main><SiteFooter/></>}
export function InfoCards({items}:{items:Array<[string,string]>}){return <div className="cards">{items.map(([t,d],i)=><article className="card" key={t}><span>0{i+1}</span><h3>{t}</h3><p>{d}</p></article>)}</div>}
