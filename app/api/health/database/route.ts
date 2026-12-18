import {NextResponse} from "next/server";export const dynamic="force-dynamic";
// Deliberately does not query/wake the database.
export async function GET(){return NextResponse.json({status:"ok",database:"not_checked",configured:Boolean(process.env.DATABASE_URL?.trim())})}
