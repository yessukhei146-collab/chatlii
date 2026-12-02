import clientPromise from "@/lib/mongodb";
import { nanoid } from "nanoid";
import { getDB, Topic } from "../utils";
import { NextRequest } from "next/server";

export async function GET() {
  const db = await getDB();
  const topics = await db.collection<Topic>("topics").find({}).toArray();
  return Response.json(topics);
}

export async function POST(request: NextRequest) {
  const { title } = await request.json();

  const db = await getDB();
  const topics = await db.collection<Topic>("topics").insertOne({
    _id: nanoid(4),
    title,
  });
  return new Response(null, { status: 204 });
}
