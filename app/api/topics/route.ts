import clientPromise from "@/lib/mongodb";
import { nanoid } from "nanoid";
import { getDB, Topic } from "../utils";
import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";

export async function GET() {
  const db = await getDB();
  const topics = await db.collection<Topic>("topics").find({}).toArray();
  return Response.json(topics);
}

export async function POST(request: NextRequest) {
  const { title } = await request.json();
  const { userId, isAuthenticated } = await auth();
  const clerkUser = await currentUser();

  if (!isAuthenticated || !userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDB();
  const topics = await db.collection<Topic>("topics").insertOne({
    _id: nanoid(4),
    title,
    user: {
      id: userId,
      name: clerkUser?.fullName,
      image: clerkUser?.imageUrl,
    },
  });
  return new Response(null, { status: 204 });
}
