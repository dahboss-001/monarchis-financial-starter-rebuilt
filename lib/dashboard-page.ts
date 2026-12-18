import {redirect} from "next/navigation";import {auth} from "@/lib/auth/server";import {getDashboardOverview,listProducts} from "@/lib/monarchis-data";
export async function requireDashboard(){const{data,error}=await auth.getSession();if(error||!data?.user?.email)redirect("/auth");const overview=await getDashboardOverview(data.user.email,data.user.id,data.user.name);return{user:data.user,overview}}
export async function activeProducts(){try{return (await listProducts()).filter(p=>p.status==="active")}catch{return[]}}
