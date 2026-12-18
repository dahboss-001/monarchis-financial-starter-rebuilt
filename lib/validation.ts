import { z } from "zod";
export const CURRENCIES=["USD","EUR","GBP","NGN"] as const;
export function cleanString(v:unknown,max:number){return typeof v==="string"?v.trim().slice(0,max+1):""}
export function validString(v:unknown,min:number,max:number){const r=z.string().trim().min(min).max(max).safeParse(v);return r.success?r.data:null}
export function validEmail(v:unknown){const r=z.email().max(254).safeParse(typeof v==="string"?v.trim().toLowerCase():v);return r.success?r.data:null}
export function validAmount(v:unknown){const n=typeof v==="number"?v:Number(v);const r=z.number().positive().max(10_000_000).safeParse(n);return r.success&&Math.round(n*100)===n*100?n:null}
export function validCurrency(v:unknown){const s=cleanString(v,3).toUpperCase();return (CURRENCIES as readonly string[]).includes(s)?s:null}
export function validIdempotencyKey(v:unknown){const r=z.string().regex(/^[A-Za-z0-9._:-]{8,128}$/).safeParse(v);return r.success?r.data:null}
export function isRecord(v:unknown):v is Record<string,unknown>{return Boolean(v&&typeof v==="object"&&!Array.isArray(v))}
