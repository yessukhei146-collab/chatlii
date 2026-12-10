import clientPromise from "@/lib/mongodb";
export async function getDB() {
  const client = await clientPromise;
  const db = client.db("dev");
  return db;
}
export interface Topic {
  _id: string;
  title: string;
  [key: string]: any;
}
export interface Post {
  _id: string;
  topicId: string;
  message: string;
  [key: string]: any;
}
