import type { Metadata } from "next"; import "./globals.css";
export const metadata: Metadata={title:{default:"Monarchis Financial",template:"%s | Monarchis Financial"},description:"Monarchis Financial client information, support and secure account tools.",robots:{index:true,follow:true}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><a className="skip-link" href="#main-content">Skip to content</a><div id="main-content">{children}</div></body></html>}
