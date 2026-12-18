import {NextResponse} from "next/server";import {isRecord} from "./validation";
const buckets=new Map<string,{count:number;reset:number}>();
export function rateLimit(request:Request,scope:string,limit=30,windowMs=60_000){
 const ip=request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||request.headers.get("x-real-ip")||"unknown";
 const key=`${scope}:${ip}`;const now=Date.now();const b=buckets.get(key);
 if(!b||b.reset<=now){buckets.set(key,{count:1,reset:now+windowMs});return null}
 b.count++;if(b.count>limit)return NextResponse.json({message:"Too many requests. Try again later."},{status:429,headers:{"Retry-After":String(Math.ceil((b.reset-now)/1000))}});
 return null}
export async function readJson(request:Request,maxBytes=16_384){
 const len=Number(request.headers.get("content-length")||0);if(len>maxBytes)return{error:NextResponse.json({message:"Request body too large."},{status:413})};
 const text=await request.text();if(new TextEncoder().encode(text).length>maxBytes)return{error:NextResponse.json({message:"Request body too large."},{status:413})};
 try{const body:unknown=JSON.parse(text||"{}");if(!isRecord(body))throw new Error("object");return{body}}catch{return{error:NextResponse.json({message:"Malformed JSON body."},{status:400})}}}
export function sameOrigin(request:Request){const origin=request.headers.get("origin");if(!origin)return true;try{return new URL(origin).host===new URL(request.url).host}catch{return false}}
export function csrfGuard(request:Request){return sameOrigin(request)?null:NextResponse.json({message:"Cross-origin request refused."},{status:403})}
