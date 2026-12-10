import { getDB, Topic } from "../../utils";

export async function DELETE(
  _req: Request,
  ctx: RouteContext<"/api/topics/[id]">,
) {
  const { id } = await ctx.params;
  const db = await getDB();
  await db.collection<Topic>("topics").deleteOne({ _id: id });
  return Response.json({});
}
export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/topics/[id]">,
) {
  const { id } = await ctx.params;
  const db = await getDB();
  const Onetopic = await db.collection<Topic>("topics").findOne({ _id: id });
  return Response.json(Onetopic);
}
