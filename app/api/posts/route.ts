import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { getDB, Post } from "../utils";
import { nanoid } from "nanoid";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const searchTopicID = searchParams.get("topicId");
  const db = await getDB();
  const posts = await db
    .collection<Post>("posts")
    .find(searchTopicID ? { topicId: searchTopicID } : {})
    .toArray();
  return Response.json(posts);
}
export async function POST(request: NextRequest) {
  const { topicId, message, image, youtubeId } = await request.json();
  const { userId, isAuthenticated } = await auth();
  const clerkUser = await currentUser();

  if (!isAuthenticated || !userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDB();
  const posts = await db.collection<Post>("posts").insertOne({
    _id: nanoid(4),
    topicId,
    message,
    image,
    youtubeId,
    user: {
      id: userId,
      name: clerkUser?.fullName,
      image: clerkUser?.imageUrl,
    },
  });
  return new Response(null, { status: 204 });
}
